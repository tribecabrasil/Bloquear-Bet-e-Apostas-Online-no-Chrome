// declarativeNetRequest rule building & bypass management (service-worker only).
import { regexForEntry, bypassRegex } from "./patterns.js";

const PRIORITY_BLOCK = 1; // block (subresources) + redirect (main_frame)
const PRIORITY_BYPASS = 10; // allow must beat block/redirect

// Everything except main_frame — those get blocked outright (ads, iframes,
// trackers, popups loaded as subresources). main_frame gets the friendly page.
const SUBRESOURCE_TYPES = [
  "sub_frame",
  "stylesheet",
  "script",
  "image",
  "font",
  "object",
  "xmlhttprequest",
  "ping",
  "csp_report",
  "media",
  "websocket",
  "webtransport",
  "webbundle",
  "other",
];

const BLOCKED_PAGE = chrome.runtime.getURL("src/blocked/blocked.html");

// Bump when the SHAPE of generated rules changes — shows up in the sync log so a
// stale ruleset from an older build is easy to spot when debugging.
export const RULES_VERSION = 2;

// regexFilter used ONLY to expose a capture group for the redirect's
// regexSubstitution (`\1` = the original URL). For domain entries the real host
// match is done by `requestDomains`, so this just captures any http(s) URL.
const CAPTURE_ALL = "^(https?://.*)$";

/**
 * Build the declarativeNetRequest condition that selects requests for an entry.
 *
 * Domains use `requestDomains` — DNR's native, RE2-free, subdomain-aware matcher,
 * so `bet.br` reliably catches `bet365.bet.br` (a hand-written regexFilter did
 * NOT, which is the bug this fixes). TLD and keyword entries, which
 * `requestDomains` can't express, keep an anchored regexFilter.
 *
 * @param {{type:string,value:string}} entry
 * @param {string[]} resourceTypes
 * @param {boolean} capture  add a capture group for the redirect substitution
 * @returns {object} a declarativeNetRequest rule condition
 */
function conditionFor(entry, resourceTypes, capture) {
  if (entry.type === "domain") {
    const cond = { requestDomains: [entry.value], resourceTypes };
    if (capture) cond.regexFilter = CAPTURE_ALL; // only the redirect needs `\1`
    return cond;
  }
  return { regexFilter: regexForEntry(entry), resourceTypes };
}

/**
 * Build the full set of dynamic rules from enabled entries.
 * Two rules per entry: a main_frame redirect (passing the original URL via the
 * `\1` capture group) and a subresource block.
 * @param {Array} entries
 * @returns {Array} declarativeNetRequest rule objects
 */
export function buildRules(entries) {
  const rules = [];
  let id = 1;
  for (const entry of entries) {
    if (!entry.enabled) continue;
    if (entry.type === "title") continue; // title rules run in the content script, not DNR

    rules.push({
      id: id++,
      priority: PRIORITY_BLOCK,
      action: {
        type: "redirect",
        redirect: { regexSubstitution: `${BLOCKED_PAGE}#u=\\1` },
      },
      condition: conditionFor(entry, ["main_frame"], true),
    });

    rules.push({
      id: id++,
      priority: PRIORITY_BLOCK,
      action: { type: "block" },
      condition: conditionFor(entry, SUBRESOURCE_TYPES, false),
    });
  }
  return rules;
}

/** Replace ALL dynamic rules with the ones derived from current settings. */
export async function syncRules(settings) {
  const existing = await chrome.declarativeNetRequest.getDynamicRules();
  const removeRuleIds = existing.map((r) => r.id);
  const addRules = settings.enabled ? buildRules(settings.entries || []) : [];
  try {
    await chrome.declarativeNetRequest.updateDynamicRules({ removeRuleIds, addRules });
    console.debug(`[BetBlock] rules synced: ${addRules.length} active (rules v${RULES_VERSION})`);
  } catch (e) {
    // updateDynamicRules is ATOMIC: a single invalid rule drops the whole batch,
    // leaving the user fully unprotected. Surface it instead of failing silently.
    console.error("[BetBlock] syncRules FAILED — no protection active:", e, { addRules });
    throw e;
  }
}

/**
 * Add a temporary, session-scoped allow rule for the host of `url`.
 * Session rules vanish on browser restart; an alarm removes it sooner.
 * @returns {Promise<number|null>} the session rule id, or null on bad URL
 */
export async function addBypass(url, minutes) {
  const regexFilter = bypassRegex(url);
  if (!regexFilter) return null;

  const session = await chrome.declarativeNetRequest.getSessionRules();
  const id = session.reduce((max, r) => Math.max(max, r.id), 0) + 1;

  await chrome.declarativeNetRequest.updateSessionRules({
    addRules: [
      {
        id,
        priority: PRIORITY_BYPASS,
        action: { type: "allowAllRequests" },
        // allowAllRequests requires main_frame/sub_frame only.
        condition: { regexFilter, resourceTypes: ["main_frame", "sub_frame"] },
      },
    ],
  });

  await chrome.alarms.create(`bypass:${id}`, { delayInMinutes: Math.max(0.5, minutes) });
  return id;
}

/** Remove a bypass session rule (called when its alarm fires). */
export async function clearBypass(id) {
  await chrome.declarativeNetRequest.updateSessionRules({ removeRuleIds: [id] });
}
