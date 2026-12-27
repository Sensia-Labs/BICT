import { eq } from "drizzle-orm";
import { z } from "zod";
import { db, schema } from "@/db";
import { hashKey } from "@/lib/device-keys";
import { saveSnapshot } from "@/lib/ingest";
import { rateLimit } from "@/lib/rate-limit";

function clientIp(req: Request) {
  return req.headers.get("x-forwarded-for")?.split(",")[0].trim() || req.headers.get("x-real-ip") || "unknown";
}

/*
 * Endpoint a Bict module posts its readings to.
 *   POST /api/ingest
 *   Authorization: Bearer BICT-XXXX-XXXX-XXXX-XXXX
 *   Content-Type: application/json
 */

const ZONE_NAMES = { Z1: "Front trunk", Z2: "Back trunk", Z3: "Upper limbs", Z4: "Lower limbs", Z5: "Other zone" } as const;

const Reading = z.object({
  zones: z.array(z.object({
    id: z.enum(["Z1", "Z2", "Z3", "Z4", "Z5"]),
    skinTempC: z.number().min(20).max(45).nullable(),
    heating: z.enum(["on", "off", "fault"]),
    sensor: z.enum(["ok", "disconnected"]),
  })).min(1).max(5),
  bpm: z.number().int().min(20).max(260).nullable(),
  signalQuality: z.enum(["good", "poor", "none"]),
  batteryPct: z.number().int().min(0).max(100),
  gps: z.object({
    lat: z.number().min(-90).max(90).nullable(),
    lon: z.number().min(-180).max(180).nullable(),
    accuracyM: z.number().min(0).max(10_000).nullable(),
  }).optional(),
});

export async function POST(req: Request) {
  // Cap requests per client so a wrong or leaked key cannot flood the database,
  // and key codes cannot be guessed at speed.
  const limit = rateLimit(`ingest:${clientIp(req)}`, 60, 60);
  if (!limit.ok) return Response.json({ error: "Too many requests." }, { status: 429, headers: { "Retry-After": String(limit.retryAfterS) } });

  const key = req.headers.get("authorization")?.match(/^Bearer\s+(.+)$/i)?.[1];
  if (!key) return Response.json({ error: "Send the module's key code as 'Authorization: Bearer <key>'." }, { status: 401 });

  const [device] = await db.select().from(schema.devices).where(eq(schema.devices.keyHash, hashKey(key)));
  if (!device) return Response.json({ error: "Unknown key code. Check it on the Devices page." }, { status: 401 });

  let body: unknown;
  try { body = await req.json(); } catch { return Response.json({ error: "The body must be JSON." }, { status: 400 }); }
  const parsed = Reading.safeParse(body);
  if (!parsed.success) return Response.json({ error: "Invalid reading.", issues: z.flattenError(parsed.error) }, { status: 422 });

  const r = parsed.data;
  const gps = r.gps && r.gps.lat !== null && r.gps.lon !== null
    ? { status: "active" as const, lat: r.gps.lat, lon: r.gps.lon, accuracyM: r.gps.accuracyM }
    : { status: "unavailable" as const, lat: null, lon: null, accuracyM: null };

  await saveSnapshot({
    zones: r.zones.map((z) => ({ ...z, name: ZONE_NAMES[z.id] })),
    bpm: r.signalQuality === "good" ? r.bpm : null,
    signalQuality: r.signalQuality,
    batteryPct: r.batteryPct,
    connection: "online",
    deviceState: "operating",
    gps,
  }, device.id);
  await db.update(schema.devices).set({ lastSeenAt: new Date() }).where(eq(schema.devices.id, device.id));

  return Response.json({ ok: true, device: device.serial }, { status: 201 });
}
