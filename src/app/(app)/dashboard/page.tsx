"use client";

import Link from "next/link";
import { useState } from "react";
import { Battery, BatteryLow, BellRing, HeartPulse, MapPin, Radio, Thermometer, Wifi } from "lucide-react";
import { useLive } from "@/components/use-live";
import { BodyMap } from "@/components/body-map";
import { ZoneList } from "@/components/zone-list";
import { Sparkline } from "@/components/sparkline";
import { HeartChart, TempChart } from "@/components/charts";
import { LiveIndicator, Panel, PriorityBadge, SimBanner } from "@/components/ui";
import { zoneTone } from "@/lib/status";
import type { ZoneId } from "@/lib/types";

const avg = (xs: (number | null)[]) => {
  const n = xs.filter((x): x is number => x !== null);
  return n.length ? n.reduce((a, b) => a + b, 0) / n.length : null;
};
/** Moving average over 5 points so small cards show the trend, not the noise. */
const smooth = (xs: (number | null)[]) =>
  xs.map((x, i) => (x === null ? null : avg(xs.slice(Math.max(0, i - 4), i + 1))));
const ago = (t: string) => {
  const s = Math.max(0, Math.round((Date.now() - new Date(t).getTime()) / 1000));
  return s < 60 ? `${s} s ago` : `${Math.round(s / 60)} min ago`;
};

export default function LivePage() {
  const { data, error } = useLive();
  const [hover, setHover] = useState<ZoneId | null>(null);
  const s = data?.snapshot;

  if (!data || !s) {
    return (
      <div className="space-y-6">
        <div className="h-16 animate-pulse rounded-2xl bg-paper" />
        <div className="grid gap-4 md:grid-cols-4">{[0, 1, 2, 3].map((i) => <div key={i} className="h-36 animate-pulse rounded-2xl bg-paper" />)}</div>
        <div className="h-[460px] animate-pulse rounded-3xl bg-paper" />
        <p className="text-sm text-ink-soft">{data ? "Waiting for the first reading from the garment." : "Connecting to the garment…"}</p>
      </div>
    );
  }

  const goodHr = s.signalQuality === "good" && s.bpm !== null;
  const inRange = s.zones.filter((z) => zoneTone(z) === "ok").length;
  const avgTemp = avg(s.zones.map((z) => z.skinTempC));
  const avgSeries = data.series.map((p) => avg([p.Z1, p.Z2, p.Z3, p.Z4, p.Z5]));
  const urgent = data.openAlerts.filter((a) => a.priority === "priority").length;

  return (
    <>
      {/* Header: who and what we are watching */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-sm text-ink-soft">Garment BICT-01</p>
          <h1 className="font-display text-3xl font-semibold">Live monitoring</h1>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <StatusPill icon={<Radio size={14} />} label={s.deviceState === "operating" ? "Operating" : s.deviceState} />
          <StatusPill icon={<Wifi size={14} />} label={s.connection === "online" ? "Online" : "Offline"} tone={s.connection === "online" ? "ok" : "bad"} />
          <LiveIndicator ok={!error} at={s.t} />
        </div>
      </div>
      {data.simulated && <SimBanner />}

      {/* Metric cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Metric icon={<HeartPulse size={18} />} iconClass="bg-hot/10 text-hot" label="Heart rate"
          value={goodHr ? String(s.bpm) : "--"} unit="bpm" note={goodHr ? "Good signal" : "Signal too weak to read"}>
          <Sparkline values={smooth(data.series.map((p) => p.bpm))} color="#d63b2f" />
        </Metric>
        <Metric icon={<Thermometer size={18} />} iconClass="bg-brand/10 text-brand" label="Average skin temperature"
          value={avgTemp !== null ? avgTemp.toFixed(1) : "--"} unit="°C" note="Across all zones with a reading">
          <Sparkline values={smooth(avgSeries)} color="#413f9f" />
        </Metric>
        <Metric icon={<BellRing size={18} />} iconClass={urgent ? "bg-hot/10 text-hot" : "bg-teal/10 text-teal"} label="Zones in range"
          value={`${inRange}`} unit={`of ${s.zones.length}`} note={urgent ? `${urgent} urgent alert${urgent > 1 ? "s" : ""} open` : "No urgent alerts"}>
          <div className="flex h-9 items-end gap-1.5">
            {s.zones.map((z) => {
              const t = zoneTone(z);
              return <span key={z.id} title={z.id} className={`flex-1 rounded-md ${t === "ok" ? "bg-teal" : t === "cold" ? "bg-cold" : t === "hot" ? "bg-hot" : "bg-line"}`} style={{ height: t === "ok" ? "60%" : "100%" }} />;
            })}
          </div>
        </Metric>
        <Metric icon={s.batteryPct <= 20 ? <BatteryLow size={18} /> : <Battery size={18} />} iconClass={s.batteryPct <= 20 ? "bg-warm/15 text-[#a5600c]" : "bg-teal/10 text-teal"}
          label="Battery" value={String(s.batteryPct)} unit="%" note={s.batteryPct <= 20 ? "Charge soon" : `About ${Math.round(s.batteryPct / 9)} h left`}>
          <div className="flex h-9 items-center">
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-paper">
              <div className={`h-full rounded-full ${s.batteryPct <= 20 ? "bg-warm" : "bg-teal"}`} style={{ width: `${s.batteryPct}%` }} />
            </div>
          </div>
        </Metric>
      </div>

      {/* Body map + side column */}
      <div className="mt-6 grid gap-6 xl:grid-cols-[1fr_360px]">
        <section className="relative overflow-hidden rounded-3xl bg-night p-6 text-cream sm:p-8">
          <div className="absolute -left-24 -top-24 h-80 w-80 rounded-full bg-[radial-gradient(closest-side,#413f9f88,transparent)]" aria-hidden />
          <div className="relative flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="font-display text-xl font-semibold">Body map</h2>
              <p className="text-sm text-cream/60">Skin temperature by zone. Point at a zone to find it on the body.</p>
            </div>
            <div className="flex items-center gap-3 text-xs text-cream/70">
              <Key c="#3b6fd8" t="Too cold" /><Key c="#0f7a6c" t="In range" /><Key c="#d63b2f" t="Too warm" />
            </div>
          </div>
          <div className="relative mt-6 grid items-center gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
            <BodyMap zones={s.zones} dark active={hover} className="mx-auto h-[380px] w-auto max-w-full" />
            <div>
              <ZoneList zones={s.zones} onHover={setHover} />
              <div className="mt-4 flex justify-between px-3 text-[11px] text-cream/45 tnum"><span>34 °C</span><span>36.5 °C</span><span>39 °C</span></div>
            </div>
          </div>
        </section>

        <div className="flex flex-col gap-6">
          <Panel title="Open alerts" action={<Link href="/alerts" className="text-sm font-medium text-brand hover:underline">View all</Link>}>
            {data.openAlerts.length === 0 ? (
              <div className="rounded-xl bg-teal/10 px-4 py-6 text-center text-sm text-teal">Nothing needs attention right now.</div>
            ) : (
              <ul className="space-y-3">
                {data.openAlerts.slice(0, 4).map((a) => (
                  <li key={a.id} className="rounded-xl border border-line p-3">
                    <div className="flex items-center justify-between gap-2">
                      <PriorityBadge p={a.priority} />
                      <span className="text-xs text-ink-soft">{ago(a.raisedAt)}</span>
                    </div>
                    <p className="mt-2 text-sm leading-snug">{a.message}</p>
                  </li>
                ))}
              </ul>
            )}
          </Panel>

          <Panel title="Device">
            <dl className="space-y-3 text-sm">
              <Row k="Last sync" v={new Date(s.t).toLocaleTimeString()} />
              <Row k="Signal quality" v={s.signalQuality === "good" ? "Good" : "Weak"} />
              <Row k="Position" v={s.gps.lat !== null ? `${s.gps.lat.toFixed(4)}, ${s.gps.lon!.toFixed(4)}` : "GPS off"} />
              <Row k="Accuracy" v={s.gps.accuracyM !== null ? `±${s.gps.accuracyM} m` : "--"} />
            </dl>
            {s.gps.lat !== null && (
              <div className="relative mt-4 h-28 overflow-hidden rounded-xl bg-[#ecebf6]">
                <div className="absolute inset-0 bg-[linear-gradient(#d9d7ec_1px,transparent_1px),linear-gradient(90deg,#d9d7ec_1px,transparent_1px)] bg-[size:22px_22px]" />
                <div className="absolute left-[18%] top-0 h-full w-3 rotate-12 bg-white/80" /><div className="absolute left-0 top-[58%] h-3 w-full -rotate-6 bg-white/80" />
                <span className="absolute left-1/2 top-1/2 flex -translate-x-1/2 -translate-y-1/2 items-center justify-center">
                  <span className="live-dot absolute h-10 w-10 rounded-full bg-brand/20" /><MapPin size={22} className="relative fill-brand text-white" />
                </span>
              </div>
            )}
          </Panel>
        </div>
      </div>

      {/* Charts */}
      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        <Panel title="Heart rate, last 3 minutes"><HeartChart data={data.series} /></Panel>
        <Panel title="Skin temperature by zone, last 3 minutes"><TempChart data={data.series} height={220} /></Panel>
      </div>
    </>
  );
}

function Metric({ icon, iconClass, label, value, unit, note, children }: { icon: React.ReactNode; iconClass: string; label: string; value: string; unit?: string; note: string; children: React.ReactNode }) {
  return (
    <div className="rounded-2xl border border-line bg-white p-5">
      <div className="flex items-center gap-3">
        <span className={`flex h-9 w-9 items-center justify-center rounded-xl ${iconClass}`}>{icon}</span>
        <p className="text-sm text-ink-soft">{label}</p>
      </div>
      <p className="mt-4 font-display text-3xl font-semibold tnum">{value}{unit && <span className="ml-1.5 text-sm font-normal text-ink-soft">{unit}</span>}</p>
      <div className="mt-3">{children}</div>
      <p className="mt-2 text-xs text-ink-soft">{note}</p>
    </div>
  );
}

function StatusPill({ icon, label, tone = "neutral" }: { icon: React.ReactNode; label: string; tone?: "ok" | "bad" | "neutral" }) {
  const c = tone === "ok" ? "text-teal" : tone === "bad" ? "text-hot" : "text-ink-soft";
  return <span className={`inline-flex items-center gap-1.5 rounded-full border border-line bg-white px-3 py-1 text-sm capitalize ${c}`}>{icon}<span className="text-ink">{label}</span></span>;
}

function Key({ c, t }: { c: string; t: string }) {
  return <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full" style={{ background: c }} />{t}</span>;
}

function Row({ k, v }: { k: string; v: string }) {
  return <div className="flex justify-between gap-4"><dt className="text-ink-soft">{k}</dt><dd className="font-medium tnum">{v}</dd></div>;
}
