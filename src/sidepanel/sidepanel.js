// Side panel logic: renders settings, writes changes back to storage.
// The service worker watches storage and rebuilds the blocking rules.
import { getSettings, setSettings, getStats, getLog, clearLog } from "../lib/storage.js";
import { applyTheme } from "../lib/theme.js";
import { parseInput } from "../lib/patterns.js";

const $ = (sel) => document.querySelector(sel);

// null = history collapsed; "total"/"today" = panel open with that scope.
let historyScope = null;

const GROUPS = [
  { key: "tld", title: "Bloqueios principais", hint: "O TLD .bet e o mercado regulado .bet.br." },
  { key: "recommended", title: "Lista recomendada", hint: "Operadores de aposta conhecidos — desative os que não quiser." },
  { key: "user", title: "Seus bloqueios", hint: "" },
  { key: "keyword", title: "Palavras-chave (avançado)", hint: "Bloqueia qualquer domínio que contenha a palavra. Pode bloquear sites demais." },
  { key: "title", title: "Bloqueio por título (avançado)", hint: "Bloqueia páginas cujo TÍTULO contém a frase (roda após o site começar a carregar). Em falso-positivo, use “Liberar acesso” na tela de bloqueio." },
];

const BADGE = {
  tld: { label: "TLD", cls: "item__badge--tld" },
  domain: { label: "site", cls: "" },
  keyword: { label: "palavra", cls: "item__badge--kw" },
  title: { label: "título", cls: "item__badge--title" },
};

function displayValue(entry) {
  if (entry.type === "tld") return "." + entry.value;
  if (entry.type === "keyword" || entry.type === "title") return `“${entry.value}”`;
  return entry.value;
}

/* ---------- rendering ---------- */

function updateMaster(enabled) {
  $("#masterSwitch").checked = enabled;
  $("#masterSub").textContent = enabled ? "Bloqueando sites de apostas" : "Proteção desativada";
  document.body.classList.toggle("is-off", !enabled);
}

function updateTheme(theme) {
  for (const btn of document.querySelectorAll(".theme__btn")) {
    btn.setAttribute("aria-pressed", String(btn.dataset.themeChoice === (theme || "system")));
  }
}

function updateStats(stats) {
  $("#statTotal").textContent = String(stats.total || 0);
  $("#statToday").textContent = String(stats.today || 0);
}

function updateStatsExpanded() {
  $("#statTotalBtn").setAttribute("aria-expanded", String(historyScope === "total"));
  $("#statTodayBtn").setAttribute("aria-expanded", String(historyScope === "today"));
}

function dayKey(ts) {
  return new Date(ts).toISOString().slice(0, 10);
}

/** Human, pt-BR relative time for a history entry. */
function timeAgo(ts) {
  if (!Number.isFinite(ts)) return "—";
  const min = Math.floor((Date.now() - ts) / 60000);
  if (min < 1) return "agora";
  if (min < 60) return `há ${min} min`;
  const h = Math.floor(min / 60);
  if (h < 24) return `há ${h} h`;
  const d = new Date(ts);
  const pad = (n) => String(n).padStart(2, "0");
  const hhmm = `${pad(d.getHours())}:${pad(d.getMinutes())}`;
  if (Math.floor(h / 24) === 1) return `ontem ${hhmm}`;
  return `${pad(d.getDate())}/${pad(d.getMonth() + 1)} ${hhmm}`;
}

/** Render (or hide) the block-history panel for the current scope. */
async function renderHistory() {
  const section = $("#history");
  // Set hidden synchronously (before any await) so it stays consistent with the
  // aria-expanded state the caller updates in the same tick.
  section.hidden = historyScope == null;
  if (historyScope == null) return;
  const [log, stats] = await Promise.all([getLog(), getStats()]);
  const list = historyScope === "today" ? log.filter((e) => dayKey(e.time) === stats.day) : log;

  $("#historyTitle").textContent =
    historyScope === "today" ? "Bloqueios de hoje" : "Histórico de bloqueios";

  const root = $("#historyList");
  root.replaceChildren();
  if (!list.length) {
    const li = document.createElement("li");
    li.className = "history__empty";
    li.textContent = "Nenhum bloqueio registrado ainda.";
    root.append(li);
    return;
  }
  for (const ev of list) {
    const li = document.createElement("li");
    li.className = "history__item";
    const host = document.createElement("span");
    host.className = "history__host";
    host.textContent = ev.host;
    host.title = ev.host;
    const time = document.createElement("span");
    time.className = "history__time";
    time.textContent = timeAgo(ev.time);
    li.append(host, time);
    root.append(li);
  }
}

function renderItem(entry) {
  const li = document.createElement("li");
  li.className = "item" + (entry.enabled ? "" : " is-disabled");

  const badge = BADGE[entry.type] || BADGE.domain;
  const value = displayValue(entry);

  const badgeEl = document.createElement("span");
  badgeEl.className = "item__badge " + badge.cls;
  badgeEl.textContent = badge.label;

  const valueEl = document.createElement("span");
  valueEl.className = "item__value";
  valueEl.textContent = value;
  valueEl.title = value;

  const sw = document.createElement("label");
  sw.className = "switch switch--sm";
  const input = document.createElement("input");
  input.type = "checkbox";
  input.checked = entry.enabled;
  input.dataset.id = entry.id;
  input.dataset.action = "toggle";
  input.setAttribute("aria-label", `Bloquear ${value}`);
  const track = document.createElement("span");
  track.className = "switch__track";
  track.setAttribute("aria-hidden", "true");
  sw.append(input, track);

  const remove = document.createElement("button");
  remove.type = "button";
  remove.className = "item__remove";
  remove.dataset.id = entry.id;
  remove.dataset.action = "remove";
  remove.setAttribute("aria-label", `Remover ${value} da lista`);
  remove.textContent = "✕";

  li.append(badgeEl, valueEl, sw, remove);
  return li;
}

function renderLists(entries) {
  const root = $("#lists");

  // A storage write re-renders the whole list (onChanged fires in this same
  // panel). Preserve keyboard focus so toggling items with the keyboard
  // doesn't drop focus to <body>.
  const active = document.activeElement;
  const focusId = active && active.dataset ? active.dataset.id : null;
  const focusAction = active && active.dataset ? active.dataset.action : null;

  root.replaceChildren();

  for (const group of GROUPS) {
    const items = entries.filter((e) => (e.group || "user") === group.key);
    if (!items.length && group.key !== "user") continue;

    const section = document.createElement("section");
    section.className = "group";

    const head = document.createElement("div");
    head.className = "group__head";
    const title = document.createElement("h2");
    title.className = "group__title";
    title.textContent = group.title;
    const count = document.createElement("span");
    count.className = "group__count";
    count.textContent = `${items.filter((e) => e.enabled).length}/${items.length}`;
    head.append(title, count);
    section.append(head);

    if (group.hint) {
      const hint = document.createElement("p");
      hint.className = "group__hint";
      hint.textContent = group.hint;
      section.append(hint);
    }

    if (!items.length) {
      const empty = document.createElement("p");
      empty.className = "group__hint";
      empty.textContent = "Nenhum ainda. Adicione um site ou palavra acima.";
      section.append(empty);
    } else {
      const ul = document.createElement("ul");
      ul.className = "list";
      for (const entry of items) ul.append(renderItem(entry));
      section.append(ul);
    }

    root.append(section);
  }

  if (focusId) {
    const sel =
      `[data-id="${CSS.escape(focusId)}"]` + (focusAction ? `[data-action="${focusAction}"]` : "");
    root.querySelector(sel)?.focus();
  }
}

async function refresh() {
  const [settings, stats] = await Promise.all([getSettings(), getStats()]);
  updateMaster(settings.enabled);
  updateTheme(settings.theme);
  updateStats(stats);
  updateStatsExpanded();
  renderLists(settings.entries || []);
  renderHistory();
}

/* ---------- events ---------- */

function showError(msg) {
  const el = $("#addError");
  el.textContent = msg || "";
  el.hidden = !msg;
}

async function addEntry(ev) {
  ev.preventDefault();
  const input = $("#addInput");
  const parsed = parseInput(input.value);
  if (parsed.error) return showError(parsed.error);

  const settings = await getSettings();
  const entries = settings.entries || [];
  const dup = entries.find((e) => e.type === parsed.type && e.value === parsed.value);
  if (dup) {
    showError(`"${displayValue(parsed)}" já está na lista.`);
    return;
  }

  const entry = {
    id: (crypto.randomUUID && crypto.randomUUID()) || `u-${Date.now()}-${entries.length}`,
    type: parsed.type,
    value: parsed.value,
    enabled: true,
    builtin: false,
    group: parsed.type === "keyword" ? "keyword" : parsed.type === "title" ? "title" : "user",
  };
  await setSettings({ entries: [...entries, entry] });
  input.value = "";
  showError("");
  input.focus();
}

async function onListClick(ev) {
  const btn = ev.target.closest('[data-action="remove"]');
  if (!btn) return;
  const settings = await getSettings();
  await setSettings({ entries: (settings.entries || []).filter((e) => e.id !== btn.dataset.id) });
}

async function onListChange(ev) {
  const input = ev.target.closest('input[data-action="toggle"]');
  if (!input) return;
  const settings = await getSettings();
  const entries = (settings.entries || []).map((e) =>
    e.id === input.dataset.id ? { ...e, enabled: input.checked } : e
  );
  await setSettings({ entries });
}

async function onMasterChange(ev) {
  const enabled = ev.target.checked;
  // Friction: confirm before turning protection off (research-backed).
  if (!enabled && !confirm("Desativar a proteção? Sites de apostas voltarão a abrir normalmente.")) {
    ev.target.checked = true;
    return;
  }
  await setSettings({ enabled });
}

async function onThemeClick(ev) {
  const btn = ev.target.closest(".theme__btn");
  if (!btn) return;
  const theme = btn.dataset.themeChoice;
  applyTheme(theme);
  updateTheme(theme);
  await setSettings({ theme });
}

function onStatsClick(ev) {
  const btn = ev.target.closest(".stat");
  if (!btn) return;
  const scope = btn.dataset.scope;
  historyScope = historyScope === scope ? null : scope; // click again to close
  updateStatsExpanded();
  renderHistory();
}

async function onHistoryClear() {
  await clearLog(); // storage.onChanged -> refresh() -> renderHistory()
}

/* ---------- init ---------- */

(async function init() {
  // Reconcile theme with the source of truth (storage), correcting the
  // localStorage-based guess made by theme-init.js.
  applyTheme((await getSettings()).theme);

  $("#addForm").addEventListener("submit", addEntry);
  $("#addInput").addEventListener("input", () => showError(""));
  $("#lists").addEventListener("click", onListClick);
  $("#lists").addEventListener("change", onListChange);
  $("#masterSwitch").addEventListener("change", onMasterChange);
  $(".theme").addEventListener("click", onThemeClick);
  $(".stats").addEventListener("click", onStatsClick);
  $("#historyClear").addEventListener("click", onHistoryClear);

  chrome.storage.onChanged.addListener((changes, area) => {
    if (area === "local") refresh();
  });

  await refresh();
})();
