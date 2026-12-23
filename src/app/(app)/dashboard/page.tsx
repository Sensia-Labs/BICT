"use client";

import Link from "next/link";
import { Battery, HeartPulse, MapPin, Wifi } from "lucide-react";
import { useLive } from "@/components/use-live";
import { BodyMap } from "@/components/body-map";
import { HeartChart } from "@/components/charts";
import { ZoneTile } from "@/components/zone-tile";
import { LiveIndicator, PageHeader, Panel, PriorityBadge, SimBanner } from "@/components/ui";

export default function LivePage() {
  const { data, error } = useLive();
  const s = data?.snapshot;

  if (!data) return <PageHeader title="Live" description="Connecting to the garment…" />;
  if (!s) return <PageHeader title="Live" description="Waiting for the first reading from the garment." />;

  const goodHr = s.signalQuality === "good" && s.bpm !== null;
  return (
    <>
      <PageHeader title="Live" description="Skin temperature, heart rate and device status, updated every 2 seconds.">
        <LiveIndicator ok={!error} at={s.t} />
      </PageHeader>
      {data.simulated && <SimBanner />}

      <div className="mb-6 grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-line bg-line md:grid-cols-4">
        <Stat icon={<HeartPulse size={16} className="text-hot" />} label="Heart rate" value={goodHr ? String(s.bpm) : "--"} unit="bpm"
          note={goodHr ? "Good signal" : "Signal too weak to read"} />
        <Stat icon={<Battery size={16} className="text-teal" />} label="Battery" value={String(s.batteryPct)} unit="%"
          note={s.batteryPct <= 20 ? "Charge soon" : "Device operating"} />
        <Stat icon={<Wifi size={16} className="text-cold" />} label="Connection" value={s.connection === "online" ? "Online" : "Offline"}
          note={`Last sync ${new Date(s.t).toLocaleTimeString()}`} />
        <Stat icon={<MapPin size={16} className="text-ink-soft" />} label="Position" value={s.gps.status === "active" ? "Located" : "Off"}
          note={s.gps.lat !== null ? `${s.gps.lat.toFixed(4)}, ${s.gps.lon!.toFixed(4)} · ±${s.gps.accuracyM} m` : "GPS turned off in settings"} />
      </div>

      <div className="grid gap-6 lg:grid-cols-[300px_1fr]">
        <Panel title="Body map">
          <BodyMap zones={s.zones} />
          <ul className="mt-4 grid grid-cols-2 gap-y-1.5 text-xs text-ink-soft">
            <Key c="bg-teal" t="In range" /><Key c="bg-cold" t="Too cold" /><Key c="bg-hot" t="Too warm" /><Key c="bg-[#b8c6c4]" t="No reading" />
          </ul>
        </Panel>
        <Panel title="Zones">
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {s.zones.map((z) => <ZoneTile key={z.id} z={z} />)}
          </div>
        </Panel>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_340px]">
        <Panel title="Heart rate, last 3 minutes">
          <HeartChart data={data.series} />
        </Panel>
        <Panel title="Open alerts" action={<Link href="/alerts" className="text-sm font-medium text-brand hover:underline">View all</Link>}>
          {data.openAlerts.length === 0 ? (
            <p className="text-sm text-ink-soft">Nothing needs attention right now.</p>
          ) : (
            <ul className="space-y-3">
              {data.openAlerts.slice(0, 5).map((a) => (
                <li key={a.id} className="flex items-start gap-3 text-sm">
                  <PriorityBadge p={a.priority} />
                  <span className="leading-snug">{a.message}</span>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>
    </>
  );
}

function Stat({ icon, label, value, unit, note }: { icon: React.ReactNode; label: string; value: string; unit?: string; note: string }) {
  return (
    <div className="bg-white p-4">
      <p className="flex items-center gap-2 text-sm text-ink-soft">{icon}{label}</p>
      <p className="mt-2 font-display text-2xl font-semibold tnum">{value}{unit && <span className="ml-1 text-sm font-normal text-ink-soft">{unit}</span>}</p>
      <p className="mt-1 truncate text-xs text-ink-soft">{note}</p>
    </div>
  );
}

function Key({ c, t }: { c: string; t: string }) {
  return <li className="flex items-center gap-2"><span className={`h-2.5 w-2.5 rounded-sm ${c}`} />{t}</li>;
}
