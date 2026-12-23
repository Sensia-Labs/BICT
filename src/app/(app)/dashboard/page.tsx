"use client";

import Link from "next/link";
import { useState } from "react";
import { Battery, BatteryLow, BellRing, HeartPulse, Radio, Thermometer, Wifi } from "lucide-react";
import { useLive } from "@/components/use-live";
import { BodyMap } from "@/components/body-map";
import { Body3D } from "@/components/body3d/body-3d";
import { LiveMap, useTrack } from "@/components/map/live-map";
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
  const [view, setView] = useState<"3d" | "2d">("3d");
  const track = useTrack(15);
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
          <Sparkline values={smooth(data.series.map((p) => p.bpm))} color="#e5484d" />
        </Metric>
        <Metric icon={<Thermometer size={18} />} iconClass="bg-brand/10 text-brand" label="Average skin temperature"
          value={avgTemp !== null ? avgTemp.toFixed(1) : "--"} unit="°C" note="Across all zones with a reading">
          <Sparkline values={smooth(avgSeries)} color="#1e56e0" />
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
        <section className="relative overflow-hidden rounded-3xl bg-[radial-gradient(ellipse_at_30%_45%,#0d2a5c_0%,#071433_55%,#040c22_100%)] p-6 text-cream sm:p-8">
          <div className="hud-grid pointer-events-none absolute inset-0" aria-hidden />
          <span className="hud-corner left-4 top-4 border-l border-t" aria-hidden /><span className="hud-corner right-4 top-4 border-r border-t" aria-hidden />
          <span className="hud-corner bottom-4 left-4 border-b border-l" aria-hidden /><span className="hud-corner bottom-4 right-4 border-b border-r" aria-hidden />
          <div className="relative flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="font-display text-xl font-semibold">Body map</h2>
              <p className="text-sm text-cream/60">{view === "3d" ? "Drag to turn the body. Point at a zone to highlight it, click to open it." : "Front and back. Point at a zone to find it on the body."}</p>
            </div>
            <div role="group" aria-label="Body view" className="flex rounded-lg bg-white/10 p-1 text-sm">
              {(["3d", "2d"] as const).map((v) => (
                <button key={v} type="button" aria-pressed={view === v} onClick={() => setView(v)}
                  className={`rounded-md px-3 py-1 font-medium ${view === v ? "bg-white text-night" : "text-cream/70 hover:text-cream"}`}>{v.toUpperCase()}</button>
              ))}
            </div>
          </div>
          <div className="relative mt-6 grid items-center gap-8 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
            <div className="relative h-[460px]">
              {view === "3d"
                ? <Body3D zones={s.zones} active={hover} onHover={setHover} />
                : <BodyMap zones={s.zones} dark active={hover} className="mx-auto h-[400px] w-auto max-w-full" />}
              <div className="absolute bottom-0 left-0 flex items-center gap-3 text-xs text-cream/70">
                <Key c="#2fa8e0" t="Too cold" /><Key c="#12a26a" t="In range" /><Key c="#e5484d" t="Too warm" />
              </div>
            </div>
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

          <Panel title="Device and location">
            <dl className="space-y-3 text-sm">
              <Row k="Last sync" v={new Date(s.t).toLocaleTimeString()} />
              <Row k="Signal quality" v={s.signalQuality === "good" ? "Good" : "Weak"} />
              <Row k="Position" v={s.gps.lat !== null ? `${s.gps.lat.toFixed(4)}, ${s.gps.lon!.toFixed(4)}` : "GPS off"} />
              <Row k="Accuracy" v={s.gps.accuracyM !== null ? `±${s.gps.accuracyM} m` : "--"} />
            </dl>
            <div className="relative z-0 mt-4 h-44 overflow-hidden rounded-xl border border-line">
              {s.gps.status === "disabled"
                ? <div className="flex h-full items-center justify-center bg-paper text-sm text-ink-soft">GPS is off</div>
                : <LiveMap track={track} accuracyM={s.gps.accuracyM} interactive={false} zoom={15} />}
            </div>
            <Link href="/map" className="mt-3 inline-block text-sm font-medium text-brand hover:underline">Open the map</Link>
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
