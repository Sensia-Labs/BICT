import { THRESHOLDS as T } from "./thresholds";
import type { Zone } from "./types";

export type ZoneTone = "ok" | "alert" | "off";

export function zoneTone(z: Zone): ZoneTone {
  if (z.sensor === "disconnected" || z.skinTempC === null) return "off";
  if (z.heating === "fault" || z.skinTempC < T.skinTempLowC || z.skinTempC > T.skinTempHighC) return "alert";
  return "ok";
}

export const toneFill: Record<ZoneTone, string> = { ok: "#14b8a6", alert: "#ef4444", off: "#94a3b8" };
export const toneText: Record<ZoneTone, string> = { ok: "text-teal-700", alert: "text-red-600", off: "text-slate-400" };
