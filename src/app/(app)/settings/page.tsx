import { Suspense } from "react";
import { eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { logout } from "@/app/actions";
import { requireUser } from "@/lib/auth";
import { THRESHOLDS as T, THRESHOLDS_CLINICALLY_VALIDATED } from "@/lib/thresholds";
import { Card } from "@/components/ui";
import { GpsToggle } from "./gps-toggle";

async function Account() {
  const user = await requireUser();
  return (
    <Card title="Account">
      <p className="font-medium">{user.name}</p>
      <p className="text-sm text-slate-500">{user.email}</p>
      <form action={logout} className="mt-4">
        <button className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm hover:bg-slate-50">Sign out</button>
      </form>
    </Card>
  );
}

async function Device() {
  const [cfg] = await db.select().from(schema.settings).where(eq(schema.settings.id, 1));
  return (
    <Card title="Device">
      <GpsToggle enabled={cfg?.gpsEnabled ?? true} />
    </Card>
  );
}

export default function SettingsPage() {
  return (
    <>
      <h1 className="mb-6 text-2xl font-semibold">Settings</h1>
      <div className="grid gap-6 md:grid-cols-2">
        <Suspense><Account /></Suspense>
        <Suspense><Device /></Suspense>
        <Card title="Alert thresholds" className="md:col-span-2">
          <dl className="grid grid-cols-2 gap-3 text-sm sm:grid-cols-5">
            <Item k="Skin temp low" v={`${T.skinTempLowC} °C`} />
            <Item k="Skin temp high" v={`${T.skinTempHighC} °C`} />
            <Item k="Heart rate low" v={`${T.bpmLow} bpm`} />
            <Item k="Heart rate high" v={`${T.bpmHigh} bpm`} />
            <Item k="Battery low" v={`${T.batteryLowPct} %`} />
          </dl>
          {!THRESHOLDS_CLINICALLY_VALIDATED && (
            <p className="mt-4 text-xs text-amber-700">Placeholder values. They must be validated by health professionals before real use.</p>
          )}
        </Card>
      </div>
    </>
  );
}

function Item({ k, v }: { k: string; v: string }) {
  return <div><dt className="text-slate-500">{k}</dt><dd className="font-medium">{v}</dd></div>;
}
