// Message types exchanged between extension pages and the service worker.
export const MSG = {
  // Blocked page -> SW: user chose to temporarily allow a blocked site.
  BYPASS: "bypass",
  // Blocked page -> SW: a navigation was blocked (increment stats).
  RECORD_BLOCK: "recordBlock",
};
