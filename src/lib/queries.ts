import "server-only";
import { asc, desc, gte, isNull, or } from "drizzle-orm";
import { db, schema } from "@/db";
import type { AlertRow, LivePayload, Snapshot } from "./types";

type ReadingRow = typeof schema.readings.$inferSelect;
type AlertDb = typeof schema.alerts.$inferSelect;

const iso = (d: Date | null) => (d ? d.toISOString() : null);

export const toSnapshot = (r: ReadingRow): Snapshot => ({
  t: r.t.toISOString(), zones: r.zones, bpm: r.bpm,
  signalQuality: r.signalQuality as Snapshot["signalQuality"], batteryPct: r.batteryPct,
  connection: r.connection as Snapshot["connection"], deviceState: r.deviceState as Snapshot["deviceState"], gps: r.gps,
});

export const toAlert = (a: AlertDb): AlertRow => ({
  id: a.id, category: a.category, priority: a.priority as AlertRow["priority"], origin: a.origin, message: a.message,
  zone: a.zone, raisedAt: a.raisedAt.toISOString(), resolvedAt: iso(a.resolvedAt),
  acknowledgedAt: iso(a.acknowledgedAt), acknowledgedBy: a.acknowledgedBy,
});

export const toSeries = (rows: ReadingRow[]) =>
  rows.map((r) => {
    const z = Object.fromEntries(r.zones.map((x) => [x.id, x.skinTempC]));
    return { t: r.t.toISOString(), bpm: r.bpm, Z1: z.Z1 ?? null, Z2: z.Z2 ?? null, Z3: z.Z3 ?? null, Z4: z.Z4 ?? null, Z5: z.Z5 ?? null };
  });

export async function getLive(): Promise<LivePayload> {
  const rows = await db.select().from(schema.readings).orderBy(desc(schema.readings.t)).limit(90);
  const open = await db.select().from(schema.alerts).where(isNull(schema.alerts.resolvedAt)).orderBy(desc(schema.alerts.raisedAt));
  return {
    snapshot: rows[0] ? toSnapshot(rows[0]) : null,
    series: toSeries(rows.reverse()),
    openAlerts: open.map(toAlert),
    simulated: process.env.SIMULATOR !== "off",
  };
}

export async function getAlerts() {
  const rows = await db.select().from(schema.alerts).orderBy(desc(schema.alerts.raisedAt)).limit(200);
  return rows.map(toAlert);
}

export interface TrackPoint { t: string; lat: number; lon: number }

/** GPS fixes for the last few minutes, thinned to at most 400 points. */
export async function getTrack(minutes: number): Promise<TrackPoint[]> {
  const since = new Date(Date.now() - minutes * 60_000);
  const rows = await db.select({ t: schema.readings.t, gps: schema.readings.gps })
    .from(schema.readings).where(gte(schema.readings.t, since)).orderBy(asc(schema.readings.t));
  const pts = rows.filter((r) => r.gps.lat !== null && r.gps.lon !== null)
    .map((r) => ({ t: r.t.toISOString(), lat: r.gps.lat!, lon: r.gps.lon! }));
  const step = Math.max(1, Math.ceil(pts.length / 400));
  return pts.filter((_, i) => i % step === 0 || i === pts.length - 1);
}

import { THRESHOLDS } from "./thresholds";

export interface ZoneStats { id: string; name: string; min: number | null; avg: number | null; max: number | null; inRangePct: number | null; coldMin: number; warmMin: number; missingPct: number }
export interface HrStats { min: number | null; avg: number | null; max: number | null; goodSignalPct: number }
export interface HistoryEvent { t: string; kind: "raised" | "cleared" | "acknowledged"; priority: AlertRow["priority"]; message: string; by?: string | null }
export interface HistoryReport { from: string; to: string; readings: number; series: ReturnType<typeof toSeries>; zones: ZoneStats[]; hr: HrStats; events: HistoryEvent[] }

const round1 = (n: number) => Math.round(n * 10) / 10;

/** Full report for a time range: thinned series for charts, statistics from every reading. */
export async function getHistoryReport(minutes: number): Promise<HistoryReport> {
  const to = new Date();
  const from = new Date(to.getTime() - minutes * 60_000);
  const rows = await db.select().from(schema.readings).where(gte(schema.readings.t, from)).orderBy(asc(schema.readings.t));
  const stepMin = rows.length > 1 ? (rows[rows.length - 1].t.getTime() - rows[0].t.getTime()) / 60_000 / (rows.length - 1) : 0;

  const ids = ["Z1", "Z2", "Z3", "Z4", "Z5"] as const;
  const zones: ZoneStats[] = ids.map((id) => {
    const vals: number[] = [];
    let cold = 0, warm = 0, missing = 0, name: string = id;
    for (const r of rows) {
      const z = r.zones.find((x) => x.id === id);
      if (z) name = z.name;
      if (!z || z.skinTempC === null) { missing++; continue; }
      vals.push(z.skinTempC);
      if (z.skinTempC < THRESHOLDS.skinTempLowC) cold++;
      else if (z.skinTempC > THRESHOLDS.skinTempHighC) warm++;
    }
    const n = vals.length;
    return {
      id, name,
      min: n ? Math.min(...vals) : null,
      avg: n ? round1(vals.reduce((a, b) => a + b, 0) / n) : null,
      max: n ? Math.max(...vals) : null,
      inRangePct: n ? Math.round(((n - cold - warm) / n) * 100) : null,
      coldMin: Math.round(cold * stepMin),
      warmMin: Math.round(warm * stepMin),
      missingPct: rows.length ? Math.round((missing / rows.length) * 100) : 0,
    };
  });

  const bpm = rows.filter((r) => r.signalQuality === "good" && r.bpm !== null).map((r) => r.bpm!);
  const hr: HrStats = {
    min: bpm.length ? Math.min(...bpm) : null,
    avg: bpm.length ? Math.round(bpm.reduce((a, b) => a + b, 0) / bpm.length) : null,
    max: bpm.length ? Math.max(...bpm) : null,
    goodSignalPct: rows.length ? Math.round((bpm.length / rows.length) * 100) : 0,
  };

  const alertRows = await db.select().from(schema.alerts)
    .where(or(gte(schema.alerts.raisedAt, from), gte(schema.alerts.resolvedAt, from), gte(schema.alerts.acknowledgedAt, from)))
    .orderBy(desc(schema.alerts.raisedAt)).limit(500);
  const events: HistoryEvent[] = [];
  for (const a of alertRows) {
    const p = a.priority as AlertRow["priority"];
    if (a.raisedAt >= from) events.push({ t: a.raisedAt.toISOString(), kind: "raised", priority: p, message: a.message });
    if (a.acknowledgedAt && a.acknowledgedAt >= from) events.push({ t: a.acknowledgedAt.toISOString(), kind: "acknowledged", priority: p, message: a.message, by: a.acknowledgedBy });
    if (a.resolvedAt && a.resolvedAt >= from) events.push({ t: a.resolvedAt.toISOString(), kind: "cleared", priority: p, message: a.message });
  }
  events.sort((a, b) => b.t.localeCompare(a.t));

  const thin = Math.max(1, Math.ceil(rows.length / 360));
  return {
    from: from.toISOString(), to: to.toISOString(), readings: rows.length,
    series: toSeries(rows.filter((_, i) => i % thin === 0)),
    zones, hr, events: events.slice(0, 300),
  };
}

/** Every reading in the range, as CSV. */
export async function getHistoryCsv(minutes: number) {
  const from = new Date(Date.now() - minutes * 60_000);
  const rows = await db.select().from(schema.readings).where(gte(schema.readings.t, from)).orderBy(asc(schema.readings.t));
  const head = "time,Z1_c,Z2_c,Z3_c,Z4_c,Z5_c,heart_rate_bpm,signal,battery_pct,lat,lon";
  const lines = rows.map((r) => {
    const z = Object.fromEntries(r.zones.map((x) => [x.id, x.skinTempC ?? ""]));
    return [r.t.toISOString(), z.Z1, z.Z2, z.Z3, z.Z4, z.Z5, r.bpm ?? "", r.signalQuality, r.batteryPct, r.gps.lat ?? "", r.gps.lon ?? ""].join(",");
  });
  return [head, ...lines].join("\n") + "\n";
}
