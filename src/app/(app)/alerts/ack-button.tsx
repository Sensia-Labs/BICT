"use client";

import { useTransition } from "react";
import { acknowledgeAlert } from "@/app/actions";

export function AckButton({ id }: { id: number }) {
  const [pending, start] = useTransition();
  return (
    <button disabled={pending} onClick={() => start(() => acknowledgeAlert(id))}
      className="rounded-lg border border-teal-600 px-3 py-1 text-sm font-medium text-teal-700 hover:bg-teal-50 disabled:opacity-50">
      {pending ? "…" : "Acknowledge"}
    </button>
  );
}
