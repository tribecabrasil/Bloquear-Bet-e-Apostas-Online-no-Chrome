// Pure helpers: turn an entry into a declarativeNetRequest regexFilter, parse
// raw user input into an entry, and match a URL against an entry client-side.
//
// The regexFilter uses RE2 syntax (DNR) but is also valid JS RegExp syntax, so
// the SAME pattern is reused for client-side matching on the blocked page.
// Matching is case-insensitive (DNR default; we pass "i" to JS RegExp).

const SCHEME = "https?://";
const HOST = "[^/]*"; // host chars only (stops at the first path slash)
const TAIL = "(?:[:/].*)?"; // optional :port / path, anchored by the trailing $

/** Escape regex metacharacters in a literal value. */
export function escapeRegex(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/**
 * Build an anchored, whole-URL regexFilter for an entry.
 * Wrapped in a single capture group so a redirect rule can reuse the whole
 * matched URL via regexSubstitution `\1`.
 * @param {{type: string, value: string}} entry
 * @returns {string}
 */
export function regexForEntry(entry) {
  const v = String(entry.value || "").toLowerCase();
  let body;
  if (entry.type === "tld") {
    // host ends with `.<tld>` (real TLD label, not a substring).
    body = `${SCHEME}${HOST}\\.${escapeRegex(v.replace(/^\.+/, ""))}${TAIL}`;
  } else if (entry.type === "domain") {
    // exact domain + any subdomain. `(?:[^/]*\.)?` keeps it anchored to the
    // host boundary so `casino.com` never matches `notcasino.com`.
    body = `${SCHEME}(?:[^/]*\\.)?${escapeRegex(v)}${TAIL}`;
  } else {
    // keyword: host contains the substring (aggressive on purpose).
    body = `${SCHEME}[^/]*${escapeRegex(v)}[^/]*${TAIL}`;
  }
  return `^(${body})$`;
}

/** True if `url` is blocked by `entry` (client-side mirror of the DNR rule). */
export function matchesEntry(url, entry) {
  try {
    return new RegExp(regexForEntry(entry), "i").test(url);
  } catch {
    return false;
  }
}

const HOST_RE = /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+$/;
const TLD_RE = /^[a-z]{2,}$/;
const KEYWORD_RE = /^[a-z0-9][a-z0-9-]{1,}$/;

/** Extract a bare hostname from anything the user might paste. */
function extractHost(raw) {
  const s = raw.trim().toLowerCase();
  if (!s) return "";
  let host = "";
  if (s.includes("://") || s.startsWith("//")) {
    try {
      host = new URL(s.startsWith("//") ? "https:" + s : s).hostname;
    } catch {
      /* fall through to manual parse */
    }
  }
  // strip any scheme-less path / query / port the user typed.
  if (!host) host = s.split(/[/?#]/)[0].split(":")[0];
  return host.replace(/^www\./, "");
}

/**
 * Parse raw input into an entry shape.
 * Rules: starts with "." => TLD; contains a dot => domain; otherwise keyword.
 * @returns {{type: string, value: string} | {error: string}}
 */
export function parseInput(raw) {
  const trimmed = String(raw || "").trim().toLowerCase();
  if (!trimmed) return { error: "Digite um site, TLD, palavra ou frase de título." };

  // Multi-word input => a page-title phrase (advanced title blocking).
  if (/\s/.test(trimmed)) {
    const phrase = trimmed.replace(/\s+/g, " ");
    if (phrase.replace(/\s/g, "").length < 3) return { error: `Frase muito curta: "${phrase}"` };
    return { type: "title", value: phrase };
  }

  if (trimmed.startsWith(".")) {
    const tld = trimmed.slice(1).replace(/^www\./, "");
    if (!TLD_RE.test(tld)) return { error: `TLD inválido: ".${tld}"` };
    return { type: "tld", value: tld };
  }

  const looksLikeUrlOrDomain = trimmed.includes(".") || trimmed.includes("/") || trimmed.includes(":");
  if (looksLikeUrlOrDomain) {
    const host = extractHost(trimmed);
    if (!HOST_RE.test(host)) return { error: `Domínio inválido: "${trimmed}"` };
    return { type: "domain", value: host };
  }

  // single token, no dot -> keyword.
  if (!KEYWORD_RE.test(trimmed)) return { error: `Entrada inválida: "${trimmed}"` };
  return { type: "keyword", value: trimmed };
}

/** Build the allow regexFilter for a temporary bypass of a blocked URL. */
export function bypassRegex(url) {
  let host = "";
  try {
    host = new URL(url).hostname.toLowerCase().replace(/^www\./, "");
  } catch {
    return null;
  }
  if (!host) return null;
  return `^https?://(?:[^/]*\\.)?${escapeRegex(host)}(?:[:/].*)?$`;
}
