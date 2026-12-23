"use client";

import { useActionState, useState, useTransition } from "react";
import { Check, Copy, KeyRound, RefreshCw, Trash2, X } from "lucide-react";
import { Panel } from "@/components/ui";
import { addDevice, regenerateKey, removeDevice } from "./actions";

type Reveal = { key: string; serial: string; name: string };

function CopyButton({ text, label = "Copy" }: { text: string; label?: string }) {
  const [done, setDone] = useState(false);
  return (
    <button type="button" onClick={() => { navigator.clipboard.writeText(text); setDone(true); setTimeout(() => setDone(false), 1500); }}
      className="inline-flex items-center gap-1.5 rounded-md border border-line bg-white px-2.5 py-1 text-xs font-medium hover:border-ink">
      {done ? <Check size={13} className="text-teal" /> : <Copy size={13} />}{done ? "Copied" : label}
    </button>
  );
}

/** Shows a key code once, with what to type into the module. */
function KeyReveal({ reveal, onClose }: { reveal: Reveal; onClose: () => void }) {
  // Only rendered after a click, so window is always there.
  const origin = typeof window === "undefined" ? "" : window.location.origin;
  const endpoint = `${origin}/api/ingest`;
  const sample = `curl -X POST ${endpoint} \\
  -H "Authorization: Bearer ${reveal.key}" \\
  -H "Content-Type: application/json" \\
  -d '{"zones":[{"id":"Z1","skinTempC":36.6,"heating":"off","sensor":"ok"}],
       "bpm":142,"signalQuality":"good","batteryPct":88,
       "gps":{"lat":6.1365,"lon":1.2255,"accuracyM":12}}'`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-night/50 p-4 backdrop-blur-sm" role="dialog" aria-modal="true" aria-labelledby="key-title">
      <div className="w-full max-w-xl rounded-2xl bg-white p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 id="key-title" className="font-display text-xl font-semibold">Key code for {reveal.name}</h2>
            <p className="mt-1 text-sm text-ink-soft">Enter it in the module&apos;s setup. It is shown only once: copy it now.</p>
          </div>
          <button onClick={onClose} aria-label="Close" className="rounded-md p-1 text-ink-soft hover:bg-paper hover:text-ink"><X size={18} /></button>
        </div>

        <div className="mt-5 rounded-xl bg-night px-5 py-4 text-center">
          <p className="text-xs text-white/50">Key code</p>
          <p className="mt-1 select-all font-mono text-2xl font-semibold tracking-wider text-white">{reveal.key}</p>
        </div>
        <div className="mt-3 flex justify-center"><CopyButton text={reveal.key} label="Copy key code" /></div>

        <dl className="mt-6 space-y-3 text-sm">
          <div className="flex items-center justify-between gap-3 rounded-lg bg-paper px-3 py-2">
            <div className="min-w-0"><dt className="text-xs text-ink-soft">Server address</dt><dd className="truncate font-mono text-[13px]">{endpoint}</dd></div>
            <CopyButton text={endpoint} />
          </div>
          <div className="rounded-lg bg-paper px-3 py-2"><dt className="text-xs text-ink-soft">Module serial</dt><dd className="font-mono text-[13px]">{reveal.serial}</dd></div>
        </dl>

        <details className="mt-4 text-sm">
          <summary className="cursor-pointer font-medium text-brand">Test it from a computer</summary>
          <div className="relative mt-2">
            <pre className="overflow-x-auto rounded-lg bg-night p-3 font-mono text-[11px] leading-relaxed text-white/85">{sample}</pre>
            <div className="absolute right-2 top-2"><CopyButton text={sample} /></div>
          </div>
          <p className="mt-2 text-xs text-ink-soft">The module shows as Connected as soon as the first reading arrives.</p>
        </details>

        <button onClick={onClose} className="mt-6 w-full rounded-lg bg-brand py-2.5 font-medium text-white hover:bg-brand-deep">I have saved the key code</button>
      </div>
    </div>
  );
}

const input = "mt-1.5 w-full rounded-lg border bg-white px-3 py-2.5 outline-none transition-colors focus:border-brand";

export function AddDevice() {
  const [state, action, pending] = useActionState(addDevice, undefined);
  const [dismissed, setDismissed] = useState<string | null>(null);
  const reveal = state?.key && state.key !== dismissed ? { key: state.key, serial: state.serial!, name: state.name! } : null;

  return (
    <Panel title="Connect a module">
      <p className="-mt-2 mb-5 text-sm text-ink-soft">The serial number is printed on the module. The app then gives you a key code to enter in the module, so only your modules can send data.</p>
      <form action={action} className="space-y-4">
        <label className="block">
          <span className="text-sm font-medium">Name</span>
          <input name="name" required placeholder="Garment for bed 4" className={`${input} ${state?.fieldErrors?.name ? "border-hot" : "border-line"}`} />
          {state?.fieldErrors?.name && <span className="mt-1 block text-sm text-hot">{state.fieldErrors.name}</span>}
        </label>
        <label className="block">
          <span className="text-sm font-medium">Module serial number</span>
          <input name="serial" required placeholder="BICT-M-00142" autoCapitalize="characters" className={`${input} font-mono uppercase ${state?.fieldErrors?.serial ? "border-hot" : "border-line"}`} />
          {state?.fieldErrors?.serial && <span className="mt-1 block text-sm text-hot">{state.fieldErrors.serial}</span>}
        </label>
        <button disabled={pending} className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-brand py-2.5 font-medium text-white hover:bg-brand-deep disabled:opacity-60">
          <KeyRound size={16} />{pending ? "Creating key code…" : "Create key code"}
        </button>
      </form>
      {reveal && <KeyReveal reveal={reveal} onClose={() => setDismissed(reveal.key)} />}
    </Panel>
  );
}

export function DeviceActions({ id, name }: { id: number; name: string }) {
  const [pending, start] = useTransition();
  const [reveal, setReveal] = useState<Reveal | null>(null);
  return (
    <div className="flex gap-2">
      <button type="button" disabled={pending}
        onClick={() => {
          if (!confirm(`Make a new key code for ${name}? The old one stops working, and the module must be set up again.`)) return;
          start(async () => { const r = await regenerateKey(id); if ("key" in r) setReveal(r); else alert(r.error); });
        }}
        className="inline-flex items-center gap-1.5 rounded-lg border border-line px-3 py-1.5 text-sm hover:border-ink disabled:opacity-50">
        <RefreshCw size={14} />New key
      </button>
      <button type="button" disabled={pending}
        onClick={() => { if (confirm(`Remove ${name}? It will no longer be able to send readings.`)) start(() => removeDevice(id)); }}
        className="inline-flex items-center gap-1.5 rounded-lg border border-line px-3 py-1.5 text-sm text-hot hover:border-hot disabled:opacity-50">
        <Trash2 size={14} />Remove
      </button>
      {reveal && <KeyReveal reveal={reveal} onClose={() => setReveal(null)} />}
    </div>
  );
}
