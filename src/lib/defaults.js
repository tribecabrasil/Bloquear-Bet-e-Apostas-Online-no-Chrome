// Seed data and default settings.
//
// Effectiveness note: blocking only the `.bet` gTLD covers a tiny slice of the
// real gambling market — most operators use `.com`, and Brazil's regulated
// market lives under `.bet.br`. So we seed a curated, fully-editable starter
// list. The user can disable or delete any entry; nothing is locked.

/**
 * @typedef {Object} Entry
 * @property {string} id        Stable unique id.
 * @property {"tld"|"domain"|"keyword"|"title"} type
 * @property {string} value     Bare value (no scheme/path), lowercase.
 * @property {boolean} enabled
 * @property {boolean} builtin  Seeded by us (vs. user-added) — display only.
 * @property {"tld"|"recommended"|"keyword"|"user"|"title"} group
 */

const recommendedDomains = [
  "bet365.com",
  "betano.com",
  "blaze.com",
  "estrelabet.com",
  "pixbet.com",
  "betnacional.com",
  "sportingbet.com",
  "betfair.com",
  "betway.com",
  "kto.com",
  "novibet.com",
  "1xbet.com",
  "parimatch.com",
  "superbet.com",
  "betsson.com",
  "stake.com",
];

// Keyword entries are aggressive (match any host containing the substring),
// so they ship DISABLED — the user opts in from the panel.
const keywords = ["aposta", "cassino", "casino", "gambling"];

// Page-title phrases (the "advanced" net): betting sites almost always carry one
// of these in their SEO <title>. Matched accent/case-insensitively by the content
// script (src/content/title-guard.js). Shipped ENABLED — false positives (news)
// are handled by the quick "Liberar acesso" flow on the blocked page.
// Matching is stem/plural-tolerant (see title-guard.js), so "casa de apostas"
// also catches "casas de apostas" and "apostas" catches "apostar".
const titlePhrases = [
  "casa de apostas",
  "site de apostas",
  "apostas esportivas",
  "aposta esportiva",
  "apostas online",
  "cassino online",
  "casino online",
  "bônus de aposta",
  "crash & double",
  "rodadas grátis",
  "jogo do tigrinho",
  "como apostar",
];

/** @type {Entry[]} exported so existing installs can be migrated (background.js). */
export const TITLE_SEED = titlePhrases.map((p) => ({
  id: "title-" + p.replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""),
  type: "title",
  value: p,
  enabled: true,
  builtin: true,
  group: "title",
}));

/** @type {Entry[]} */
export const SEED_ENTRIES = [
  // The user's core request: the `.bet` TLD.
  { id: "tld-bet", type: "tld", value: "bet", enabled: true, builtin: true, group: "tld" },
  // Brazil's regulated betting market — one entry blocks every *.bet.br site.
  { id: "dom-bet-br", type: "domain", value: "bet.br", enabled: true, builtin: true, group: "tld" },

  ...recommendedDomains.map((d) => ({
    id: "rec-" + d,
    type: "domain",
    value: d,
    enabled: true,
    builtin: true,
    group: "recommended",
  })),

  ...keywords.map((k) => ({
    id: "kw-" + k,
    type: "keyword",
    value: k,
    enabled: false,
    builtin: true,
    group: "keyword",
  })),

  ...TITLE_SEED,
];

export const DEFAULT_SETTINGS = {
  enabled: true,
  theme: "system", // "system" | "light" | "dark"
  bypassMinutes: 10,
  entries: SEED_ENTRIES,
  titleAllow: [], // exceptions: [{ scope:"url"|"domain", value, until: number|null }]
};
