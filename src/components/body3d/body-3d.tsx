"use client";

import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import type { Zone, ZoneId } from "@/lib/types";

// WebGL only runs in the browser.
const BodyScene = dynamic(() => import("./body-scene"), {
  ssr: false,
  loading: () => <div className="flex h-full items-center justify-center text-sm text-cream/50">Loading 3D view…</div>,
});

/** Rotating 3D body. Drag to turn it; click a zone to open it. */
export function Body3D({ zones, active, onHover, linked = true, autoRotate = true, callouts = true }: {
  zones: Zone[]; active: ZoneId | null; onHover: (id: ZoneId | null) => void; linked?: boolean; autoRotate?: boolean; callouts?: boolean;
}) {
  const router = useRouter();
  return (
    <BodyScene zones={zones} active={active} onHover={onHover} autoRotate={autoRotate} callouts={callouts}
      onSelect={linked ? (id) => router.push(`/zones/${id}`) : undefined} />
  );
}
