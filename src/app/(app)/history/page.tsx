"use client";

import { useEffect, useState } from "react";
import { HeartChart, TempChart } from "@/components/charts";
import { Card } from "@/components/ui";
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
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold">History</h1>
        <div className="flex rounded-lg border border-slate-200 bg-white p-1">
          {RANGES.map((r) => (
            <button key={r.m} onClick={() => setMinutes(r.m)}
              className={`rounded-md px-3 py-1.5 text-sm ${minutes === r.m ? "bg-teal-600 text-white" : "text-slate-600 hover:bg-slate-100"}`}>
              {r.l}
            </button>
          ))}
        </div>
      </div>
      {!data ? <p className="text-slate-500">Loading…</p> : (
        <div className="space-y-6">
          <Card title="Skin temperature by zone"><TempChart data={data} height={300} /></Card>
          <Card title="Heart rate"><HeartChart data={data} height={240} /></Card>
          <p className="text-xs text-slate-500">{data.length} points shown. Readings are kept for 24 hours.</p>
        </div>
      )}
    </>
  );
}
