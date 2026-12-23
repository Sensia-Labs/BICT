"use client";

import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { useEffect, useRef } from "react";
import { CircleMarker, MapContainer, Marker, Polyline, TileLayer, useMap } from "react-leaflet";
import type { TrackPoint } from "@/lib/queries";

const pin = L.divIcon({
  className: "",
  html: `<span class="bict-pin"><span class="bict-pin-pulse"></span><span class="bict-pin-dot"></span></span>`,
  iconSize: [28, 28],
  iconAnchor: [14, 14],
});

/** Fits the whole track once, then keeps the latest position in view. */
function Camera({ points, follow }: { points: [number, number][]; follow: boolean }) {
  const map = useMap();
  const fitted = useRef(false);
  const last = points[points.length - 1];
  useEffect(() => {
    if (!fitted.current && points.length > 1) {
      map.fitBounds(L.latLngBounds(points), { padding: [36, 36], maxZoom: 17 });
      fitted.current = true;
    } else if (follow && last && !map.getBounds().pad(-0.15).contains(last)) {
      map.panTo(last, { animate: true });
    }
  }, [points, last, follow, map]);
  return null;
}

/** Live map with the walked track. Tiles and data © OpenStreetMap contributors. */
export default function LeafletMap({ track, accuracyM, follow = true, interactive = true, zoom = 16 }: {
  track: TrackPoint[]; accuracyM?: number | null; follow?: boolean; interactive?: boolean; zoom?: number;
}) {
  const pts = track.map((p) => [p.lat, p.lon] as [number, number]);
  const last = pts[pts.length - 1];
  if (!last) return <div className="flex h-full items-center justify-center bg-paper text-sm text-ink-soft">No position yet.</div>;

  return (
    <MapContainer center={last} zoom={zoom} scrollWheelZoom={interactive} dragging={interactive} zoomControl={interactive}
      doubleClickZoom={interactive} touchZoom={interactive} className="h-full w-full" style={{ background: "#eef2f8" }}>
      <TileLayer
        url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        maxZoom={19}
      />
      <Polyline positions={pts} pathOptions={{ color: "#ffffff", weight: 8, opacity: 0.9, lineCap: "round", lineJoin: "round" }} />
      <Polyline positions={pts} pathOptions={{ color: "#1e56e0", weight: 4, opacity: 0.9, lineCap: "round", lineJoin: "round" }} />
      {pts.length > 1 && <CircleMarker center={pts[0]} radius={5} pathOptions={{ color: "#fff", weight: 2, fillColor: "#52607d", fillOpacity: 1 }} />}
      {accuracyM ? <CircleMarker center={last} radius={Math.max(14, accuracyM)} pathOptions={{ color: "#1e56e0", weight: 1, opacity: 0.4, fillOpacity: 0.08 }} /> : null}
      <Marker position={last} icon={pin} />
      <Camera points={pts} follow={follow} />
    </MapContainer>
  );
}
