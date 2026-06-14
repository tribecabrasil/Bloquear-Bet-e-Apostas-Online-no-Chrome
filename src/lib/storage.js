// Thin wrapper over chrome.storage.local. Settings are the single source of
// truth; the service worker rebuilds DNR rules whenever they change.
import { DEFAULT_SETTINGS } from "./defaults.js";

export const KEYS = { SETTINGS: "settings", STATS: "stats", LOG: "blocklog" };

// Keep only the most recent blocked-site events (history is best-effort).
const LOG_MAX = 100;

function today() {
  return new Date().toISOString().slice(0, 10);
}

/** Bare hostname (no scheme/path, no leading www) for the block history. */
function hostOf(url) {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return "";
  }
}

export async function getSettings() {
  const got = await chrome.storage.local.get(KEYS.SETTINGS);
  return { ...DEFAULT_SETTINGS, ...(got[KEYS.SETTINGS] || {}) };
}

/** Shallow-merge a patch into settings and persist. Returns the new settings. */
export async function setSettings(patch) {
  const next = { ...(await getSettings()), ...patch };
  await chrome.storage.local.set({ [KEYS.SETTINGS]: next });
  return next;
}

export async function getStats() {
  const got = await chrome.storage.local.get(KEYS.STATS);
  return got[KEYS.STATS] || { total: 0, today: 0, day: today() };
}

/** Recent blocked-site events, most recent first. */
export async function getLog() {
  const got = await chrome.storage.local.get(KEYS.LOG);
  return got[KEYS.LOG] || [];
}

/** Wipe the block history (the counters are kept). */
export async function clearLog() {
  await chrome.storage.local.set({ [KEYS.LOG]: [] });
}

/**
 * Increment the blocked-navigation counters (total + per-day) and prepend the
 * blocked host to the history log (capped). Returns the new stats.
 */
export async function bumpBlocked(url) {
  const s = await getStats();
  const d = today();
  const next = {
    total: (s.total || 0) + 1,
    today: s.day === d ? (s.today || 0) + 1 : 1,
    day: d,
  };
  const host = hostOf(url);
  const patch = { [KEYS.STATS]: next };
  if (host) patch[KEYS.LOG] = [{ host, time: Date.now() }, ...(await getLog())].slice(0, LOG_MAX);
  await chrome.storage.local.set(patch);
  return next;
}
