// Blocked page: shows what was blocked and why, and gates a temporary bypass
// behind a typing challenge to discourage impulsive access.
import { getSettings, getStats, setSettings } from "../lib/storage.js";
import { applyTheme } from "../lib/theme.js";
import { matchesEntry } from "../lib/patterns.js";
import { MSG } from "../lib/messages.js";

const $ = (sel) => document.querySelector(sel);

const PHRASE = "quero acessar mesmo sabendo que é um site de apostas";

// How the block happened + the original URL come in the fragment:
//  - DNR (domain/tld/keyword):  #u=<raw url>
//  - title content script:      #v=title&t=<phrase>&u=<encoded url>
function parseHash(hash) {
  if (hash.startsWith("v=title")) {
    const p = new URLSearchParams(hash);
    return { via: "title", url: p.get("u") || "", phrase: p.get("t") || "" };
  }
  if (hash.startsWith("u=")) return { via: "rule", url: hash.slice(2), phrase: "" };
  return { via: "rule", url: "", phrase: "" };
}
const blockInfo = parseHash(location.hash.slice(1));
const blockedUrl = blockInfo.url;

function hostOf(url) {
  const m = /^https?:\/\/([^/?#:]+)/i.exec(url);
  return m ? m[1] : url || "site desconhecido";
}

function reasonFor(entry) {
  if (!entry) return "Este site está na sua lista de bloqueio.";
  if (entry.type === "keyword") return `Contém a palavra “${entry.value}”.`;
  if (entry.type === "tld") return `Domínio .${entry.value} — sites de apostas.`;
  if (entry.value === "bet.br") return "Mercado regulado de apostas (.bet.br).";
  if (entry.group === "recommended") return "Operador de apostas conhecido.";
  return "Você adicionou este site à sua lista.";
}

function normalize(s) {
  return s.trim().replace(/\s+/g, " ").toLowerCase();
}

/** Motivational reinforcement: how many openings the user has avoided so far. */
function showStreak(total) {
  if (total < 1) return;
  const el = $("#streak");
  const noun = total === 1 ? "abertura" : "aberturas";
  const num = document.createElement("strong");
  num.className = "streak__num";
  num.textContent = String(total);
  el.replaceChildren(
    document.createTextNode("Você já evitou "),
    num,
    document.createTextNode(` ${noun} de sites de apostas. Continue assim. 💪`)
  );
  el.hidden = false;
}

async function init() {
  const settings = await getSettings();
  applyTheme(settings.theme);

  $("#host").textContent = hostOf(blockedUrl);

  if (blockInfo.via === "title") {
    // Title-blocked: show the matched phrase and the block/allow choices instead
    // of the typed-phrase bypass (which is for domain blocks).
    $("#reason").textContent = `Bloqueado pelo título: “${blockInfo.phrase}”`;
    $("#bypass").hidden = true;
    $("#titleActions").hidden = false;
    wireTitleActions();
  } else {
    // Find which enabled rule caught this URL, to explain the block.
    const matched = (settings.entries || []).find((e) => e.enabled && matchesEntry(blockedUrl, e));
    $("#reason").textContent = reasonFor(matched);
    const minutes = settings.bypassMinutes || 10;
    $("#byMin").textContent = String(minutes);
    $("#byMin2").textContent = String(minutes);
    $("#phrase").textContent = PHRASE;
    wireBypass();
  }

  // Count this blocked navigation — but only on a real navigation, so that
  // reloading (F5) or back/forward to this page doesn't inflate the stats.
  let stats = await getStats();
  const navType = performance.getEntriesByType("navigation")[0]?.type;
  if (blockedUrl && navType === "navigate") {
    const res = await chrome.runtime
      .sendMessage({ type: MSG.RECORD_BLOCK, url: blockedUrl })
      .catch(() => null);
    if (res?.stats) stats = res.stats; // use post-increment totals
  }
  showStreak(stats.total || 0);

  wireBack();
  wirePanel();
}

function wireBack() {
  $("#backBtn").addEventListener("click", () => {
    if (history.length > 1) history.back();
    else window.close();
  });
}

function wirePanel() {
  // sidePanel.open() must run synchronously inside the gesture, so cache the
  // window id now (async) and use it later without awaiting.
  let windowId = null;
  chrome.windows.getCurrent().then((w) => (windowId = w?.id ?? null)).catch(() => {});

  const fallback = () => {
    $("#panelBtn").textContent = "Clique no ícone do BetBlock na barra ↗";
  };
  $("#panelBtn").addEventListener("click", () => {
    if (windowId == null) return fallback();
    // Call synchronously (preserve the gesture); handle the async rejection
    // on the returned Promise — a sync try/catch can't catch it.
    chrome.sidePanel.open({ windowId }).catch(fallback);
  });
}

function wireBypass() {
  const input = $("#challenge");
  const btn = $("#bypassBtn");

  // No paste / drop — the friction is the point.
  for (const evt of ["paste", "drop"]) {
    input.addEventListener(evt, (e) => e.preventDefault());
  }
  input.addEventListener("input", () => {
    btn.disabled = normalize(input.value) !== normalize(PHRASE);
  });

  btn.addEventListener("click", async () => {
    if (btn.disabled || !blockedUrl) return;
    btn.disabled = true;
    btn.textContent = "Liberando…";
    const res = await chrome.runtime.sendMessage({ type: MSG.BYPASS, url: blockedUrl }).catch(() => null);
    // On success the SW re-navigates this tab; if not, show feedback.
    if (!res || !res.ok) {
      btn.textContent = "Não foi possível liberar";
    }
  });
}

/* ---------- title-block actions ---------- */

function hostnameOf(url) {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return "";
  }
}

function wireTitleActions() {
  $("#optDomain").textContent = `O site todo (${hostnameOf(blockedUrl) || "este site"})`;
  $("#addSiteBtn").addEventListener("click", addSiteFromBlock);
  $("#unblockBtn").addEventListener("click", openUnlock);
  $("#unlockInput").addEventListener("input", validateUnlock);
  $("#unlockModal").addEventListener("change", validateUnlock);
  $("#unlockCancel").addEventListener("click", closeUnlock);
  $("#unlockBackdrop").addEventListener("click", closeUnlock);
  $("#unlockConfirm").addEventListener("click", confirmUnlock);
  $("#unlockModal").addEventListener("keydown", onModalKeydown);
}

async function addSiteFromBlock() {
  const host = hostnameOf(blockedUrl);
  if (!host) return;
  const settings = await getSettings();
  const entries = settings.entries || [];
  const exists = entries.some((e) => e.type === "domain" && e.value === host);
  if (!exists) {
    const entry = {
      id: (crypto.randomUUID && crypto.randomUUID()) || `u-${Date.now()}`,
      type: "domain",
      value: host,
      enabled: true,
      builtin: false,
      group: "user",
    };
    await setSettings({ entries: [...entries, entry] });
  }
  $("#titleActions").hidden = true;
  const ok = $("#titleOk");
  ok.textContent = exists
    ? `✓ ${host} já estava na sua lista de bloqueio.`
    : `✓ ${host} adicionado à sua lista — agora é bloqueado antes de carregar.`;
  ok.hidden = false;
}

/* ---------- unlock modal (random 4-digit code + scope/duration) ---------- */

const TEMP_ALLOW_MS = 2 * 60 * 60 * 1000; // "Por agora" = 2 horas
let unlockCode = "";
let unlockTrigger = null; // element to restore focus to when the modal closes

function openUnlock() {
  unlockTrigger = document.activeElement;
  unlockCode = String(Math.floor(1000 + Math.random() * 9000));
  $("#unlockCode").textContent = unlockCode;
  $("#unlockInput").value = "";
  for (const r of document.querySelectorAll('#unlockModal input[type="radio"]')) r.checked = false;
  $("#unlockConfirm").disabled = true;
  $("#unlockModal").hidden = false;
  $("#unlockInput").focus();
}

function closeUnlock() {
  $("#unlockModal").hidden = true;
  if (unlockTrigger && typeof unlockTrigger.focus === "function") unlockTrigger.focus();
}

// Modal a11y: Escape closes; Tab is trapped within the dialog.
function onModalKeydown(e) {
  if ($("#unlockModal").hidden) return;
  if (e.key === "Escape") {
    e.preventDefault();
    closeUnlock();
    return;
  }
  if (e.key !== "Tab") return;
  const f = [...$("#unlockModal").querySelectorAll("input, button")].filter((el) => !el.disabled);
  if (!f.length) return;
  const first = f[0];
  const last = f[f.length - 1];
  if (e.shiftKey && document.activeElement === first) {
    e.preventDefault();
    last.focus();
  } else if (!e.shiftKey && document.activeElement === last) {
    e.preventDefault();
    first.focus();
  }
}

function selectedRadio(name) {
  const el = document.querySelector(`#unlockModal input[name="${name}"]:checked`);
  return el ? el.value : "";
}

function validateUnlock() {
  const ok =
    $("#unlockInput").value.trim() === unlockCode &&
    !!selectedRadio("scope") &&
    !!selectedRadio("dur");
  $("#unlockConfirm").disabled = !ok;
}

async function confirmUnlock() {
  if ($("#unlockConfirm").disabled || !blockedUrl) return;
  const scope = selectedRadio("scope");
  const dur = selectedRadio("dur");
  let value = "";
  try {
    const u = new URL(blockedUrl);
    value = scope === "url" ? u.origin + u.pathname : u.hostname.replace(/^www\./, "");
  } catch {
    return;
  }
  const until = dur === "perma" ? null : Date.now() + TEMP_ALLOW_MS;

  const settings = await getSettings();
  const now = Date.now();
  const list = (settings.titleAllow || []).filter(
    (a) => (!a.until || a.until > now) && !(a.scope === scope && a.value === value)
  );
  list.push({ scope, value, until });
  await setSettings({ titleAllow: list });

  location.replace(blockedUrl);
}

init();
