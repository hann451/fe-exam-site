// Sync environment detection for FE quiz <-> Tsuzuku Note integration (P1-5).
// Standalone / Home Screen launch alone does NOT force manual transfer when the return URL
// shares the same origin (manifest scope "/"); manual mode is used ONLY when backUrl is cross-origin.
(function (root) {
  function detectSyncEnvironment(opts) {
    const o = opts && typeof opts === "object" ? opts : {};
    let backUrl = typeof o.backUrl === "string" ? o.backUrl : "";
    let locationOrigin = typeof o.locationOrigin === "string" ? o.locationOrigin : "";

    if (!locationOrigin && typeof location !== "undefined" && location && location.origin) {
      locationOrigin = location.origin;
    }
    if (!backUrl && typeof location !== "undefined" && location && typeof location.search === "string") {
      try {
        const p = new URLSearchParams(location.search);
        const rawBack = p.get("back") || "";
        if (rawBack) {
          const parsed = new URL(rawBack, location.href);
          if (parsed.protocol === "https:" || parsed.protocol === "http:" || parsed.protocol === "file:") {
            backUrl = parsed.href;
          }
        }
      } catch (e) {}
    }

    let crossOriginBack = false;
    if (backUrl && locationOrigin && locationOrigin !== "null") {
      try {
        crossOriginBack = new URL(backUrl, locationOrigin).origin !== locationOrigin;
      } catch (e) {
        crossOriginBack = false;
      }
    }

    if (crossOriginBack) return "manual";
    return "auto";
  }

  if (typeof module !== "undefined" && module.exports) {
    module.exports = { detectSyncEnvironment };
  }
  if (root) {
    root.detectSyncEnvironment = detectSyncEnvironment;
  }
})(typeof globalThis !== "undefined" ? globalThis : typeof window !== "undefined" ? window : this);
