// Shared theme application for extension pages.
// Source of truth is chrome.storage (settings.theme); localStorage is a fast
// mirror read by theme-init.js to prevent a flash before first paint.

/** @param {"system"|"light"|"dark"} theme */
export function applyTheme(theme) {
  const el = document.documentElement;
  if (theme === "light" || theme === "dark") {
    el.setAttribute("data-theme", theme);
    el.style.colorScheme = theme;
  } else {
    el.removeAttribute("data-theme");
    el.style.colorScheme = "light dark";
  }
  try {
    localStorage.setItem("blockbet.theme", theme || "system");
  } catch {
    /* ignore */
  }
}
