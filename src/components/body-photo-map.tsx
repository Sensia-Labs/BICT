"use client";

import Link from "next/link";
import type { Zone, ZoneId } from "@/lib/types";
import { toneFill, zoneTone } from "@/lib/status";

/*
 * Body map drawn over the anatomical figure in /public/body/body-front.jpg (356 × 612).
 * Each zone is one or more soft ellipses that recolour the figure underneath
 * (mix-blend "color"), plus a callout to the side. Positions are percentages of
 * the image, so the overlay scales with it.
 */

type Spot = { x: number; y: number; w: number; h: number; r?: number };

const SPOTS: Record<ZoneId, Spot[]> = {
  Z5: [{ x: 50, y: 8.5, w: 17, h: 13 }],
  Z1: [{ x: 50, y: 28, w: 36, h: 22 }],
  // The back is not visible from the front: Z2 is shown as an outline around the trunk.
  Z2: [],
  Z3: [{ x: 23, y: 37, w: 13, h: 33, r: 9 }, { x: 77, y: 37, w: 13, h: 33, r: -9 }],
  Z4: [{ x: 41, y: 72, w: 15, h: 50, r: 2 }, { x: 59, y: 72, w: 15, h: 50, r: -2 }],
};

// Where each callout's leader line starts, and which side its label goes.
const CALLOUT: Record<ZoneId, { x: number; y: number; side: "left" | "right"; note?: string }> = {
  Z5: { x: 55, y: 8, side: "right" },
  Z1: { x: 56, y: 26, side: "right" },
  Z2: { x: 42, y: 33, side: "left", note: "back" },
  Z3: { x: 21, y: 44, side: "left" },
  Z4: { x: 60, y: 70, side: "right" },
};

export function BodyPhotoMap({ zones, active = null, onHover, linked = true, className = "h-[460px]", callouts = true }: {
  zones: Zone[]; active?: ZoneId | null; onHover?: (id: ZoneId | null) => void; linked?: boolean; className?: string; callouts?: boolean;
}) {
  const byId = Object.fromEntries(zones.map((z) => [z.id, z])) as Partial<Record<ZoneId, Zone>>;

  return (
    <div className={`relative flex items-center justify-center ${className}`}>
      <div className="relative h-full" style={{ aspectRatio: "356 / 612" }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/body/body-front.jpg" alt="Front view of the human body showing the garment zones" draggable={false}
          className="absolute inset-0 h-full w-full select-none object-contain mix-blend-screen" />

        {/* Zone tints */}
        {(Object.keys(SPOTS) as ZoneId[]).map((id) => {
          const z = byId[id];
          if (!z) return null;
          const c = toneFill[zoneTone(z)];
          const on = active === id, dim = active !== null && !on;
          return SPOTS[id].map((s, i) => (
            <span key={`${id}${i}`} aria-hidden
              className="pointer-events-none absolute rounded-[50%] transition-opacity duration-300"
              style={{
                left: `${s.x - s.w / 2}%`, top: `${s.y - s.h / 2}%`, width: `${s.w}%`, height: `${s.h}%`,
                transform: s.r ? `rotate(${s.r}deg)` : undefined,
                background: `radial-gradient(closest-side, ${c} 0%, ${c}cc 55%, transparent 100%)`,
                mixBlendMode: "color", filter: "blur(6px)", opacity: dim ? 0.15 : on ? 1 : 0.85,
              }} />
          ));
        })}
        {/* Pulsing glow on zones that are out of range, so problems stand out */}
        {(Object.keys(SPOTS) as ZoneId[]).map((id) => {
          const z = byId[id];
          if (!z || zoneTone(z) === "ok" || zoneTone(z) === "off") return null;
          const c = toneFill[zoneTone(z)];
          return SPOTS[id].map((s, i) => (
            <span key={`p${id}${i}`} aria-hidden className="zone-pulse pointer-events-none absolute rounded-[50%]"
              style={{
                left: `${s.x - s.w / 2}%`, top: `${s.y - s.h / 2}%`, width: `${s.w}%`, height: `${s.h}%`,
                transform: s.r ? `rotate(${s.r}deg)` : undefined,
                background: `radial-gradient(closest-side, ${c}aa, transparent)`, mixBlendMode: "screen", filter: "blur(8px)",
              }} />
          ));
        })}
        {/* Glow on the active zone */}
        {active && SPOTS[active].map((s, i) => (
          <span key={`g${i}`} aria-hidden className="pointer-events-none absolute rounded-[50%]"
            style={{
              left: `${s.x - s.w / 2}%`, top: `${s.y - s.h / 2}%`, width: `${s.w}%`, height: `${s.h}%`,
              transform: s.r ? `rotate(${s.r}deg)` : undefined,
              background: `radial-gradient(closest-side, ${toneFill[zoneTone(byId[active]!)]}66, transparent)`,
              mixBlendMode: "screen", filter: "blur(10px)",
            }} />
        ))}
        {/* Back trunk outline */}
        {byId.Z2 && (
          <span aria-hidden className="pointer-events-none absolute rounded-[45%] border-2 border-dashed transition-opacity duration-300"
            style={{ left: "31%", top: "16%", width: "38%", height: "26%", borderColor: toneFill[zoneTone(byId.Z2)], opacity: active === "Z2" ? 1 : active ? 0.15 : 0.55 }} />
        )}

        {/* Hit areas: hover highlights, click opens the zone */}
        {(Object.keys(SPOTS) as ZoneId[]).flatMap((id) =>
          SPOTS[id].map((s, i) => {
            const props = {
              className: "absolute rounded-[50%] outline-none focus-visible:ring-2 focus-visible:ring-white",
              style: { left: `${s.x - s.w / 2}%`, top: `${s.y - s.h / 2}%`, width: `${s.w}%`, height: `${s.h}%` },
              onMouseEnter: () => onHover?.(id), onMouseLeave: () => onHover?.(null),
              onFocus: () => onHover?.(id), onBlur: () => onHover?.(null),
              "aria-label": `${id} ${byId[id]?.name ?? ""}`,
            };
            return linked ? <Link key={`h${id}${i}`} href={`/zones/${id}`} {...props} /> : <span key={`h${id}${i}`} {...props} />;
          }),
        )}

        {/* Callouts */}
        {callouts && (Object.keys(CALLOUT) as ZoneId[]).map((id) => {
          const z = byId[id];
          if (!z) return null;
          const c = CALLOUT[id];
          const color = toneFill[zoneTone(z)];
          const left = c.side === "left";
          const dim = active !== null && active !== id;
          return (
            <div key={id} className="pointer-events-none absolute inset-0 transition-opacity duration-300" style={{ opacity: dim ? 0.3 : 1 }}>
              <span className="absolute h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full" style={{ left: `${c.x}%`, top: `${c.y}%`, background: color, boxShadow: `0 0 8px ${color}` }} />
              <span className="absolute h-px bg-[#7fd8ff]/50"
                style={left ? { left: "-28px", width: `calc(${c.x}% + 28px)`, top: `${c.y}%` } : { left: `${c.x}%`, right: "-28px", top: `${c.y}%` }} />
              <button type="button" onMouseEnter={() => onHover?.(id)} onMouseLeave={() => onHover?.(null)}
                className={`pointer-events-auto absolute -translate-y-1/2 whitespace-nowrap border-l-2 px-2.5 py-1 text-left backdrop-blur-sm ${active === id ? "bg-white/15" : "bg-[#06122b]/70"}`}
                style={{ top: `${c.y}%`, borderColor: color, ...(left ? { right: "calc(100% + 28px)" } : { left: "calc(100% + 28px)" }) }}>
                <span className="block text-[10px] leading-tight text-[#9fdcff]/75">{z.id} {z.name}{c.note ? ` (${c.note})` : ""}</span>
                <span className="block text-sm font-semibold leading-tight text-white tabular-nums">{z.skinTempC !== null ? `${z.skinTempC.toFixed(1)} °C` : "No reading"}</span>
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
