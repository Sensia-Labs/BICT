import type { AlertPriority, Snapshot } from "./types";
import { THRESHOLDS as T } from "./thresholds";

export interface Candidate {
  key: string;
  category: string;
  priority: AlertPriority;
  origin: "reliable" | "uncertain" | "technical";
  message: string;
  zone?: string;
}

/** Alert conditions that are true in a snapshot. */
export function evaluate(s: Omit<Snapshot, "t">): Candidate[] {
  const out: Candidate[] = [];
  for (const z of s.zones) {
    if (z.sensor === "disconnected") {
      out.push({ key: `sensor-${z.id}`, category: "sensor", priority: "warning", origin: "technical", zone: z.id,
        message: `${z.id} ${z.name}: skin sensor disconnected` });
    } else if (z.skinTempC !== null && z.skinTempC < T.skinTempLowC) {
      out.push({ key: `low-${z.id}`, category: "thermal", priority: "priority", origin: "reliable", zone: z.id,
        message: `${z.id} ${z.name}: low skin temperature (${z.skinTempC.toFixed(1)} °C)` });
    } else if (z.skinTempC !== null && z.skinTempC > T.skinTempHighC) {
      out.push({ key: `high-${z.id}`, category: "thermal", priority: "priority", origin: "reliable", zone: z.id,
        message: `${z.id} ${z.name}: high skin temperature (${z.skinTempC.toFixed(1)} °C)` });
    }
    if (z.heating === "fault") {
      out.push({ key: `heat-${z.id}`, category: "heating", priority: "priority", origin: "technical", zone: z.id,
        message: `${z.id} ${z.name}: heating element fault` });
    }
  }
  if (s.signalQuality !== "good") {
    out.push({ key: "hr-signal", category: "cardiac", priority: "info", origin: "uncertain",
      message: "Heart rate: insufficient signal quality" });
  } else if (s.bpm !== null && (s.bpm < T.bpmLow || s.bpm > T.bpmHigh)) {
    out.push({ key: "hr-range", category: "cardiac", priority: "priority", origin: "reliable",
      message: `Heart rate out of range (${s.bpm} bpm)` });
  }
  if (s.batteryPct <= T.batteryLowPct) {
    out.push({ key: "battery", category: "power", priority: "warning", origin: "technical",
      message: `Battery low (${s.batteryPct} %)` });
  }
  if (s.gps.status === "unavailable") {
    out.push({ key: "gps", category: "gps", priority: "info", origin: "technical", message: "GPS position unavailable" });
  }
  return out;
}
