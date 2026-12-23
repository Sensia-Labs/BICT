import type { AlertPriority } from "@/lib/types";

export function Panel({ title, action, children, className = "" }: { title?: string; action?: React.ReactNode; children: React.ReactNode; className?: string }) {
  return (
    <section className={`rounded-xl border border-line bg-white p-5 ${className}`}>
      {(title || action) && (
        <div className="mb-4 flex items-center justify-between gap-3">
          {title && <h2 className="font-display text-base font-semibold">{title}</h2>}
          {action}
        </div>
      )}
      {children}
    </section>
  );
}
export const Card = Panel;

export function PageHeader({ title, description, children }: { title: string; description?: string; children?: React.ReactNode }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="font-display text-3xl font-semibold">{title}</h1>
        {description && <p className="mt-1 text-ink-soft">{description}</p>}
      </div>
      {children}
    </div>
  );
}

const tone: Record<AlertPriority, string> = {
  priority: "bg-hot/10 text-hot",
  warning: "bg-warm/15 text-[#a5600c]",
  info: "bg-cold/10 text-cold",
};
const label: Record<AlertPriority, string> = { priority: "Urgent", warning: "Warning", info: "Info" };

export function PriorityBadge({ p }: { p: AlertPriority }) {
  return <span className={`inline-flex shrink-0 rounded-md px-2 py-0.5 text-xs font-semibold ${tone[p]}`}>{label[p]}</span>;
}

export function LiveIndicator({ ok = true, at }: { ok?: boolean; at?: string }) {
  return (
    <span className="inline-flex items-center gap-2 rounded-full border border-line px-3 py-1 text-sm text-ink-soft">
      <span className={`live-dot h-2 w-2 rounded-full ${ok ? "bg-teal" : "bg-hot"}`} />
      {ok ? "Live" : "Reconnecting"}{at && <span className="tnum">· {new Date(at).toLocaleTimeString()}</span>}
    </span>
  );
}

export function SimBanner() {
  return (
    <p className="mb-6 rounded-lg bg-warm/10 px-4 py-2.5 text-sm text-[#8a520f]">
      You are looking at simulated data. Alert limits are placeholders until health professionals validate them.
    </p>
  );
}
