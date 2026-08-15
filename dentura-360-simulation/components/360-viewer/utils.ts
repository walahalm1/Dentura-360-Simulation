import { Assessment } from "./types";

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
