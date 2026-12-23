"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import type { TrackPoint } from "@/lib/queries";

// Leaflet touches `window`, so it only loads in the browser.
const LeafletMap = dynamic(() => import("./leaflet-map"), {
  ssr: false,
  loading: () => <div className="h-full w-full animate-pulse bg-paper" />,
});

/** Polls the track endpoint. */
export function useTrack(minutes: number, everyMs = 4000) {
  const [track, setTrack] = useState<TrackPoint[] | null>(null);
  useEffect(() => {
    let alive = true;
    const load = () =>
      fetch(`/api/track?minutes=${minutes}`, { cache: "no-store" })
        .then((r) => (r.ok ? r.json() : []))
        .then((d) => { if (alive) setTrack(d); })
        .catch(() => {});
    load();
    const id = setInterval(load, everyMs);
    return () => { alive = false; clearInterval(id); };
  }, [minutes, everyMs]);
  return track;
}

export function LiveMap({ track, accuracyM, interactive = true, follow = true, zoom }: {
  track: TrackPoint[] | null; accuracyM?: number | null; interactive?: boolean; follow?: boolean; zoom?: number;
}) {
  if (!track) return <div className="h-full w-full animate-pulse bg-paper" />;
  return <LeafletMap track={track} accuracyM={accuracyM} interactive={interactive} follow={follow} zoom={zoom} />;
}
