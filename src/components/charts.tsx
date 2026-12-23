"use client";

import { useState } from "react";
import {
  Area, AreaChart, CartesianGrid, Line, LineChart, ReferenceArea, ResponsiveContainer, Tooltip, XAxis, YAxis,
  type TooltipContentProps,
} from "recharts";
import type { LivePayload } from "@/lib/types";
import { THRESHOLDS as T } from "@/lib/thresholds";

type Series = LivePayload["series"];
type ZoneKey = "Z1" | "Z2" | "Z3" | "Z4" | "Z5";

export const ZONE_META: Record<ZoneKey, { name: string; color: string }> = {
  Z1: { name: "Front trunk", color: "#1e56e0" },
  Z2: { name: "Back trunk", color: "#7c5cf0" },
  Z3: { name: "Upper limbs", color: "#12a26a" },
  Z4: { name: "Lower limbs", color: "#f29d35" },
  Z5: { name: "Other zone", color: "#e0457b" },
};

/** Tick format that suits the span of the data. */
function timeFormat(data: Series) {
  const span = data.length > 1 ? new Date(data[data.length - 1].t).getTime() - new Date(data[0].t).getTime() : 0;
  return (t: string) =>
    new Date(t).toLocaleTimeString([], span > 30 * 60_000 ? { hour: "2-digit", minute: "2-digit" } : { hour: "2-digit", minute: "2-digit", second: "2-digit" });
}

const axis = { stroke: "#8a96b0", fontSize: 11, tickLine: false, axisLine: false } as const;

function Tip({ active, payload, label, unit, names }: Partial<TooltipContentProps<number, string>> & { unit: string; names?: Record<string, string> }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="min-w-40 rounded-xl border border-line bg-white/95 px-3 py-2 text-xs shadow-[0_12px_30px_-12px_rgba(12,26,58,.35)] backdrop-blur">
      <p className="mb-1.5 font-medium text-ink-soft">{new Date(String(label)).toLocaleTimeString()}</p>
      {payload.filter((p) => p.value !== null && p.value !== undefined).map((p) => (
        <p key={String(p.dataKey)} className="flex items-center justify-between gap-4">
          <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full" style={{ background: p.color }} />{names?.[String(p.dataKey)] ?? p.name}</span>
          <span className="font-semibold text-ink tnum">{Number(p.value).toFixed(unit === "bpm" ? 0 : 1)} {unit}</span>
        </p>
      ))}
    </div>
  );
}

export function HeartChart({ data, height = 220 }: { data: Series; height?: number }) {
  const fmt = timeFormat(data);
  return (
    <ResponsiveContainer width="100%" height={height}>
      <AreaChart data={data} margin={{ top: 8, left: -18, right: 8, bottom: 0 }}>
        <defs>
          <linearGradient id="hr-fill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#e5484d" stopOpacity={0.28} />
            <stop offset="1" stopColor="#e5484d" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid stroke="#eef2f8" vertical={false} />
        <ReferenceArea y1={T.bpmLow} y2={T.bpmHigh} fill="#12a26a" fillOpacity={0.05} />
        <XAxis dataKey="t" tickFormatter={fmt} minTickGap={60} {...axis} />
        <YAxis domain={[80, 200]} ticks={[80, 100, 140, 180, 200]} {...axis} />
        <Tooltip content={<Tip unit="bpm" names={{ bpm: "Heart rate" }} />} cursor={{ stroke: "#c3cde0", strokeDasharray: "3 3" }} />
        <Area type="monotone" dataKey="bpm" stroke="#e5484d" strokeWidth={2} fill="url(#hr-fill)" isAnimationActive={false}
          connectNulls={false} activeDot={{ r: 4, strokeWidth: 2, stroke: "#fff" }} />
      </AreaChart>
    </ResponsiveContainer>
  );
}

export function TempChart({ data, zones = ["Z1", "Z2", "Z3", "Z4", "Z5"], height = 260, toggles = true }: { data: Series; zones?: ZoneKey[]; height?: number; toggles?: boolean }) {
  const [hidden, setHidden] = useState<Set<ZoneKey>>(new Set());
  const fmt = timeFormat(data);
  const shown = zones.filter((z) => !hidden.has(z));
  const single = zones.length === 1;

  return (
    <div>
      {toggles && !single && (
        <div className="mb-3 flex flex-wrap gap-2">
          {zones.map((z) => {
            const off = hidden.has(z);
            return (
              <button key={z} type="button" aria-pressed={!off}
                onClick={() => setHidden((h) => { const n = new Set(h); if (n.has(z)) n.delete(z); else n.add(z); return n; })}
                className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs transition-colors ${off ? "border-line text-ink-soft/60" : "border-line bg-white text-ink"}`}>
                <span className="h-2 w-2 rounded-full" style={{ background: off ? "#c3cde0" : ZONE_META[z].color }} />
                {z} {ZONE_META[z].name}
              </button>
            );
          })}
        </div>
      )}
      <ResponsiveContainer width="100%" height={height}>
        {single ? (
          <AreaChart data={data} margin={{ top: 8, left: -18, right: 8, bottom: 0 }}>
            <defs>
              <linearGradient id={`t-${zones[0]}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor={ZONE_META[zones[0]].color} stopOpacity={0.25} />
                <stop offset="1" stopColor={ZONE_META[zones[0]].color} stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid stroke="#eef2f8" vertical={false} />
            <ReferenceArea y1={T.skinTempLowC} y2={T.skinTempHighC} fill="#12a26a" fillOpacity={0.06} />
            <XAxis dataKey="t" tickFormatter={fmt} minTickGap={60} {...axis} />
            <YAxis domain={[34, 39]} ticks={[34, 35, 35.5, 36.5, 37.5, 39]} {...axis} />
            <Tooltip content={<Tip unit="°C" names={{ [zones[0]]: ZONE_META[zones[0]].name }} />} cursor={{ stroke: "#c3cde0", strokeDasharray: "3 3" }} />
            <Area type="monotone" dataKey={zones[0]} stroke={ZONE_META[zones[0]].color} strokeWidth={2.25} fill={`url(#t-${zones[0]})`} isAnimationActive={false} activeDot={{ r: 4, strokeWidth: 2, stroke: "#fff" }} />
          </AreaChart>
        ) : (
          <LineChart data={data} margin={{ top: 8, left: -18, right: 8, bottom: 0 }}>
            <CartesianGrid stroke="#eef2f8" vertical={false} />
            <ReferenceArea y1={T.skinTempLowC} y2={T.skinTempHighC} fill="#12a26a" fillOpacity={0.06} />
            <XAxis dataKey="t" tickFormatter={fmt} minTickGap={60} {...axis} />
            <YAxis domain={[34, 39]} ticks={[34, 35.5, 36.5, 37.5, 39]} {...axis} />
            <Tooltip content={<Tip unit="°C" names={Object.fromEntries(zones.map((z) => [z, `${z} ${ZONE_META[z].name}`]))} />} cursor={{ stroke: "#c3cde0", strokeDasharray: "3 3" }} />
            {shown.map((z) => (
              <Line key={z} type="monotone" dataKey={z} stroke={ZONE_META[z].color} strokeWidth={2} dot={false} isAnimationActive={false} activeDot={{ r: 4, strokeWidth: 2, stroke: "#fff" }} />
            ))}
          </LineChart>
        )}
      </ResponsiveContainer>
      <p className="mt-2 flex items-center gap-2 text-xs text-ink-soft">
        <span className="h-2.5 w-4 rounded-sm bg-teal/15" />Normal range ({T.skinTempLowC}–{T.skinTempHighC} °C, placeholder)
      </p>
    </div>
  );
}
