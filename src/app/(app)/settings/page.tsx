import { Suspense } from "react";
import { eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { logout } from "@/app/actions";
import { requireUser } from "@/lib/auth";
import { THRESHOLDS as T, THRESHOLDS_CLINICALLY_VALIDATED } from "@/lib/thresholds";
import { PageHeader, Panel as Card } from "@/components/ui";
import { GpsToggle } from "./gps-toggle";

async function Account() {
  const user = await requireUser();
  return (
    <Card title="Account">
      <p className="font-medium">{user.name}</p>
      <p className="text-sm text-ink-soft">{user.email}</p>
      <a href="/profile" className="mt-3 inline-block text-sm font-medium text-brand hover:underline">Edit profile and password</a>
      <form action={logout} className="mt-4">
        <button className="rounded-lg border border-line px-3 py-1.5 text-sm font-medium hover:border-ink">Sign out</button>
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
      <PageHeader title="Settings" />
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
            <p className="mt-4 text-xs text-[#8a520f]">Placeholder values. They must be validated by health professionals before real use.</p>
          )}
        </Card>
      </div>
    </>
  );
}

function Item({ k, v }: { k: string; v: string }) {
  return <div><dt className="text-ink-soft">{k}</dt><dd className="font-display text-lg font-semibold tnum">{v}</dd></div>;
}
