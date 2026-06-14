// BetBlock service worker (MV3, ES module).
// - Seeds settings on install and keeps DNR rules in sync with them.
// - Opens the side panel when the toolbar icon is clicked.
// - Handles bypass requests and blocked-navigation stats from pages.
import { getSettings, setSettings, bumpBlocked, KEYS } from "./lib/storage.js";
import { syncRules, addBypass, clearBypass } from "./lib/rules.js";
import { TITLE_SEED } from "./lib/defaults.js";
import { MSG } from "./lib/messages.js";

const BADGE_COLOR = "#4f5bd5";

async function configureAction() {
  // Clicking the toolbar icon opens the side panel (action.onClicked won't fire).
  await chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: true });
  // Show the live per-tab count of blocked requests on the badge.
  await chrome.declarativeNetRequest.setExtensionActionOptions({
    displayActionCountAsBadgeText: true,
  });
  try {
    await chrome.action.setBadgeBackgroundColor({ color: BADGE_COLOR });
    await chrome.action.setBadgeTextColor({ color: "#ffffff" });
  } catch {
    /* setBadgeTextColor is newer; ignore if unsupported */
  }
}

chrome.runtime.onInstalled.addListener(async () => {
  // Seed once: writing full settings makes storage the source of truth and
  // lets later user deletions stick (we never re-seed).
  const got = await chrome.storage.local.get(KEYS.SETTINGS);
  if (!got[KEYS.SETTINGS]) await setSettings({});
  else await migrate();
  await configureAction();
  await syncRules(await getSettings());
});

// One-time, idempotent upgrades for installs that predate a feature, versioned so
// new builtin title phrases reach existing users WITHOUT resurrecting the ones
// they deleted (v1 added the first batch; v2+ only adds builtin ids not present).
const TITLE_MIGRATION = 2;
async function migrate() {
  const s = await getSettings();
  const done = s.migratedTitle === true ? 1 : s.migratedTitle || 0;
  if (done >= TITLE_MIGRATION) return;

  let entries = s.entries || [];
  if (done < 1 && !entries.some((e) => e.type === "title")) {
    entries = [...entries, ...TITLE_SEED]; // first-time seed
  } else {
    const have = new Set(entries.map((e) => e.id));
    entries = [...entries, ...TITLE_SEED.filter((t) => !have.has(t.id))]; // add new builtins only
  }
  await setSettings({ entries, migratedTitle: TITLE_MIGRATION });
}

chrome.runtime.onStartup.addListener(async () => {
  // Dynamic rules persist, but resync defensively to match storage exactly.
  await configureAction();
  await syncRules(await getSettings());
});

// Rebuild rules whenever settings change (panel writes them directly).
chrome.storage.onChanged.addListener(async (changes, area) => {
  if (area !== "local" || !changes[KEYS.SETTINGS]) return;
  await syncRules(await getSettings());
});

chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (!msg || typeof msg.type !== "string") return false;

  if (msg.type === MSG.RECORD_BLOCK) {
    bumpBlocked(msg.url).then((stats) => sendResponse({ ok: true, stats }));
    return true; // async response
  }

  if (msg.type === MSG.BYPASS) {
    handleBypass(msg.url, sender).then(sendResponse);
    return true; // async response
  }

  return false;
});

async function handleBypass(url, sender) {
  const tabId = sender?.tab?.id;
  if (!url || tabId == null) return { ok: false };
  const { bypassMinutes } = await getSettings();
  const id = await addBypass(url, bypassMinutes);
  if (id == null) return { ok: false };
  // Re-navigate the tab; the allow rule now lets the page through.
  // Always respond (never leave the message channel hanging on rejection).
  try {
    await chrome.tabs.update(tabId, { url });
    return { ok: true };
  } catch {
    return { ok: false };
  }
}

chrome.alarms.onAlarm.addListener((alarm) => {
  if (alarm.name.startsWith("bypass:")) {
    const id = Number(alarm.name.slice("bypass:".length));
    if (Number.isFinite(id)) clearBypass(id);
  }
});
