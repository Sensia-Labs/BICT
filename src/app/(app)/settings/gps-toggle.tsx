"use client";

import { useOptimistic, useTransition } from "react";
import { setGpsEnabled } from "@/app/actions";

export function GpsToggle({ enabled }: { enabled: boolean }) {
  const [on, setOn] = useOptimistic(enabled);
  const [, start] = useTransition();
  return (
    <label className="flex items-center justify-between">
      <span>
        <span className="block font-medium">GPS tracking</span>
        <span className="text-sm text-slate-500">Share the wearer&apos;s position with the dashboard</span>
      </span>
      <button role="switch" aria-checked={on}
        onClick={() => start(async () => { setOn(!on); await setGpsEnabled(!on); })}
        className={`relative h-6 w-11 rounded-full transition ${on ? "bg-teal-600" : "bg-slate-300"}`}>
        <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition ${on ? "left-5" : "left-0.5"}`} />
      </button>
    </label>
  );
}
