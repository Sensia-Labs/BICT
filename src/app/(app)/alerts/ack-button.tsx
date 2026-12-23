"use client";

import { useTransition } from "react";
import { acknowledgeAlert } from "@/app/actions";

export function AckButton({ id }: { id: number }) {
  const [pending, start] = useTransition();
  return (
    <button disabled={pending} onClick={() => start(() => acknowledgeAlert(id))}
      className="rounded-lg bg-brand px-3 py-1.5 text-sm font-medium text-white hover:bg-brand-deep disabled:opacity-50">
      {pending ? "Acknowledging…" : "Acknowledge"}
    </button>
  );
}
