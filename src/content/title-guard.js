// BetBlock title guard — content script (classic, runs on every top frame at
// document_start). declarativeNetRequest can't see the page <title>, so this
// catches betting sites that aren't on the domain list yet by matching their SEO
// title, then redirects to the extension's blocked page (which offers
// "Bloquear este site" / "Liberar acesso").
//
// Matching is plural/singular/inflection tolerant: title and phrase are
// normalized (lowercase + accent-stripped), split into words, stopwords ("de",
// "da", ...) dropped, and each phrase word is matched as a STEM PREFIX against a
// CONTIGUOUS run of title words. So "casa de apostas" catches "Casas de Apostas",
// and "apostas" catches "apostar".
//
// It necessarily runs AFTER the HTML starts loading (the <title> only exists once
// the <head> is parsed), so it's a secondary net — confirmed sites should be
// promoted to a domain block. To avoid flashing betting content, the page is
// hidden until the title is known, with a hard safety timeout so a legitimate
// page is never left stuck hidden.
(() => {
  const root = document.documentElement;
  let revealed = false;
  let blocked = false;

  function reveal() {
    if (revealed) return;
    revealed = true;
    try {
      root.style.removeProperty("visibility");
    } catch {}
  }

  try {
    root.style.setProperty("visibility", "hidden", "important");
  } catch {}
  const safety = setTimeout(reveal, 1500);

  // lowercase + strip diacritics (NFD, drop the U+0300–U+036F combining range)
  // without any fragile literal-combining-char regex in source.
  const norm = (s) =>
    String(s || "")
      .toLowerCase()
      .normalize("NFD")
      .split("")
      .filter((c) => {
        const n = c.charCodeAt(0);
        return n < 0x300 || n > 0x36f;
      })
      .join("");

  const STOP = new Set([
    "de", "da", "do", "das", "dos", "e", "em", "no", "na", "para", "por",
    "com", "a", "o", "as", "os", "the",
  ]);

  // crude PT plural strip so singular/plural collapse ("casas" -> "casa")
  const stem = (w) => (w.length > 3 && w.endsWith("s") ? w.slice(0, -1) : w);
  const words = (s) => norm(s).split(/[^a-z0-9]+/).filter(Boolean);
  const sigRoots = (phrase) => words(phrase).filter((w) => !STOP.has(w)).map(stem);

  function titleWords() {
    const og = document.querySelector('meta[property="og:title"]');
    const raw = (document.title || "") + " " + (og ? og.getAttribute("content") || "" : "");
    return words(raw).filter((w) => !STOP.has(w));
  }

  // true if `roots` appears as a contiguous run in `tw`, each root a word prefix.
  function adjMatch(tw, roots) {
    if (!roots.length || tw.length < roots.length) return false;
    for (let j = 0; j + roots.length <= tw.length; j++) {
      let ok = true;
      for (let k = 0; k < roots.length; k++) {
        if (!tw[j + k].startsWith(roots[k])) {
          ok = false;
          break;
        }
      }
      if (ok) return true;
    }
    return false;
  }

  function isAllowed(list) {
    const now = Date.now();
    const host = location.hostname.replace(/^www\./, "");
    const urlKey = location.origin + location.pathname;
    return (list || []).some((a) => {
      if (!a || (a.until && a.until < now)) return false;
      if (a.scope === "domain")
        return a.value.includes(".") && (host === a.value || host.endsWith("." + a.value));
      if (a.scope === "url") return urlKey === a.value;
      return false;
    });
  }

  function redirect(phrase) {
    const url =
      chrome.runtime.getURL("src/blocked/blocked.html") +
      "#v=title&t=" +
      encodeURIComponent(phrase) +
      "&u=" +
      encodeURIComponent(location.href);
    location.replace(url);
  }

  chrome.storage.local.get("settings", ({ settings }) => {
    const s = { enabled: true, entries: [], titleAllow: [], ...(settings || {}) };
    const rules = (s.entries || [])
      .filter((e) => e && e.enabled && e.type === "title")
      .map((e) => ({ roots: sigRoots(e.value), label: e.value }))
      .filter((r) => r.roots.length);

    if (!s.enabled || !rules.length || isAllowed(s.titleAllow)) {
      clearTimeout(safety);
      reveal();
      return;
    }

    let settled = false; // reveal a legitimate page once we've seen its title
    let last = null; // skip redundant work when the title hasn't changed
    const check = () => {
      if (blocked) return;
      const tw = titleWords();
      const key = tw.join(" ");
      if (key === last) return;
      last = key;
      if (!tw.length) return; // title not parsed yet; stay hidden until safety

      const hit = rules.find((r) => adjMatch(tw, r.roots));
      if (hit) {
        blocked = true;
        clearTimeout(safety);
        redirect(hit.label);
        return;
      }
      if (!settled) {
        settled = true;
        clearTimeout(safety);
        reveal();
      }
    };

    check();
    // Watch for the <title> appearing / changing (covers late & SPA titles).
    const mo = new MutationObserver(check);
    mo.observe(root, { subtree: true, childList: true, characterData: true });
    setTimeout(() => {
      mo.disconnect();
      reveal();
    }, 10000);
  });
})();
