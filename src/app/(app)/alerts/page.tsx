import { Suspense } from "react";
import { getAlerts } from "@/lib/queries";
import { Card, PriorityBadge } from "@/components/ui";
import { AckButton } from "./ack-button";
import { AutoRefresh } from "./auto-refresh";

async function AlertList() {
  const alerts = await getAlerts();
  if (alerts.length === 0) return <p className="text-slate-500">No alerts yet.</p>;
  return (
    <ul className="divide-y divide-slate-100">
      {alerts.map((a) => (
        <li key={a.id} className="flex flex-wrap items-center gap-3 py-3">
          <PriorityBadge p={a.priority} />
          <div className="min-w-0 flex-1">
            <p className="text-sm font-medium">{a.message}</p>
            <p className="text-xs text-slate-500">
              {a.category} · {a.origin} · raised {new Date(a.raisedAt).toLocaleTimeString()}
              {a.resolvedAt ? ` · cleared ${new Date(a.resolvedAt).toLocaleTimeString()}` : " · active"}
            </p>
          </div>
          {a.acknowledgedAt
            ? <span className="text-xs text-slate-500">Acknowledged by {a.acknowledgedBy}</span>
            : <AckButton id={a.id} />}
        </li>
      ))}
    </ul>
  );
}

export default function AlertsPage() {
  return (
    <>
      <h1 className="mb-6 text-2xl font-semibold">Alerts</h1>
      <Card>
        <Suspense fallback={<p className="text-slate-500">Loading…</p>}><AlertList /></Suspense>
      </Card>
      <AutoRefresh />
    </>
  );
}
