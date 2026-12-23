import { and, eq, isNull, lt } from "drizzle-orm";
import { db, schema } from "@/db";
import { evaluate } from "./rules";
import type { Snapshot, Zone, ZoneId } from "./types";

export const ZONE_NAMES: Record<ZoneId, string> = {
  Z1: "Front trunk",
  Z2: "Back trunk",
  Z3: "Upper limbs",
  Z4: "Lower limbs",
  Z5: "Other zone",
};

const TARGET: Record<ZoneId, number> = { Z1: 36.7, Z2: 36.6, Z3: 36.2, Z4: 36.0, Z5: 36.4 };

// Starting point of the simulated walk (Lomé, near the lagoon).
const BASE: [number, number] = [6.1365, 1.2255];

const jitter = (v: number, a: number) => v + (Math.random() * 2 - 1) * a;
const round1 = (v: number) => Math.round(v * 10) / 10;

/** Simulated garment. Writes a reading to Postgres every 2 s and keeps alerts in sync. */
class Simulator {
  private tick = 0;
  private temps: Record<ZoneId, number> = { Z1: 36.6, Z2: 36.5, Z3: 36.1, Z4: 35.9, Z5: 36.2 };
  private battery = 87;
  private charging = false;
  private lat = 6.1319;
  private lon = 1.2228;

  async step() {
    this.tick++;
    const [cfg] = await db.select().from(schema.settings).where(eq(schema.settings.id, 1));
    const gpsEnabled = cfg?.gpsEnabled ?? true;

    const zones: Zone[] = (Object.keys(ZONE_NAMES) as ZoneId[]).map((id) => {
      const disconnected = id === "Z4" && this.tick % 40 >= 30;
      // Mean-reverting walk around a healthy value, with a slow cold dip on Z3
      // now and then so cold alerts and heating are visible.
      const dip = id === "Z3" && this.tick % 180 > 120 ? -1.4 : 0;
      const target = TARGET[id] + dip;
      this.temps[id] = Math.min(38.2, Math.max(34.2, jitter(this.temps[id] + (target - this.temps[id]) * 0.08, 0.06)));
      const t = this.temps[id];
      return {
        id,
        name: ZONE_NAMES[id],
        skinTempC: disconnected ? null : round1(t),
        heating: t < 36.3 ? "on" : "off",
        sensor: disconnected ? "disconnected" : "ok",
      };
    });
    const poor = this.tick % 25 >= 21;
    // Drain to 15 %, then "charge" back to full.
    this.charging = this.charging ? this.battery < 98 : this.battery <= 15;
    this.battery = Math.min(100, Math.max(5, this.battery + (this.charging ? 0.8 : -0.03)));
    // Walk a slow loop (about 900 m round) so the map shows a real track.
    const a = this.tick / 150;
    this.lat = BASE[0] + 0.0028 * Math.sin(a) + 0.0006 * Math.sin(a * 3.1);
    this.lon = BASE[1] + 0.0038 * Math.cos(a) + 0.0004 * Math.cos(a * 2.3);

    const snap: Omit<Snapshot, "t"> = {
      zones,
      bpm: poor ? null : Math.round(jitter(145, 6)),
      signalQuality: poor ? "poor" : "good",
      batteryPct: Math.round(this.battery),
      connection: "online",
      deviceState: "operating",
      gps: gpsEnabled
        ? { status: "active", lat: this.lat, lon: this.lon, accuracyM: 12 }
        : { status: "disabled", lat: null, lon: null, accuracyM: null },
    };
    await db.insert(schema.readings).values(snap);
    await this.syncAlerts(snap);

    // Keep 24 h of readings.
    if (this.tick % 300 === 0) {
      await db.delete(schema.readings).where(lt(schema.readings.t, new Date(Date.now() - 86_400_000)));
    }
  }

  private async syncAlerts(snap: Omit<Snapshot, "t">) {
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
}

const g = globalThis as unknown as { bictSim?: NodeJS.Timeout };

export function startSimulator() {
  if (g.bictSim) return;
  const sim = new Simulator();
  let busy = false;
  g.bictSim = setInterval(async () => {
    if (busy) return;
    busy = true;
    try {
      await sim.step();
    } catch (e) {
      console.error("[simulator]", (e as Error).message);
    } finally {
      busy = false;
    }
  }, 2000);
  console.log("[simulator] started: writing a simulated reading every 2 s");
}
