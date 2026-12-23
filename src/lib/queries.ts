import "server-only";
import { desc, gte, isNull, asc } from "drizzle-orm";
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

export async function getHistory(minutes: number) {
  const since = new Date(Date.now() - minutes * 60_000);
  const rows = await db.select().from(schema.readings).where(gte(schema.readings.t, since)).orderBy(asc(schema.readings.t));
  const step = Math.max(1, Math.ceil(rows.length / 300));
  return toSeries(rows.filter((_, i) => i % step === 0));
}

export async function getAlerts() {
  const rows = await db.select().from(schema.alerts).orderBy(desc(schema.alerts.raisedAt)).limit(200);
  return rows.map(toAlert);
}
