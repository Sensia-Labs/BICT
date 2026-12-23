import Link from "next/link";
import type { Zone, ZoneId } from "@/lib/types";
import { toneFill, zoneTone } from "@/lib/status";

// Simple front-view silhouette; each zone is a clickable region.
const shapes: Record<ZoneId, { d: string; label: [number, number] }> = {
  Z1: { d: "M70 60 h60 v70 h-60 z", label: [100, 98] },
  Z2: { d: "M70 130 h60 v35 h-60 z", label: [100, 152] },
  Z3: { d: "M40 62 h28 v90 h-28 z M132 62 h28 v90 h-28 z", label: [54, 110] },
  Z4: { d: "M72 168 h26 v110 h-26 z M102 168 h26 v110 h-26 z", label: [100, 225] },
  Z5: { d: "M85 15 a15 15 0 1 0 30 0 a15 15 0 1 0 -30 0 M92 32 h16 v26 h-16 z", label: [100, 20] },
};

export function BodyMap({ zones }: { zones: Zone[] }) {
  return (
    <svg viewBox="0 0 200 290" className="mx-auto h-72 w-auto">
      {zones.map((z) => {
        const s = shapes[z.id];
        return (
          <Link key={z.id} href={`/zones/${z.id}`}>
            <path d={s.d} fill={toneFill[zoneTone(z)]} fillOpacity={0.85} stroke="white" strokeWidth={2} rx={8} className="cursor-pointer hover:opacity-80">
              <title>{`${z.id} ${z.name}: ${z.skinTempC ?? "--"} °C`}</title>
            </path>
            <text x={s.label[0]} y={s.label[1]} textAnchor="middle" className="pointer-events-none fill-white text-[10px] font-semibold">{z.id}</text>
          </Link>
        );
      })}
    </svg>
  );
}
