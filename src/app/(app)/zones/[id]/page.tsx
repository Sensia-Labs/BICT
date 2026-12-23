"use client";

import Link from "next/link";
import { use } from "react";
import { useLive } from "@/components/use-live";
import { TempChart } from "@/components/charts";
import { Card } from "@/components/ui";
import { toneText, zoneTone } from "@/lib/status";
import { THRESHOLDS as T } from "@/lib/thresholds";
import type { ZoneId } from "@/lib/types";

export default function ZonePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { data } = useLive();
  const z = data?.snapshot?.zones.find((x) => x.id === id);

  if (!data) return <p className="text-slate-500">Loading…</p>;
  if (!z) return <p>Unknown zone. <Link href="/" className="text-teal-700 underline">Back</Link></p>;

  return (
    <>
      <Link href="/" className="text-sm text-teal-700 hover:underline">← Live</Link>
      <h1 className="mb-6 mt-2 text-2xl font-semibold">{z.id} · {z.name}</h1>
      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <Card title="Skin temperature">
          <p className={`text-4xl font-semibold tabular-nums ${toneText[zoneTone(z)]}`}>{z.skinTempC?.toFixed(1) ?? "--"} °C</p>
        </Card>
        <Card title="Heating"><p className="text-2xl font-semibold capitalize">{z.heating}</p></Card>
        <Card title="Sensor"><p className="text-2xl font-semibold capitalize">{z.sensor}</p></Card>
      </div>
      <Card title="Temperature (last 3 min)">
        <TempChart data={data.series} zones={[z.id as ZoneId]} />
        <p className="mt-2 text-xs text-slate-500">Dashed lines: placeholder limits {T.skinTempLowC} °C and {T.skinTempHighC} °C.</p>
      </Card>
    </>
  );
}
