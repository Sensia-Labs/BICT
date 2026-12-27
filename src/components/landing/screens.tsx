import { Bell, Flame, HeartPulse, Unplug } from "lucide-react";
import { scalePos, toneText, zoneTone } from "@/lib/status";
import type { Zone } from "@/lib/types";

// Sample data for the mockups: a realistic moment with one cold zone.
export const SAMPLE: Zone[] = [
  { id: "Z1", name: "Front trunk", skinTempC: 36.7, heating: "off", sensor: "ok" },
  { id: "Z2", name: "Back trunk", skinTempC: 36.5, heating: "off", sensor: "ok" },
  { id: "Z3", name: "Upper limbs", skinTempC: 36.1, heating: "on", sensor: "ok" },
  { id: "Z4", name: "Lower limbs", skinTempC: 35.2, heating: "on", sensor: "ok" },
  { id: "Z5", name: "Other zone", skinTempC: 36.3, heating: "off", sensor: "ok" },
];

const beats = [142, 145, 147, 144, 141, 146, 149, 148, 145, 143, 146, 150, 147, 144, 146, 148];

function Spark() {
  const max = 155, min = 135;
  const pts = beats.map((b, i) => `${(i / (beats.length - 1)) * 200},${40 - ((b - min) / (max - min)) * 40}`).join(" ");
  return (
    <svg viewBox="0 0 200 40" className="h-10 w-full" aria-hidden>
      <polyline points={pts} fill="none" stroke="#e5484d" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
    </svg>
  );
}

export function LiveScreen() {
  return (
    <div className="px-4 pb-4">
      <div className="flex items-center justify-between">
        <p className="font-display text-lg font-semibold">Live</p>
        <span className="flex items-center gap-1.5 text-[10px] text-ink-soft"><span className="h-1.5 w-1.5 rounded-full bg-teal" />Updated now</span>
      </div>
      <div className="mt-2 rounded-2xl bg-[#02050d] p-2">
        {/* Snapshot of the 3D body map, which is too heavy to run inside every mockup. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/body/body-3d.png" alt="3D body map" className="mx-auto h-36 w-auto" />
      </div>
      <div className="mt-3 rounded-2xl border border-line p-3">
        <div className="flex items-center justify-between text-[11px] text-ink-soft">
          <span className="flex items-center gap-1"><HeartPulse size={12} className="text-hot" />Heart rate</span><span>Good signal</span>
        </div>
        <p className="font-display text-2xl font-semibold tnum">146 <span className="text-xs font-normal text-ink-soft">bpm</span></p>
        <Spark />
      </div>
      <div className="mt-3 grid grid-cols-2 gap-2">
        {SAMPLE.slice(2, 4).map((z) => <MiniZone key={z.id} z={z} />)}
      </div>
    </div>
  );
}

function MiniZone({ z }: { z: Zone }) {
  const tone = zoneTone(z);
  return (
    <div className="rounded-xl border border-line p-2.5">
      <p className="text-[10px] text-ink-soft">{z.id} · {z.name}</p>
      <p className={`font-display text-lg font-semibold tnum ${toneText[tone]}`}>{z.skinTempC?.toFixed(1)}°</p>
      <div className="thermal relative mt-1 h-1 rounded-full">
        <span className="absolute -top-0.5 h-2 w-0.5 rounded-full bg-ink" style={{ left: `${scalePos(z.skinTempC!) * 100}%` }} />
      </div>
    </div>
  );
}

export function AlertsScreen() {
  const items = [
    { p: "Urgent", c: "bg-hot/10 text-hot", m: "Z4 Lower limbs: low skin temperature (35.2 °C)", t: "Just now", icon: null },
    { p: "Warning", c: "bg-warm/15 text-[#a5600c]", m: "Z4 skin sensor disconnected", t: "4 min ago", icon: <Unplug size={11} /> },
    { p: "Info", c: "bg-cold/10 text-cold", m: "Heart rate: signal too weak to read", t: "12 min ago", icon: null },
  ];
  return (
    <div className="px-4 pb-4">
      <p className="font-display text-lg font-semibold">Alerts</p>
      <div className="mt-3 rounded-2xl bg-brand p-4 text-white">
        <p className="flex items-center gap-1.5 text-[11px] text-white/70"><Bell size={12} />New alert</p>
        <p className="mt-1 font-medium leading-snug">Z4 Lower limbs is too cold</p>
        <p className="mt-1 text-[11px] text-white/70">35.2 °C. The garment is heating this zone.</p>
        <span className="mt-3 block rounded-lg bg-white py-2 text-center text-xs font-semibold text-ink">Acknowledge</span>
      </div>
      <ul className="mt-3 space-y-2">
        {items.map((a) => (
          <li key={a.m} className="rounded-xl border border-line p-3">
            <div className="flex items-center justify-between">
              <span className={`rounded px-1.5 py-0.5 text-[10px] font-semibold ${a.c}`}>{a.p}</span>
              <span className="text-[10px] text-ink-soft">{a.t}</span>
            </div>
            <p className="mt-1.5 text-xs leading-snug">{a.m}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function ZoneScreen() {
  const pts = [36.1, 35.9, 35.7, 35.5, 35.3, 35.2, 35.3, 35.5, 35.7, 35.9, 36.0, 36.2];
  const path = pts.map((v, i) => `${(i / (pts.length - 1)) * 200},${60 - ((v - 34.8) / 1.8) * 60}`).join(" ");
  return (
    <div className="px-4 pb-4">
      <p className="text-[11px] text-ink-soft">Zone Z4</p>
      <p className="font-display text-lg font-semibold">Lower limbs</p>
      <p className="mt-3 font-display text-5xl font-semibold text-cold tnum">35.2°</p>
      <p className="mt-1 flex items-center gap-1 text-xs text-[#a5600c]"><Flame size={12} />Heating this zone</p>
      <div className="mt-4 rounded-2xl border border-line p-3">
        <p className="text-[11px] text-ink-soft">Last 30 minutes</p>
        <svg viewBox="0 0 200 60" className="mt-2 h-20 w-full" aria-hidden>
          <line x1="0" x2="200" y1={60 - ((35.5 - 34.8) / 1.8) * 60} y2={60 - ((35.5 - 34.8) / 1.8) * 60} stroke="#a6dcf5" strokeDasharray="4 4" />
          <polyline points={path} fill="none" stroke="#2fa8e0" strokeWidth="2.5" strokeLinejoin="round" />
        </svg>
      </div>
      <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
        <div className="rounded-xl bg-paper p-3"><p className="text-ink-soft">Sensor</p><p className="font-medium">Connected</p></div>
        <div className="rounded-xl bg-paper p-3"><p className="text-ink-soft">Heater</p><p className="font-medium">On</p></div>
      </div>
    </div>
  );
}
