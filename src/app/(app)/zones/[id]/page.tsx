"use client";

import Link from "next/link";
import { use } from "react";
import { ArrowLeft } from "lucide-react";
import { useLive } from "@/components/use-live";
import { TempChart } from "@/components/charts";
import { LiveIndicator, PageHeader, Panel } from "@/components/ui";
import { toneLabel, toneText, zoneTone } from "@/lib/status";
import { THRESHOLDS as T } from "@/lib/thresholds";
import type { ZoneId } from "@/lib/types";

export default function ZonePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { data, error } = useLive();
  const z = data?.snapshot?.zones.find((x) => x.id === id);

  if (!data) return <PageHeader title="Zone" description="Connecting to the garment…" />;
  if (!z) return <PageHeader title="Zone not found" description="This garment has zones Z1 to Z5."><Link href="/dashboard" className="text-brand underline">Back to Live</Link></PageHeader>;

  const tone = zoneTone(z);
  return (
    <>
      <Link href="/dashboard" className="mb-4 inline-flex items-center gap-1 text-sm text-ink-soft hover:text-ink"><ArrowLeft size={14} />Live</Link>
      <PageHeader title={`${z.name}`} description={`Zone ${z.id}`}>
        <LiveIndicator ok={!error} at={data.snapshot!.t} />
      </PageHeader>
      <div className="mb-6 grid gap-px overflow-hidden rounded-xl border border-line bg-line sm:grid-cols-3">
        <Fact k="Skin temperature" v={<span className={toneText[tone]}>{z.skinTempC?.toFixed(1) ?? "--"} °C</span>} n={toneLabel[tone]} />
        <Fact k="Heating element" v={z.heating === "on" ? "Heating" : z.heating === "fault" ? "Fault" : "Idle"} n={z.heating === "on" ? "Warming this zone" : "Zone warm enough"} />
        <Fact k="Skin sensor" v={z.sensor === "ok" ? "Connected" : "Disconnected"} n={z.sensor === "ok" ? "Reading normally" : "Check the sensor's contact with the skin"} />
      </div>
      <Panel title="Temperature, last 3 minutes">
        <TempChart data={data.series} zones={[z.id as ZoneId]} />
        <p className="mt-3 text-xs text-ink-soft">The dashed lines mark the placeholder limits of {T.skinTempLowC} °C and {T.skinTempHighC} °C.</p>
      </Panel>
    </>
  );
}

function Fact({ k, v, n }: { k: string; v: React.ReactNode; n: string }) {
  return (
    <div className="bg-white p-5">
      <p className="text-sm text-ink-soft">{k}</p>
      <p className="mt-2 font-display text-3xl font-semibold tnum">{v}</p>
      <p className="mt-1 text-xs text-ink-soft">{n}</p>
    </div>
  );
}
