// Classic (non-module) script loaded synchronously in <head> BEFORE the CSS,
// to set the theme before first paint and avoid a flash of the wrong theme.
// chrome.storage is async, so the chosen theme is mirrored to localStorage
// (see theme.js) and read here. Default ("system") leaves it to the OS.
(function () {
  try {
    var t = localStorage.getItem("blockbet.theme");
    var el = document.documentElement;
    if (t === "light" || t === "dark") {
      el.setAttribute("data-theme", t);
      el.style.colorScheme = t;
    } else {
      el.removeAttribute("data-theme");
      el.style.colorScheme = "light dark";
    }
  } catch (e) {
    /* localStorage may be unavailable; CSS @media handles the fallback */
  }
})();
