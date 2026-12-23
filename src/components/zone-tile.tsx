import Link from "next/link";
import { Flame, Unplug } from "lucide-react";
import type { Zone } from "@/lib/types";
import { scalePos, toneLabel, toneText, zoneTone } from "@/lib/status";

/** One zone: temperature, its place on the thermal scale, heating state. */
export function ZoneTile({ z }: { z: Zone }) {
  const tone = zoneTone(z);
  return (
    <Link href={`/zones/${z.id}`} className="group block rounded-xl border border-line p-4 transition-colors hover:border-brand">
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="text-xs font-medium text-ink-soft">{z.id}</p>
          <p className="font-medium">{z.name}</p>
        </div>
        {z.sensor === "disconnected"
          ? <Unplug size={16} className="text-ink-soft" aria-label="Sensor disconnected" />
          : z.heating === "on" && <span className="inline-flex items-center gap-1 rounded-md bg-warm/15 px-1.5 py-0.5 text-xs font-medium text-[#a5600c]"><Flame size={12} />Heating</span>}
      </div>
      <p className={`mt-3 font-display text-3xl font-semibold tnum ${toneText[tone]}`}>
        {z.skinTempC !== null ? z.skinTempC.toFixed(1) : "--"}<span className="ml-0.5 text-base font-normal text-ink-soft">°C</span>
      </p>
      <div className="relative mt-3 h-1.5 rounded-full thermal opacity-90">
        {z.skinTempC !== null && (
          <span className="absolute -top-1 h-3.5 w-1 -translate-x-1/2 rounded-full bg-ink ring-2 ring-white" style={{ left: `${scalePos(z.skinTempC) * 100}%` }} />
        )}
      </div>
      <p className="mt-2 text-xs text-ink-soft">{z.sensor === "disconnected" ? "Sensor disconnected" : toneLabel[tone]}</p>
    </Link>
  );
}
