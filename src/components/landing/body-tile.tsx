"use client";

import { useState } from "react";
import { Body3D } from "@/components/body3d/body-3d";
import type { Zone, ZoneId } from "@/lib/types";

/** The turning 3D body for the landing page: point at a zone to light it, no labels or links. */
export function BodyTile({ zones }: { zones: Zone[] }) {
  const [active, setActive] = useState<ZoneId | null>(null);
  return <Body3D zones={zones} active={active} onHover={setActive} linked={false} callouts={false} />;
}
