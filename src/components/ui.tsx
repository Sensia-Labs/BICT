import type { AlertPriority } from "@/lib/types";

export function Card({ title, children, className = "" }: { title?: string; children: React.ReactNode; className?: string }) {
  return (
    <section className={`rounded-2xl border border-slate-200 bg-white p-5 shadow-sm ${className}`}>
      {title && <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-500">{title}</h2>}
      {children}
    </section>
  );
}

const tone: Record<AlertPriority, string> = {
  priority: "bg-red-50 text-red-700 ring-red-200",
  warning: "bg-amber-50 text-amber-700 ring-amber-200",
  info: "bg-sky-50 text-sky-700 ring-sky-200",
};

export function PriorityBadge({ p }: { p: AlertPriority }) {
  return <span className={`rounded-full px-2 py-0.5 text-xs font-medium ring-1 ${tone[p]}`}>{p}</span>;
}

export function SimBanner() {
  return (
    <div className="mb-6 rounded-xl border border-amber-200 bg-amber-50 px-4 py-2 text-sm text-amber-800">
      Simulated data. The thresholds are placeholders and have not been validated by health professionals.
    </div>
  );
}
