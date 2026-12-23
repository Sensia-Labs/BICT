"use client";

import Link from "next/link";
import { Flame, Unplug } from "lucide-react";
import type { Zone, ZoneId } from "@/lib/types";
import { scalePos, toneFill, toneLabel, zoneTone } from "@/lib/status";

/** Five compact zone cards under the body. Hovering one highlights the zone on the body. */
export function ZoneList({ zones, onHover, active = null }: { zones: Zone[]; onHover: (id: ZoneId | null) => void; active?: ZoneId | null }) {
  return (
    <ul className="grid gap-2 sm:grid-cols-3 xl:grid-cols-5" onMouseLeave={() => onHover(null)}>
      {zones.map((z) => {
        const tone = zoneTone(z);
        const c = tone === "ok" ? "#4ade9b" : tone === "off" ? "rgba(250,242,218,.5)" : toneFill[tone];
        return (
          <li key={z.id}>
            <Link href={`/zones/${z.id}`} onMouseEnter={() => onHover(z.id)} onFocus={() => onHover(z.id)} onBlur={() => onHover(null)}
              className={`block rounded-xl border px-3 py-3 transition-colors ${active === z.id ? "border-white/40 bg-white/10" : "border-white/10 bg-white/[.04] hover:bg-white/[.08]"}`}>
              <p className="flex items-center gap-1.5 text-xs text-cream/60">
                {z.id} · {z.name}
                {z.sensor === "disconnected"
                  ? <Unplug size={12} aria-label="Sensor disconnected" />
                  : z.heating === "on" && <Flame size={12} className="text-warm" aria-label="Heating" />}
              </p>
              <p className="mt-1 font-display text-2xl font-bold text-cream tnum">{z.skinTempC !== null ? `${z.skinTempC.toFixed(1)}°` : "--"}</p>
              <div className="relative mt-2 h-1 rounded-full bg-white/10">
                <div className="thermal absolute inset-0 rounded-full opacity-60" />
                {z.skinTempC !== null && (
                  <span className="absolute -top-[3px] h-2.5 w-2.5 -translate-x-1/2 rounded-full border-2 border-night bg-cream" style={{ left: `${scalePos(z.skinTempC) * 100}%` }} />
                )}
              </div>
              <p className="mt-1.5 text-[11px]" style={{ color: c }}>{z.sensor === "disconnected" ? "Disconnected" : toneLabel[tone]}</p>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
