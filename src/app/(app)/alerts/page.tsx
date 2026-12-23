import { Suspense } from "react";
import { BellOff } from "lucide-react";
import { getAlerts } from "@/lib/queries";
import { PageHeader, PriorityBadge } from "@/components/ui";
import { AckButton } from "./ack-button";
import { AutoRefresh } from "./auto-refresh";

const time = (t: string) => new Date(t).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

async function AlertList() {
  const alerts = await getAlerts();
  if (alerts.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-line p-12 text-center">
        <BellOff className="mx-auto text-ink-soft" />
        <p className="mt-3 font-medium">No alerts yet</p>
        <p className="text-sm text-ink-soft">Alerts appear here as soon as a reading crosses a limit.</p>
      </div>
    );
  }
  const active = alerts.filter((a) => !a.resolvedAt);
  const cleared = alerts.filter((a) => a.resolvedAt);
  return (
    <div className="space-y-8">
      <Group title={`Active (${active.length})`} empty="No active alerts." items={active} />
      <Group title="Cleared" empty="No cleared alerts yet." items={cleared} />
    </div>
  );
}

function Group({ title, empty, items }: { title: string; empty: string; items: Awaited<ReturnType<typeof getAlerts>> }) {
  return (
    <section>
      <h2 className="mb-3 font-display text-lg font-semibold">{title}</h2>
      {items.length === 0 ? <p className="text-sm text-ink-soft">{empty}</p> : (
        <ul className="overflow-hidden rounded-xl border border-line">
          {items.map((a) => (
            <li key={a.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-line bg-white px-4 py-3 last:border-b-0">
              <PriorityBadge p={a.priority} />
              <div className="min-w-[12rem] flex-1">
                <p className="font-medium">{a.message}</p>
                <p className="text-xs text-ink-soft">
                  Raised at {time(a.raisedAt)}{a.resolvedAt && `, cleared at ${time(a.resolvedAt)}`}
                  {a.origin === "technical" ? ". Device issue" : a.origin === "uncertain" ? ". Uncertain reading" : ""}
                </p>
              </div>
              {a.acknowledgedAt
                ? <span className="text-xs text-ink-soft">Acknowledged by {a.acknowledgedBy}</span>
                : a.resolvedAt
                  ? <span className="text-xs text-ink-soft">Cleared without acknowledgement</span>
                  : <AckButton id={a.id} />}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export default function AlertsPage() {
  return (
    <>
      <PageHeader title="Alerts" description="Acknowledge an alert to tell the team you are handling it." />
      <Suspense fallback={<p className="text-ink-soft">Loading alerts…</p>}><AlertList /></Suspense>
      <AutoRefresh />
    </>
  );
}
