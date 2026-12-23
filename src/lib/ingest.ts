import "server-only";
import { and, eq, isNull } from "drizzle-orm";
import { db, schema } from "@/db";
import { evaluate } from "./rules";
import type { Snapshot } from "./types";

/** Store one garment snapshot and open or clear alerts to match it. */
export async function saveSnapshot(snap: Omit<Snapshot, "t">, deviceId: number | null = null) {
  await db.insert(schema.readings).values({ ...snap, deviceId });
  await syncAlerts(snap);
}

async function syncAlerts(snap: Omit<Snapshot, "t">) {
  const candidates = evaluate(snap);
  const open = await db.select().from(schema.alerts).where(isNull(schema.alerts.resolvedAt));
  const openKeys = new Set(open.map((a) => a.key));
  const activeKeys = new Set(candidates.map((c) => c.key));

  const fresh = candidates.filter((c) => !openKeys.has(c.key));
  if (fresh.length) await db.insert(schema.alerts).values(fresh.map((c) => ({ ...c, zone: c.zone ?? null })));

  for (const a of open) {
    if (!activeKeys.has(a.key)) {
      await db.update(schema.alerts).set({ resolvedAt: new Date() })
        .where(and(eq(schema.alerts.id, a.id), isNull(schema.alerts.resolvedAt)));
    }
  }
}
