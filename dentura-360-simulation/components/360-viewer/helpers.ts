import { Assessment } from "./types";

// Note: addOrUpdateMarker function removed - markers are now defined in viewer configuration

export function toggleMarkerFound(marker: any, plugin: any) {
  const markerId = marker.id;
  const currentStyle = marker.svgStyle;
  const found = currentStyle?.fill === "#3b82f6";
  const next = found
    ? { svgStyle: { fill: "#ef4444", stroke: "#991b1b" } }
    : { svgStyle: { fill: "#3b82f6", stroke: "#1e3a8a" } }; // blue when found
  
  console.log("Toggling marker color:", { markerId, currentStyle, next });
  
  try {
    plugin.updateMarker({ id: markerId, ...next });
    console.log("Successfully updated marker color");
  } catch (e) {
    console.warn("Failed to update marker style:", e);
  }
}

export function degToRad(d: number) {
  return (d * Math.PI) / 180;
}

export function formatMMSS(sec: number) {
  const m = Math.floor(sec / 60)
    .toString()
    .padStart(1, "0");
  const s = (sec % 60).toString().padStart(2, "0");
  return `${m}:${s}`;
}

// Self-tests (lightweight runtime checks)
export function validateAssessment(a: Assessment) {
  const errors: string[] = [];
  if (!a.id || !a.title || !a.scenarios?.length) errors.push("Assessment must have id/title/scenarios");
  a.scenarios.forEach((s) => {
    if (!s.id || !s.mediaUrl) errors.push(`Scenario ${s.title || s.id} missing id/mediaUrl`);
    s.hotspots.forEach((h) => {
      if (typeof h.yaw !== "number" || typeof h.pitch !== "number")
        errors.push(`Hotspot ${h.title} requires numeric yaw/pitch`);
      if (h.type === "choice" && (!h.choices || !h.choices.length))
        errors.push(`Hotspot ${h.title} of type 'choice' requires choices`);
    });
  });
  if (errors.length) console.error("[Schema Validation]", errors);
  else console.debug("[Schema Validation] OK");
}
