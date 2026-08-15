import { useEffect } from "react";

// =============================================================
// ⚠️ IMPORTANT: DO NOT import PSV CSS at module scope in SSR setups.
// We load them dynamically on the client using <link> tags.
// =============================================================
const PSV_CSS_URLS = [
  "https://unpkg.com/@photo-sphere-viewer/core/index.css",
  "https://unpkg.com/@photo-sphere-viewer/markers-plugin/index.css",
] as const;

export function useLoadPSVStyles() {
  useEffect(() => {
    if (typeof document === "undefined") return;
    PSV_CSS_URLS.forEach((href) => {
      const sel = `link[data-psv-css='${href}']`;
      if (!document.querySelector(sel)) {
        const link = document.createElement("link");
        link.rel = "stylesheet";
        link.href = href;
        link.setAttribute("data-psv-css", href);
        document.head.appendChild(link);
      }
    });
  }, []);
}
