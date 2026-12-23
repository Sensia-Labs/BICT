"use client";

import { useEffect, useState } from "react";
import { HeartChart, TempChart } from "@/components/charts";
import { PageHeader, Panel as Card } from "@/components/ui";
import type { LivePayload } from "@/lib/types";

const RANGES = [{ m: 15, l: "15 min" }, { m: 60, l: "1 h" }, { m: 360, l: "6 h" }, { m: 1440, l: "24 h" }];

export default function HistoryPage() {
  const [minutes, setMinutes] = useState(15);
  const [data, setData] = useState<LivePayload["series"] | null>(null);

  useEffect(() => {
    let alive = true;
    fetch(`/api/history?minutes=${minutes}`, { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => alive && setData(d));
    return () => { alive = false; };
  }, [minutes]);

  return (
    <>
      <PageHeader title="History" description="Readings are kept for 24 hours.">
        <div role="group" aria-label="Time range" className="flex rounded-lg border border-line bg-paper p-1">
          {RANGES.map((r) => (
            <button key={r.m} aria-pressed={minutes === r.m} onClick={() => setMinutes(r.m)}
              className={`rounded-md px-3 py-1.5 text-sm ${minutes === r.m ? "bg-white font-medium text-ink shadow-sm" : "text-ink-soft hover:text-ink"}`}>
              {r.l}
            </button>
          ))}
        </div>
      </PageHeader>
      {!data ? <p className="text-ink-soft">Loading readings…</p> : (
        <div className="space-y-6">
          <Card title="Skin temperature by zone"><TempChart data={data} height={300} /></Card>
          <Card title="Heart rate"><HeartChart data={data} height={240} /></Card>
          <p className="text-xs text-ink-soft">{data.length} points shown.</p>
        </div>
      )}
    </>
  );
}
