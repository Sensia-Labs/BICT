"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import type { LivePayload } from "@/lib/types";

/** Polls the live endpoint every 2 s. */
export function useLive() {
  const router = useRouter();
  const [data, setData] = useState<LivePayload | null>(null);
  const [error, setError] = useState(false);
  useEffect(() => {
    let alive = true;
    const load = async () => {
      try {
        const res = await fetch("/api/live", { cache: "no-store" });
        if (res.status === 401) { router.replace("/login"); return; }
        const json = (await res.json()) as LivePayload;
        if (alive) { setData(json); setError(false); }
      } catch {
        if (alive) setError(true);
      }
    };
    load();
    const id = setInterval(load, 2000);
    return () => { alive = false; clearInterval(id); };
  }, [router]);
  return { data, error };
}
