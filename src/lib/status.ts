import { THRESHOLDS as T } from "./thresholds";
import type { Zone } from "./types";

export type ZoneTone = "ok" | "cold" | "hot" | "off";

export function zoneTone(z: Zone): ZoneTone {
  if (z.sensor === "disconnected" || z.skinTempC === null) return "off";
  if (z.heating === "fault" || z.skinTempC > T.skinTempHighC) return "hot";
  if (z.skinTempC < T.skinTempLowC) return "cold";
  return "ok";
}

export const toneFill: Record<ZoneTone, string> = { ok: "#12a26a", cold: "#2fa8e0", hot: "#e5484d", off: "#b8c6c4" };
export const toneText: Record<ZoneTone, string> = { ok: "text-teal", cold: "text-cold", hot: "text-hot", off: "text-ink-soft" };
export const toneLabel: Record<ZoneTone, string> = { ok: "In range", cold: "Too cold", hot: "Too warm", off: "No reading" };

/** Position (0–1) of a temperature on the 34–39 °C thermal scale. */
export const scalePos = (c: number) => Math.min(1, Math.max(0, (c - 34) / 5));
