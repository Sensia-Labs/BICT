"use client";

import Link from "next/link";
import { useId } from "react";
import type { Zone, ZoneId } from "@/lib/types";
import { toneFill, zoneTone } from "@/lib/status";

/*
 * Anatomical body map, front and back views, in a 120 × 290 box per figure.
 * Left-side parts are drawn once and mirrored for the right side.
 */
const HEAD = "M60 6c9.5 0 15 7.4 15 17.2 0 6-2.2 11.4-5.6 14.8-2.2 2.2-3.9 3.4-3.9 6.2v3.6H53.5v-3.6c0-2.8-1.7-4-3.9-6.2C46.2 34.6 44 29.2 44 23.2 44 13.4 50.5 6 60 6Z";
const TORSO = "M53.5 47.6c-3.3 1.6-8.7 2.4-13.8 3.6-4.6 1.1-6.6 4.4-6.9 9.2l-.6 9.6c-.3 5.4.6 10.3 2.3 15 2.2 6.3 3.3 12.8 3.4 19.5l.2 11.6c.1 4.4-.7 8.7-2 13l-1.3 4.6c-1 3.6-.6 6.6 2.4 7.8h47.6c3-1.2 3.4-4.2 2.4-7.8l-1.3-4.6c-1.3-4.3-2.1-8.6-2-13l.2-11.6c.1-6.7 1.2-13.2 3.4-19.5 1.7-4.7 2.6-9.6 2.3-15l-.6-9.6c-.3-4.8-2.3-8.1-6.9-9.2-5.1-1.2-10.5-2-13.8-3.6Z";
const ARM = "M39.4 51.4c-5.4 1-8.6 4.6-9.4 10.4l-2 15.4c-.8 6-2.1 11.8-3.6 17.6l-2.4 9.6c-1.2 4.8-1.9 9.7-2.1 14.6l-.5 10.6c-.2 3.3-.8 6.5-1.6 9.6l-1.3 5c-.7 2.7.1 4.6 2.2 4.9 2 .3 3.4-.9 4-3.6l2.3-9.4c.9-3.6 2.2-7 3.9-10.3l4.8-9.6c2.3-4.6 3.9-9.5 4.8-14.6l2.6-15.4";
const LEG = "M38.6 135c-1.6 5.6-2.4 11.4-2.2 17.4l.8 22c.2 6 1 11.9 2.4 17.7l1.6 6.6c1.2 5.1 1.4 10.3.6 15.5l-1.4 9.6c-.8 5.6-.7 11.2.4 16.7l1.4 7.2c.6 3-1 5.2-4 6.2l-2.4.8c-1.6.6-1.6 2.6.6 2.8h10.8c2.4 0 3.6-1.6 3.4-4l-.8-9.8c-.4-5.4-.2-10.8.6-16.2l1.6-10.2c.8-5.4 1-10.8.4-16.2l-.6-6c-.5-5.3-.3-10.7.6-15.9l1.6-9c.8-4.8 1.6-9.7 2-14.6L57 135Z";

type View = "front" | "back";
type Part = { zone: ZoneId; d: string; mirror?: boolean };

const parts = (view: View): Part[] => [
  { zone: "Z5", d: HEAD },
  { zone: view === "front" ? "Z1" : "Z2", d: TORSO },
  { zone: "Z3", d: ARM }, { zone: "Z3", d: ARM, mirror: true },
  { zone: "Z4", d: LEG }, { zone: "Z4", d: LEG, mirror: true },
];

// Where each zone's label sits on the figure.
const labelAt = (view: View): Partial<Record<ZoneId, [number, number]>> => ({
  Z5: [60, 26], [view === "front" ? "Z1" : "Z2"]: [60, 92], Z3: [23, 112], Z4: [47, 200],
});

function Figure({ zones, view, dark, active, linked, uid }: { zones: Zone[]; view: View; dark: boolean; active?: ZoneId | null; linked: boolean; uid: string }) {
  const byId = Object.fromEntries(zones.map((z) => [z.id, z])) as Record<ZoneId, Zone>;
  const labels = labelAt(view);
  const outline = dark ? "rgba(250,242,218,.22)" : "rgba(12,26,58,.14)";

  return (
    <g>
      {/* Heat glow underneath */}
      {dark && (
        <g filter={`url(#${uid}-blur)`} opacity={0.75}>
          {parts(view).map((p, i) => {
            const z = byId[p.zone];
            return z && <path key={i} d={p.d} fill={toneFill[zoneTone(z)]} transform={p.mirror ? "translate(120 0) scale(-1 1)" : undefined} />;
          })}
        </g>
      )}
      {parts(view).map((p, i) => {
        const z = byId[p.zone];
        if (!z) return null;
        const tone = zoneTone(z);
        const dim = active && active !== p.zone;
        const shape = (
          <path d={p.d} transform={p.mirror ? "translate(120 0) scale(-1 1)" : undefined}
            fill={`url(#${uid}-${tone})`} stroke={outline} strokeWidth={1}
            opacity={dim ? 0.28 : 1} className="transition-opacity duration-200">
            <title>{`${z.id} ${z.name}: ${z.skinTempC !== null ? z.skinTempC.toFixed(1) + " °C" : "no reading"}`}</title>
          </path>
        );
        return linked
          ? <Link key={i} href={`/zones/${z.id}`} className="cursor-pointer">{shape}</Link>
          : <g key={i}>{shape}</g>;
      })}
      {(Object.entries(labels) as [ZoneId, [number, number]][]).map(([id, [x, y]]) => (
        <text key={id} x={x} y={y} textAnchor="middle" fontSize="8.5" fontWeight="700"
          fill={dark ? "#faf2da" : "#ffffff"} opacity={active && active !== id ? 0.3 : 0.95} className="pointer-events-none">{id}</text>
      ))}
    </g>
  );
}

export function BodyMap({
  zones, linked = true, className = "mx-auto h-72 w-auto", views = ["front", "back"], dark = false, active = null, captions = true,
}: {
  zones: Zone[]; linked?: boolean; className?: string; views?: View[]; dark?: boolean; active?: ZoneId | null; captions?: boolean;
}) {
  const uid = useId().replace(/:/g, "");
  const w = views.length * 120 + (views.length - 1) * 24;
  const h = captions && views.length > 1 ? 304 : 290;
  const grads: Record<string, [string, string]> = {
    ok: ["#34c38a", "#12a26a"], cold: ["#6cc6f0", "#2fa8e0"], hot: ["#f27a6f", "#e5484d"], off: ["#cfd2dc", "#a9adbb"],
  };
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className={className} role="img" aria-label="Body map of the garment zones, front and back">
      <defs>
        <filter id={`${uid}-blur`} x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="7" /></filter>
        {Object.entries(grads).map(([k, [a, b]]) => (
          <linearGradient key={k} id={`${uid}-${k}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={a} /><stop offset="1" stopColor={b} /></linearGradient>
        ))}
      </defs>
      {views.map((v, i) => (
        <g key={v} transform={`translate(${i * 144} 0)`}>
          <Figure zones={zones} view={v} dark={dark} active={active} linked={linked} uid={uid} />
          {captions && views.length > 1 && (
            <text x={60} y={302} textAnchor="middle" fontSize="9" fontWeight="600" letterSpacing=".5"
              fill={dark ? "rgba(250,242,218,.55)" : "#52607d"}>{v === "front" ? "Front" : "Back"}</text>
          )}
        </g>
      ))}
    </svg>
  );
}
