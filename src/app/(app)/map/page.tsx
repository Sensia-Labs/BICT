"use client";

import { useState } from "react";
import { Crosshair, Footprints, MapPin, Timer } from "lucide-react";
import { LiveMap, useTrack } from "@/components/map/live-map";
import { useLive } from "@/components/use-live";
import { LiveIndicator, PageHeader } from "@/components/ui";
import type { TrackPoint } from "@/lib/queries";

const RANGES = [{ m: 15, l: "15 min" }, { m: 60, l: "1 h" }, { m: 360, l: "6 h" }];

/** Distance along the track in metres (haversine). */
function distance(track: TrackPoint[]) {
  let d = 0;
  for (let i = 1; i < track.length; i++) {
    const a = track[i - 1], b = track[i], r = Math.PI / 180;
    const dLat = (b.lat - a.lat) * r, dLon = (b.lon - a.lon) * r;
    const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(dLon / 2) ** 2;
    d += 2 * 6_371_000 * Math.asin(Math.sqrt(h));
  }
  return d;
}

export default function MapPage() {
  const [minutes, setMinutes] = useState(15);
  const { data, error } = useLive();
  const track = useTrack(minutes);
  const s = data?.snapshot;
  const dist = track ? distance(track) : 0;

  return (
    <>
      <PageHeader title="Map" description="Where the garment is now, and the path it has taken.">
        <div className="flex items-center gap-2">
          <div role="group" aria-label="Track length" className="flex rounded-lg border border-line bg-paper p-1">
            {RANGES.map((r) => (
              <button key={r.m} aria-pressed={minutes === r.m} onClick={() => setMinutes(r.m)}
                className={`rounded-md px-3 py-1.5 text-sm ${minutes === r.m ? "bg-white font-medium text-ink shadow-sm" : "text-ink-soft hover:text-ink"}`}>
                {r.l}
              </button>
            ))}
          </div>
          {s && <LiveIndicator ok={!error} at={s.t} />}
        </div>
      </PageHeader>

      {s?.gps.status === "disabled" ? (
        <div className="rounded-2xl border border-dashed border-line p-12 text-center">
          <MapPin className="mx-auto text-ink-soft" />
          <p className="mt-3 font-medium">GPS is turned off</p>
          <p className="text-sm text-ink-soft">Turn on GPS tracking in Settings to see the garment on the map.</p>
        </div>
      ) : (
        <div className="grid gap-6 xl:grid-cols-[1fr_300px]">
          <div className="relative z-0 h-[600px] overflow-hidden rounded-2xl border border-line">
            <LiveMap key={minutes} track={track} accuracyM={s?.gps.accuracyM} />
          </div>
          <div className="grid content-start gap-4">
            <Stat icon={<MapPin size={18} />} k="Current position" v={s?.gps.lat != null ? `${s.gps.lat.toFixed(5)}, ${s.gps.lon!.toFixed(5)}` : "--"} />
            <Stat icon={<Crosshair size={18} />} k="Accuracy" v={s?.gps.accuracyM != null ? `±${s.gps.accuracyM} m` : "--"} />
            <Stat icon={<Footprints size={18} />} k={`Distance in the last ${RANGES.find((r) => r.m === minutes)!.l}`}
              v={dist >= 1000 ? `${(dist / 1000).toFixed(2)} km` : `${Math.round(dist)} m`} />
            <Stat icon={<Timer size={18} />} k="Last fix" v={s ? new Date(s.t).toLocaleTimeString() : "--"} />
            <p className="px-1 text-xs text-ink-soft">The grey dot marks where the track starts. The shaded circle shows the GPS accuracy.</p>
          </div>
        </div>
      )}
    </>
  );
}

function Stat({ icon, k, v }: { icon: React.ReactNode; k: string; v: string }) {
  return (
    <div className="flex items-center gap-4 rounded-2xl border border-line bg-white p-4">
      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand/10 text-brand">{icon}</span>
      <div>
        <p className="text-xs text-ink-soft">{k}</p>
        <p className="font-display text-lg font-semibold tnum">{v}</p>
      </div>
    </div>
  );
}
