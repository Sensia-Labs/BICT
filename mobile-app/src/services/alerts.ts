import { Alert, Snapshot } from './types';
import { PLACEHOLDER_THRESHOLDS as T } from './thresholds';

type Candidate = Omit<Alert, 'id' | 'raisedAt' | 'acknowledgedAt'> & { key: string };

/** Conditions currently true in a snapshot. Thresholds are placeholders (see thresholds.ts). */
export function evaluate(s: Snapshot): Candidate[] {
  const out: Candidate[] = [];
  for (const z of s.zones) {
    if (z.sensor === 'disconnected') {
      out.push({ key: `sensor-${z.id}`, category: 'sensor', priority: 'warning', origin: 'technical',
        zone: z.id, message: `${z.id} ${z.name}: skin sensor disconnected` });
    } else if (z.skinTempC !== null && z.skinTempC < T.skinTempLowC) {
      out.push({ key: `low-${z.id}`, category: 'thermal', priority: 'priority', origin: 'reliable',
        zone: z.id, message: `${z.id} ${z.name}: low skin temperature (${z.skinTempC.toFixed(1)} °C)` });
    } else if (z.skinTempC !== null && z.skinTempC > T.skinTempHighC) {
      out.push({ key: `high-${z.id}`, category: 'thermal', priority: 'priority', origin: 'reliable',
        zone: z.id, message: `${z.id} ${z.name}: high skin temperature (${z.skinTempC.toFixed(1)} °C)` });
    }
    if (z.heating === 'fault') {
      out.push({ key: `heat-${z.id}`, category: 'heating', priority: 'priority', origin: 'technical',
        zone: z.id, message: `${z.id} ${z.name}: heating element fault` });
    }
  }
  const c = s.cardiac;
  if (c.quality !== 'good') {
    out.push({ key: 'hr-signal', category: 'cardiac', priority: 'info', origin: 'uncertain',
      message: 'Heart rate: insufficient signal quality' });
  } else if (c.bpm !== null && (c.bpm < T.bpmLow || c.bpm > T.bpmHigh)) {
    out.push({ key: 'hr-range', category: 'cardiac', priority: 'priority', origin: 'reliable',
      message: `Heart rate out of range (${c.bpm} bpm)` });
  }
  if (s.device.batteryPct <= T.batteryLowPct) {
    out.push({ key: 'battery', category: 'power', priority: 'warning', origin: 'technical',
      message: `Battery low (${s.device.batteryPct} %)` });
  }
  if (s.gps.status === 'unavailable') {
    out.push({ key: 'gps', category: 'gps', priority: 'info', origin: 'technical', message: 'GPS position unavailable' });
  }
  return out;
}
