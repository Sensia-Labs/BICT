"use client";

import { CartesianGrid, Legend, Line, LineChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { LivePayload } from "@/lib/types";
import { THRESHOLDS as T } from "@/lib/thresholds";

type Series = LivePayload["series"];
const fmt = (t: string) => new Date(t).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" });
const ZONE_COLORS = { Z1: "#0d9488", Z2: "#2563eb", Z3: "#9333ea", Z4: "#ea580c", Z5: "#64748b" } as const;

export function HeartChart({ data, height = 220 }: { data: Series; height?: number }) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <LineChart data={data} margin={{ left: -20, right: 8 }}>
        <CartesianGrid stroke="#f1f5f9" />
        <XAxis dataKey="t" tickFormatter={fmt} minTickGap={40} fontSize={11} stroke="#94a3b8" />
        <YAxis domain={[80, 200]} fontSize={11} stroke="#94a3b8" />
        <Tooltip labelFormatter={(l) => fmt(String(l))} formatter={(v) => [`${v} bpm`, "Heart rate"]} />
        <ReferenceLine y={T.bpmHigh} stroke="#fca5a5" strokeDasharray="4 4" />
        <ReferenceLine y={T.bpmLow} stroke="#fca5a5" strokeDasharray="4 4" />
        <Line type="monotone" dataKey="bpm" stroke="#e11d48" strokeWidth={2} dot={false} isAnimationActive={false} connectNulls={false} />
      </LineChart>
    </ResponsiveContainer>
  );
}

export function TempChart({ data, zones = ["Z1", "Z2", "Z3", "Z4", "Z5"], height = 260 }: { data: Series; zones?: (keyof typeof ZONE_COLORS)[]; height?: number }) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <LineChart data={data} margin={{ left: -20, right: 8 }}>
        <CartesianGrid stroke="#f1f5f9" />
        <XAxis dataKey="t" tickFormatter={fmt} minTickGap={40} fontSize={11} stroke="#94a3b8" />
        <YAxis domain={[34, 39]} fontSize={11} stroke="#94a3b8" />
        <Tooltip labelFormatter={(l) => fmt(String(l))} formatter={(v) => `${v} °C`} />
        <ReferenceLine y={T.skinTempHighC} stroke="#fca5a5" strokeDasharray="4 4" />
        <ReferenceLine y={T.skinTempLowC} stroke="#93c5fd" strokeDasharray="4 4" />
        {zones.length > 1 && <Legend iconType="plainline" />}
        {zones.map((z) => (
          <Line key={z} type="monotone" dataKey={z} stroke={ZONE_COLORS[z]} strokeWidth={2} dot={false} isAnimationActive={false} />
        ))}
      </LineChart>
    </ResponsiveContainer>
  );
}
