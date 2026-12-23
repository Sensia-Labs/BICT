"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import type { Zone, ZoneId } from "@/lib/types";
import { toneFill, zoneTone } from "@/lib/status";

/*
 * Turning body map drawn over the anatomical figure in /public/body/body-front.jpg (356 × 612).
 * The figure spins on a turntable (CSS 3D). The front face shows the front trunk (Z1),
 * the back face the back trunk (Z2). Zone tints recolour the figure underneath; callouts
 * appear when the body faces the viewer or faces away, and hide while it is side-on.
 * Drag to turn it by hand; pointing at a zone pauses it.
 */

type Spot = { x: number; y: number; w: number; h: number; r?: number };
type Side = "front" | "back";

const TRUNK: Spot = { x: 50, y: 28, w: 36, h: 22 };
const SPOTS: Record<Side, Partial<Record<ZoneId, Spot[]>>> = {
  front: {
    Z5: [{ x: 50, y: 8.5, w: 17, h: 13 }],
    Z1: [TRUNK],
    Z3: [{ x: 23, y: 37, w: 13, h: 33, r: 9 }, { x: 77, y: 37, w: 13, h: 33, r: -9 }],
    Z4: [{ x: 41, y: 72, w: 15, h: 50, r: 2 }, { x: 59, y: 72, w: 15, h: 50, r: -2 }],
  },
  back: {
    Z5: [{ x: 50, y: 8.5, w: 17, h: 13 }],
    Z2: [TRUNK],
    Z3: [{ x: 23, y: 37, w: 13, h: 33, r: 9 }, { x: 77, y: 37, w: 13, h: 33, r: -9 }],
    Z4: [{ x: 41, y: 72, w: 15, h: 50, r: 2 }, { x: 59, y: 72, w: 15, h: 50, r: -2 }],
  },
};

const CALLOUTS: Record<Side, { id: ZoneId; x: number; y: number; side: "left" | "right" }[]> = {
  front: [
    { id: "Z5", x: 55, y: 8, side: "right" }, { id: "Z1", x: 56, y: 26, side: "right" },
    { id: "Z3", x: 21, y: 44, side: "left" }, { id: "Z4", x: 60, y: 70, side: "right" },
  ],
  back: [
    { id: "Z5", x: 55, y: 8, side: "right" }, { id: "Z2", x: 44, y: 28, side: "left" },
    { id: "Z3", x: 79, y: 44, side: "right" }, { id: "Z4", x: 40, y: 70, side: "left" },
  ],
};

const SECONDS_PER_TURN = 18;

// Keeps tints inside the silhouette.
const TINT_MASK: React.CSSProperties = {
  maskImage: "url(/body/body-front.jpg)", WebkitMaskImage: "url(/body/body-front.jpg)",
  maskMode: "luminance", maskSize: "contain", WebkitMaskSize: "contain",
  maskRepeat: "no-repeat", WebkitMaskRepeat: "no-repeat", maskPosition: "center", WebkitMaskPosition: "center",
};

// Blend modes do not work inside a 3D-transformed element, so the black around the
// figure is removed with a luminance mask made from the image itself.
const LUMA_MASK: React.CSSProperties = {
  maskImage: "url(/body/body-front.jpg)", WebkitMaskImage: "url(/body/body-front.jpg)",
  maskMode: "luminance", maskSize: "contain", WebkitMaskSize: "contain",
  maskRepeat: "no-repeat", WebkitMaskRepeat: "no-repeat", maskPosition: "center", WebkitMaskPosition: "center",
  filter: "brightness(1.35) contrast(1.1)",
};

const spotStyle = (s: Spot): React.CSSProperties => ({
  left: `${s.x - s.w / 2}%`, top: `${s.y - s.h / 2}%`, width: `${s.w}%`, height: `${s.h}%`,
  transform: s.r ? `rotate(${s.r}deg)` : undefined,
});

function Face({ side, byId, active, onHover, linked, interactive }: {
  side: Side; byId: Partial<Record<ZoneId, Zone>>; active: ZoneId | null; onHover?: (id: ZoneId | null) => void; linked: boolean; interactive: boolean;
}) {
  const spots = SPOTS[side];
  return (
    <div className="absolute inset-0 [backface-visibility:hidden]" style={{ transform: side === "back" ? "rotateY(180deg)" : undefined }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/body/body-front.jpg" alt="" draggable={false}
        className={`absolute inset-0 h-full w-full select-none object-contain ${side === "back" ? "brightness-[.85] saturate-[.85]" : ""}`}
        style={LUMA_MASK} />

      {(Object.keys(spots) as ZoneId[]).map((id) => {
        const z = byId[id];
        if (!z) return null;
        const tone = zoneTone(z), c = toneFill[tone];
        const on = active === id, dim = active !== null && !on;
        return spots[id]!.map((s, i) => (
          <span key={`${id}${i}`} aria-hidden className="absolute inset-0" style={TINT_MASK}>
            {/* The luminance mask lets only part of each layer through, so three layers build up a clear colour. */}
            {[0, 1, 2].map((k) => (
              <span key={k} className="pointer-events-none absolute rounded-[50%] transition-opacity duration-300"
                style={{ ...spotStyle(s), background: `radial-gradient(closest-side, ${c} 0%, ${c} 50%, transparent 100%)`, filter: "blur(5px)", opacity: dim ? 0.05 : on ? 1 : 0.8 }} />
            ))}
            {(tone === "cold" || tone === "hot" || on) && (
              <span className={`pointer-events-none absolute rounded-[50%] ${on ? "" : "zone-pulse"}`}
                style={{ ...spotStyle(s), background: `radial-gradient(closest-side, ${c}, transparent)`, filter: "blur(9px)" }} />
            )}
          </span>
        ));
      })}

      {interactive && (Object.keys(spots) as ZoneId[]).flatMap((id) =>
        spots[id]!.map((s, i) => {
          const props = {
            className: "absolute rounded-[50%] outline-none focus-visible:ring-2 focus-visible:ring-white",
            style: spotStyle(s),
            onMouseEnter: () => onHover?.(id), onMouseLeave: () => onHover?.(null),
            onFocus: () => onHover?.(id), onBlur: () => onHover?.(null),
            "aria-label": `${id} ${byId[id]?.name ?? ""}`,
          };
          return linked
            ? <Link key={`h${id}${i}`} href={`/zones/${id}`} draggable={false} {...props} />
            : <span key={`h${id}${i}`} {...props} />;
        }),
      )}
    </div>
  );
}

export function BodyPhotoMap({ zones, active = null, onHover, linked = true, className = "h-[460px]", callouts = true, controls = true }: {
  zones: Zone[]; active?: ZoneId | null; onHover?: (id: ZoneId | null) => void; linked?: boolean; className?: string; callouts?: boolean; controls?: boolean;
}) {
  const byId = Object.fromEntries(zones.map((z) => [z.id, z])) as Partial<Record<ZoneId, Zone>>;
  const rotor = useRef<HTMLDivElement>(null);
  const angle = useRef(0);
  const drag = useRef<{ x: number; a: number } | null>(null);
  const [paused, setPaused] = useState(false);
  const [facing, setFacing] = useState<Side | "side">("front");
  const hold = paused || active !== null;

  // Turntable loop: advance the angle unless paused, dragged or pointing at a zone.
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0, last = performance.now(), lastFacing: Side | "side" = "front";
    const tick = (now: number) => {
      const dt = (now - last) / 1000; last = now;
      if (!hold && !drag.current && !reduce) angle.current = (angle.current + (360 / SECONDS_PER_TURN) * dt) % 360;
      if (rotor.current) rotor.current.style.transform = `rotateY(${angle.current}deg)`;
      const c = Math.cos((angle.current * Math.PI) / 180);
      const f: Side | "side" = c > 0.82 ? "front" : c < -0.82 ? "back" : "side";
      if (f !== lastFacing) { lastFacing = f; setFacing(f); }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [hold]);

  const show: Side | null = facing === "side" ? null : facing;

  return (
    <div className={`relative flex items-center justify-center ${className}`}>
      <div className="relative h-full touch-pan-y" style={{ aspectRatio: "356 / 612", perspective: "1400px" }}
        onPointerDown={(e) => { drag.current = { x: e.clientX, a: angle.current }; (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId); }}
        onPointerMove={(e) => { if (drag.current) angle.current = (drag.current.a + (e.clientX - drag.current.x) * 0.6 + 360) % 360; }}
        onPointerUp={() => { drag.current = null; }} onPointerCancel={() => { drag.current = null; }}>
        <div ref={rotor} className="absolute inset-0 [transform-style:preserve-3d]">
          <Face side="front" byId={byId} active={active} onHover={onHover} linked={linked} interactive={show === "front"} />
          <Face side="back" byId={byId} active={active} onHover={onHover} linked={linked} interactive={show === "back"} />
        </div>

        {/* Turntable */}
        <div aria-hidden className="pointer-events-none absolute -bottom-3 left-1/2 h-8 w-[85%] -translate-x-1/2 rounded-[50%] border border-[#7fd8ff]/40 shadow-[0_0_24px_rgba(127,216,255,.25)]" />
        <div aria-hidden className="pointer-events-none absolute -bottom-6 left-1/2 h-12 w-[110%] -translate-x-1/2 rounded-[50%] border border-dashed border-[#7fd8ff]/20" />

        {/* Callouts for the visible side */}
        {callouts && (["front", "back"] as Side[]).map((sideName) => CALLOUTS[sideName].map((c) => {
          const z = byId[c.id];
          if (!z) return null;
          const color = toneFill[zoneTone(z)];
          const left = c.side === "left";
          const visible = show === sideName;
          const dim = active !== null && active !== c.id;
          return (
            <div key={`${sideName}${c.id}`} className="pointer-events-none absolute inset-0 transition-opacity duration-300"
              style={{ opacity: visible ? (dim ? 0.3 : 1) : 0 }}>
              <span className="absolute h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full" style={{ left: `${c.x}%`, top: `${c.y}%`, background: color, boxShadow: `0 0 8px ${color}` }} />
              <span className="absolute h-px bg-[#7fd8ff]/50"
                style={left ? { left: "-28px", width: `calc(${c.x}% + 28px)`, top: `${c.y}%` } : { left: `${c.x}%`, right: "-28px", top: `${c.y}%` }} />
              <button type="button" tabIndex={visible ? 0 : -1}
                onMouseEnter={() => onHover?.(c.id)} onMouseLeave={() => onHover?.(null)}
                className={`absolute -translate-y-1/2 whitespace-nowrap border-l-2 px-2.5 py-1 text-left backdrop-blur-sm ${visible ? "pointer-events-auto" : ""} ${active === c.id ? "bg-white/15" : "bg-[#06122b]/70"}`}
                style={{ top: `${c.y}%`, borderColor: color, ...(left ? { right: "calc(100% + 28px)" } : { left: "calc(100% + 28px)" }) }}>
                <span className="block text-[10px] leading-tight text-[#9fdcff]/75">{z.id} {z.name}</span>
                <span className="block text-sm font-semibold leading-tight text-white tabular-nums">{z.skinTempC !== null ? `${z.skinTempC.toFixed(1)} °C` : "No reading"}</span>
              </button>
            </div>
          );
        }))}
      </div>

      {controls && (
        <div className="absolute bottom-0 right-0 flex items-center gap-2 text-xs text-[#9fdcff]/70">
          <span className="w-12 text-right">{facing === "front" ? "Front" : facing === "back" ? "Back" : "Turning"}</span>
          <button type="button" onClick={() => setPaused((p) => !p)} aria-label={paused ? "Turn the body" : "Stop turning"}
            className="flex h-7 w-7 items-center justify-center rounded-full border border-[#7fd8ff]/30 text-[#9fdcff] hover:bg-white/10">
            {paused ? <Play size={13} /> : <Pause size={13} />}
          </button>
        </div>
      )}
    </div>
  );
}
