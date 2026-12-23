import { Suspense } from "react";
import { desc } from "drizzle-orm";
import { Cpu } from "lucide-react";
import { db, schema } from "@/db";
import { PageHeader, Panel } from "@/components/ui";
import { AutoRefresh } from "../alerts/auto-refresh";
import { AddDevice, DeviceActions } from "./device-forms";

const ONLINE_MS = 30_000;

function status(lastSeen: Date | null) {
  if (!lastSeen) return { label: "Waiting for first reading", cls: "bg-warm/15 text-[#a5600c]", dot: "bg-warm" };
  if (Date.now() - lastSeen.getTime() < ONLINE_MS) return { label: "Connected", cls: "bg-teal/10 text-teal", dot: "bg-teal live-dot" };
  return { label: "Offline", cls: "bg-paper text-ink-soft", dot: "bg-ink-soft/50" };
}

const when = (d: Date) => d.toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", second: "2-digit" });

async function DeviceList() {
  const devices = await db.select().from(schema.devices).orderBy(desc(schema.devices.createdAt));
  if (devices.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-line p-10 text-center">
        <Cpu className="mx-auto text-ink-soft" />
        <p className="mt-3 font-medium">No module connected yet</p>
        <p className="text-sm text-ink-soft">Add one with its serial number to get a key code.</p>
      </div>
    );
  }
  return (
    <ul className="divide-y divide-line overflow-hidden rounded-xl border border-line">
      {devices.map((d) => {
        const st = status(d.lastSeenAt);
        return (
          <li key={d.id} className="flex flex-wrap items-center gap-x-6 gap-y-3 bg-white px-4 py-4">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand/10 text-brand"><Cpu size={18} /></span>
            <div className="min-w-0 flex-1">
              <p className="font-medium">{d.name}</p>
              <p className="text-sm text-ink-soft tnum">Serial {d.serial}, key ending {d.keyHint}</p>
            </div>
            <div className="text-sm">
              <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ${st.cls}`}><span className={`h-1.5 w-1.5 rounded-full ${st.dot}`} />{st.label}</span>
              <p className="mt-1 text-xs text-ink-soft">{d.lastSeenAt ? `Last reading ${when(d.lastSeenAt)}` : `Added ${when(d.createdAt)}${d.createdBy ? ` by ${d.createdBy}` : ""}`}</p>
            </div>
            <DeviceActions id={d.id} name={d.name} />
          </li>
        );
      })}
    </ul>
  );
}

export default function DevicesPage() {
  return (
    <>
      <PageHeader title="Devices" description="Connect a B-ICT module so the app receives its readings." />
      <div className="grid gap-6 xl:grid-cols-[1fr_400px]">
        <Panel title="Connected modules">
          <Suspense fallback={<div className="h-40 animate-pulse rounded-xl bg-paper" />}><DeviceList /></Suspense>
        </Panel>
        <AddDevice />
      </div>
      <AutoRefresh ms={5000} />
    </>
  );
}
