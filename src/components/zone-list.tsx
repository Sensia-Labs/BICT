"use client";

import Link from "next/link";
import { Flame, Unplug } from "lucide-react";
import type { Zone, ZoneId } from "@/lib/types";
import { scalePos, toneFill, toneLabel, zoneTone } from "@/lib/status";

/** Zone rows beside the body map. Hovering a row highlights the zone on the figures. */
export function ZoneList({ zones, onHover }: { zones: Zone[]; onHover: (id: ZoneId | null) => void }) {
  return (
    <ul className="divide-y divide-white/10" onMouseLeave={() => onHover(null)}>
      {zones.map((z) => {
        const tone = zoneTone(z);
        return (
          <li key={z.id}>
            <Link href={`/zones/${z.id}`} onMouseEnter={() => onHover(z.id)} onFocus={() => onHover(z.id)} onBlur={() => onHover(null)}
              className="group flex items-center gap-4 rounded-xl px-3 py-3 transition-colors hover:bg-white/5">
              <span className="h-9 w-1.5 shrink-0 rounded-full" style={{ background: toneFill[tone] }} />
              <div className="min-w-0 flex-1">
                <p className="flex items-center gap-2 text-sm text-cream">
                  <span className="text-cream/50">{z.id}</span>{z.name}
                  {z.sensor === "disconnected"
                    ? <Unplug size={13} className="text-cream/50" aria-label="Sensor disconnected" />
                    : z.heating === "on" && <Flame size={13} className="text-warm" aria-label="Heating" />}
                </p>
                <div className="relative mt-2 h-1 rounded-full bg-white/10">
                  <div className="thermal absolute inset-0 rounded-full opacity-60" />
                  {z.skinTempC !== null && (
                    <span className="absolute -top-[3px] h-2.5 w-2.5 -translate-x-1/2 rounded-full border-2 border-night bg-cream" style={{ left: `${scalePos(z.skinTempC) * 100}%` }} />
                  )}
                </div>
              </div>
              <div className="w-20 shrink-0 text-right">
                <p className="font-display text-xl font-bold text-cream tnum">{z.skinTempC !== null ? `${z.skinTempC.toFixed(1)}°` : "--"}</p>
                <p className="text-[11px]" style={{ color: tone === "off" ? "rgba(250,242,218,.5)" : toneFill[tone] === "#12a26a" ? "#4ade9b" : toneFill[tone] }}>
                  {z.sensor === "disconnected" ? "Disconnected" : toneLabel[tone]}
                </p>
              </div>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
