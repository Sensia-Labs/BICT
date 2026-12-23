"use client";

import { useEffect, useState } from "react";
import { Download } from "lucide-react";
import { HeartChart, TempChart, ZONE_META } from "@/components/charts";
import { PageHeader, Panel } from "@/components/ui";
import type { HistoryEvent, HistoryReport } from "@/lib/queries";
import { THRESHOLDS as T } from "@/lib/thresholds";

const RANGES = [{ m: 60, l: "Last hour" }, { m: 360, l: "6 hours" }, { m: 720, l: "12 hours" }, { m: 1440, l: "24 hours" }];

const fmtTime = (t: string) => new Date(t).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
const fmtDur = (min: number) => (min < 60 ? `${min} min` : `${Math.floor(min / 60)} h ${String(min % 60).padStart(2, "0")}`);

export default function HistoryPage() {
  const [minutes, setMinutes] = useState(60);
  const [report, setReport] = useState<HistoryReport | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let alive = true;
    fetch(`/api/history?minutes=${minutes}`, { cache: "no-store" })
      .then((r) => { if (!r.ok) throw new Error(); return r.json(); })
      .then((d) => { if (alive) { setReport(d); setFailed(false); } })
      .catch(() => { if (alive) setFailed(true); });
    return () => { alive = false; };
  }, [minutes]);

  const range = RANGES.find((r) => r.m === minutes)!;

  return (
    <>
      <PageHeader title="History" description={report ? `${fmtTime(report.from)} to ${fmtTime(report.to)}, ${report.readings.toLocaleString()} readings` : "Readings from the garment, kept for 24 hours."}>
        <div className="flex flex-wrap items-center gap-2">
          <div role="group" aria-label="Time range" className="flex rounded-lg border border-line bg-paper p-1">
            {RANGES.map((r) => (
              <button key={r.m} aria-pressed={minutes === r.m} onClick={() => setMinutes(r.m)}
                className={`rounded-md px-3 py-1.5 text-sm ${minutes === r.m ? "bg-white font-medium text-ink shadow-sm" : "text-ink-soft hover:text-ink"}`}>
                {r.l}
              </button>
            ))}
          </div>
          <a href={`/api/history/export?minutes=${minutes}`}
            className="inline-flex items-center gap-2 rounded-lg border border-line bg-white px-3 py-2 text-sm font-medium hover:border-ink">
            <Download size={15} />Export CSV
          </a>
        </div>
      </PageHeader>

      {failed && <p className="mb-4 rounded-lg bg-hot/10 px-4 py-2.5 text-sm text-hot">The history could not be loaded. Check the connection and pick the range again.</p>}

      {!report ? (
        <div className="space-y-6">{[0, 1, 2].map((i) => <div key={i} className="h-64 animate-pulse rounded-2xl bg-paper" />)}</div>
      ) : report.readings === 0 ? (
        <div className="rounded-2xl border border-dashed border-line p-12 text-center">
          <p className="font-medium">No readings in this period</p>
          <p className="text-sm text-ink-soft">Pick a longer range, or check that the garment is switched on.</p>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Summary table */}
          <Panel title={`Summary, ${range.l.toLowerCase()}`}>
            <div className="-mx-5 overflow-x-auto">
              <table className="w-full min-w-[720px] text-sm">
                <thead>
                  <tr className="border-y border-line bg-paper text-left text-xs text-ink-soft">
                    <th className="px-5 py-2.5 font-medium">Zone</th>
                    <th className="px-3 py-2.5 text-right font-medium">Min</th>
                    <th className="px-3 py-2.5 text-right font-medium">Average</th>
                    <th className="px-3 py-2.5 text-right font-medium">Max</th>
                    <th className="w-56 px-3 py-2.5 font-medium">Time in range</th>
                    <th className="px-3 py-2.5 text-right font-medium">Too cold</th>
                    <th className="px-3 py-2.5 text-right font-medium">Too warm</th>
                    <th className="px-5 py-2.5 text-right font-medium">No reading</th>
                  </tr>
                </thead>
                <tbody className="tnum">
                  {report.zones.map((z) => (
                    <tr key={z.id} className="border-b border-line last:border-b-0">
                      <td className="px-5 py-3">
                        <span className="flex items-center gap-2">
                          <span className="h-2.5 w-2.5 rounded-full" style={{ background: ZONE_META[z.id as keyof typeof ZONE_META].color }} />
                          <span className="text-ink-soft">{z.id}</span> {z.name}
                        </span>
                      </td>
                      <td className={`px-3 py-3 text-right ${z.min !== null && z.min < T.skinTempLowC ? "font-semibold text-cold" : ""}`}>{z.min?.toFixed(1) ?? "--"} °C</td>
                      <td className="px-3 py-3 text-right font-semibold">{z.avg?.toFixed(1) ?? "--"} °C</td>
                      <td className={`px-3 py-3 text-right ${z.max !== null && z.max > T.skinTempHighC ? "font-semibold text-hot" : ""}`}>{z.max?.toFixed(1) ?? "--"} °C</td>
                      <td className="px-3 py-3">
                        <div className="flex items-center gap-3">
                          <div className="h-2 flex-1 overflow-hidden rounded-full bg-paper">
                            <div className={`h-full rounded-full ${(z.inRangePct ?? 0) >= 90 ? "bg-teal" : (z.inRangePct ?? 0) >= 70 ? "bg-warm" : "bg-hot"}`} style={{ width: `${z.inRangePct ?? 0}%` }} />
                          </div>
                          <span className="w-10 text-right">{z.inRangePct ?? "--"}%</span>
                        </div>
                      </td>
                      <td className="px-3 py-3 text-right text-ink-soft">{z.coldMin ? fmtDur(z.coldMin) : "–"}</td>
                      <td className="px-3 py-3 text-right text-ink-soft">{z.warmMin ? fmtDur(z.warmMin) : "–"}</td>
                      <td className="px-5 py-3 text-right text-ink-soft">{z.missingPct ? `${z.missingPct}%` : "–"}</td>
                    </tr>
                  ))}
                  <tr className="border-t-2 border-line bg-paper/50">
                    <td className="px-5 py-3"><span className="flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full bg-hot" />Heart rate</span></td>
                    <td className="px-3 py-3 text-right">{report.hr.min ?? "--"} bpm</td>
                    <td className="px-3 py-3 text-right font-semibold">{report.hr.avg ?? "--"} bpm</td>
                    <td className="px-3 py-3 text-right">{report.hr.max ?? "--"} bpm</td>
                    <td className="px-3 py-3 text-ink-soft" colSpan={4}>Readable signal {report.hr.goodSignalPct}% of the time</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </Panel>

          <div className="grid gap-6 2xl:grid-cols-[1.4fr_1fr]">
            <div className="space-y-6">
              <Panel title="Skin temperature"><TempChart data={report.series} height={300} /></Panel>
              <Panel title="Heart rate"><HeartChart data={report.series} height={220} /></Panel>
            </div>
            <Panel title={`Events (${report.events.length})`}>
              <EventLog events={report.events} />
            </Panel>
          </div>
        </div>
      )}
    </>
  );
}

const KIND: Record<HistoryEvent["kind"], { label: string; dot: string }> = {
  raised: { label: "Alert raised", dot: "bg-hot" },
  acknowledged: { label: "Acknowledged", dot: "bg-brand" },
  cleared: { label: "Cleared", dot: "bg-teal" },
};

/** Timeline of alert events, newest first, grouped by hour. */
function EventLog({ events }: { events: HistoryEvent[] }) {
  if (events.length === 0) return <p className="text-sm text-ink-soft">No alerts in this period.</p>;
  const groups = new Map<string, HistoryEvent[]>();
  for (const e of events) {
    const d = new Date(e.t);
    const key = `${d.toLocaleDateString([], { weekday: "short", day: "numeric", month: "short" })}, ${String(d.getHours()).padStart(2, "0")}:00`;
    groups.set(key, [...(groups.get(key) ?? []), e]);
  }
  return (
    <div className="max-h-[640px] space-y-5 overflow-y-auto pr-1">
      {[...groups].map(([hour, list]) => (
        <section key={hour}>
          <h3 className="sticky top-0 bg-white pb-2 text-xs font-medium text-ink-soft">{hour}</h3>
          <ol className="relative ml-1 border-l border-line">
            {list.map((e, i) => (
              <li key={i} className="relative pb-3 pl-5 last:pb-0">
                <span className={`absolute -left-[5px] top-1.5 h-2.5 w-2.5 rounded-full ring-2 ring-white ${KIND[e.kind].dot}`} />
                <p className="text-sm leading-snug">
                  <span className="mr-2 text-ink-soft tnum">{new Date(e.t).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" })}</span>
                  <span className="font-medium">{KIND[e.kind].label}</span>
                  {e.kind === "acknowledged" && e.by && <span className="text-ink-soft"> by {e.by}</span>}
                </p>
                <p className="text-sm text-ink-soft">{e.message}</p>
              </li>
            ))}
          </ol>
        </section>
      ))}
    </div>
  );
}
