"use client";

import Link from "next/link";
import { Battery, Flame, HeartPulse, MapPin, Wifi } from "lucide-react";
import { useLive } from "@/components/use-live";
import { BodyMap } from "@/components/body-map";
import { HeartChart } from "@/components/charts";
import { Card, PriorityBadge, SimBanner } from "@/components/ui";
import { toneText, zoneTone } from "@/lib/status";

export default function LivePage() {
  const { data, error } = useLive();
  const s = data?.snapshot;

  if (!data) return <p className="text-slate-500">Loading live data…</p>;
  if (!s) return <p className="text-slate-500">Waiting for the first reading from the garment…</p>;

  return (
    <>
      {data.simulated && <SimBanner />}
      {error && <p className="mb-4 text-sm text-red-600">Connection lost. Retrying…</p>}

      <div className="mb-6 grid grid-cols-2 gap-4 md:grid-cols-4">
        <Stat icon={<HeartPulse className="text-rose-600" />} label="Heart rate"
          value={s.signalQuality === "good" && s.bpm ? `${s.bpm}` : "--"} unit="bpm"
          note={s.signalQuality === "good" ? "Good signal" : "Poor signal"} />
        <Stat icon={<Battery className="text-teal-600" />} label="Battery" value={`${s.batteryPct}`} unit="%" note={s.deviceState} />
        <Stat icon={<Wifi className="text-sky-600" />} label="Connection" value={s.connection} note={`Synced ${new Date(s.t).toLocaleTimeString()}`} />
        <Stat icon={<MapPin className="text-violet-600" />} label="GPS" value={s.gps.status}
          note={s.gps.lat !== null ? `${s.gps.lat.toFixed(4)}, ${s.gps.lon!.toFixed(4)}` : "No position"} />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card title="Body map">
          <BodyMap zones={s.zones} />
          <div className="mt-3 flex justify-center gap-4 text-xs text-slate-500">
            <Legend c="bg-teal-500" t="Normal" /><Legend c="bg-red-500" t="Alert" /><Legend c="bg-slate-400" t="No data" />
          </div>
        </Card>

        <Card title="Zones" className="lg:col-span-2">
          <div className="grid gap-3 sm:grid-cols-2">
            {s.zones.map((z) => {
              const tone = zoneTone(z);
              return (
                <Link key={z.id} href={`/zones/${z.id}`} className="rounded-xl border border-slate-200 p-4 transition hover:border-teal-400 hover:shadow-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">{z.id} · {z.name}</span>
                    {z.heating === "on" && <Flame size={16} className="text-orange-500" aria-label="Heating on" />}
                  </div>
                  <div className={`mt-2 text-3xl font-semibold tabular-nums ${toneText[tone]}`}>
                    {z.skinTempC !== null ? `${z.skinTempC.toFixed(1)} °C` : "--"}
                  </div>
                  <div className="mt-1 text-xs text-slate-500">
                    {z.sensor === "disconnected" ? "Sensor disconnected" : `Heating ${z.heating}`}
                  </div>
                </Link>
              );
            })}
          </div>
        </Card>

        <Card title="Heart rate (last 3 min)" className="lg:col-span-2">
          <HeartChart data={data.series} />
        </Card>

        <Card title={`Open alerts (${data.openAlerts.length})`}>
          {data.openAlerts.length === 0 ? (
            <p className="text-sm text-slate-500">No open alerts.</p>
          ) : (
            <ul className="space-y-2">
              {data.openAlerts.slice(0, 6).map((a) => (
                <li key={a.id} className="flex items-start justify-between gap-2 text-sm">
                  <span>{a.message}</span><PriorityBadge p={a.priority} />
                </li>
              ))}
            </ul>
          )}
          <Link href="/alerts" className="mt-4 inline-block text-sm font-medium text-teal-700 hover:underline">All alerts →</Link>
        </Card>
      </div>
    </>
  );
}

function Stat({ icon, label, value, unit, note }: { icon: React.ReactNode; label: string; value: string; unit?: string; note: string }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex items-center gap-2 text-sm text-slate-500">{icon}{label}</div>
      <div className="mt-2 text-2xl font-semibold capitalize tabular-nums">{value}{unit && <span className="ml-1 text-sm font-normal text-slate-400">{unit}</span>}</div>
      <div className="mt-1 truncate text-xs capitalize text-slate-500">{note}</div>
    </div>
  );
}

function Legend({ c, t }: { c: string; t: string }) {
  return <span className="flex items-center gap-1"><span className={`h-2.5 w-2.5 rounded-full ${c}`} />{t}</span>;
}
