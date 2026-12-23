import { boolean, index, integer, jsonb, pgTable, serial, text, timestamp } from "drizzle-orm/pg-core";
import type { Gps, Zone } from "@/lib/types";

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  email: text("email").notNull().unique(),
  name: text("name").notNull(),
  passwordHash: text("password_hash").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }),
  passwordChangedAt: timestamp("password_changed_at", { withTimezone: true }),
});

/** One row per garment snapshot (every 2 s from the simulator, later from Huawei IoTDA). */
export const readings = pgTable(
  "readings",
  {
    id: serial("id").primaryKey(),
    t: timestamp("t", { withTimezone: true }).notNull().defaultNow(),
    zones: jsonb("zones").$type<Zone[]>().notNull(),
    bpm: integer("bpm"),
    signalQuality: text("signal_quality").notNull(),
    batteryPct: integer("battery_pct").notNull(),
    connection: text("connection").notNull(),
    deviceState: text("device_state").notNull(),
    gps: jsonb("gps").$type<Gps>().notNull(),
  },
  (r) => [index("readings_t_idx").on(r.t)],
);

export const alerts = pgTable(
  "alerts",
  {
    id: serial("id").primaryKey(),
    key: text("key").notNull(),
    category: text("category").notNull(),
    priority: text("priority").notNull(),
    origin: text("origin").notNull(),
    message: text("message").notNull(),
    zone: text("zone"),
    raisedAt: timestamp("raised_at", { withTimezone: true }).notNull().defaultNow(),
    resolvedAt: timestamp("resolved_at", { withTimezone: true }),
    acknowledgedAt: timestamp("acknowledged_at", { withTimezone: true }),
    acknowledgedBy: text("acknowledged_by"),
  },
  (a) => [index("alerts_raised_idx").on(a.raisedAt)],
);

export const settings = pgTable("settings", {
  id: integer("id").primaryKey().default(1),
  gpsEnabled: boolean("gps_enabled").notNull().default(true),
});
