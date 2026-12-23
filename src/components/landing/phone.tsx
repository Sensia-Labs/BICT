import { Activity, Bell, LineChart, Settings } from "lucide-react";

type Finish = "titanium" | "black";

/**
 * Photorealistic phone mockup drawn in CSS: brushed-metal frame with side
 * buttons, black bezel, Dynamic Island, status bar, tab bar, home indicator
 * and a glass reflection over the screen.
 */
export function Phone({
  children, className = "", style, size = "md", finish = "titanium", tab = "live",
}: {
  children: React.ReactNode; className?: string; style?: React.CSSProperties;
  size?: "sm" | "md"; finish?: Finish; tab?: "live" | "alerts" | "history" | "settings";
}) {
  const w = size === "sm" ? 232 : 272;
  const h = Math.round(w * 2.07);
  const frame = finish === "titanium"
    ? "linear-gradient(135deg,#d9d6d0 0%,#8f8b84 18%,#efece6 34%,#7d7a74 52%,#cfcbc4 70%,#8a867f 86%,#e4e1db 100%)"
    : "linear-gradient(135deg,#4a4d52 0%,#1c1e21 20%,#5a5d62 38%,#16181a 58%,#3e4146 78%,#1a1c1f 100%)";
  const btn = finish === "titanium" ? "#a29e97" : "#2b2d31";

  return (
    <div className={`relative ${className}`} style={{ width: w, height: h, ...style }}>
      {/* Side buttons */}
      <span className="absolute -left-[3px] top-[17%] h-[5%] w-[4px] rounded-l-sm" style={{ background: btn }} aria-hidden />
      <span className="absolute -left-[3px] top-[25%] h-[9%] w-[4px] rounded-l-sm" style={{ background: btn }} aria-hidden />
      <span className="absolute -left-[3px] top-[36%] h-[9%] w-[4px] rounded-l-sm" style={{ background: btn }} aria-hidden />
      <span className="absolute -right-[3px] top-[28%] h-[13%] w-[4px] rounded-r-sm" style={{ background: btn }} aria-hidden />

      {/* Metal frame */}
      <div className="absolute inset-0 rounded-[17%/8.2%] p-[3.2px] shadow-[0_60px_90px_-30px_rgba(10,24,60,.55),0_25px_40px_-20px_rgba(10,24,60,.35)]" style={{ background: frame }}>
        {/* Black bezel */}
        <div className="relative h-full w-full rounded-[16%/7.8%] bg-black p-[3.5%] shadow-[inset_0_0_0_1px_rgba(255,255,255,.08)]">
          {/* Screen */}
          <div className="relative flex h-full w-full flex-col overflow-hidden rounded-[13.5%/6.5%] bg-white text-left text-ink">
            <StatusBar />
            <div className="absolute left-1/2 top-[1.6%] z-20 h-[4%] w-[28%] -translate-x-1/2 rounded-full bg-black" aria-hidden>
              <span className="absolute right-[14%] top-1/2 h-[38%] aspect-square -translate-y-1/2 rounded-full bg-[radial-gradient(circle_at_35%_35%,#2a3a5a,#05070a_70%)]" />
            </div>
            <div className="min-h-0 flex-1 overflow-hidden">{children}</div>
            <TabBar active={tab} />
            {/* Glass reflection */}
            <div className="pointer-events-none absolute inset-0 z-30 bg-[linear-gradient(115deg,rgba(255,255,255,.28)_0%,rgba(255,255,255,.06)_28%,transparent_42%)]" aria-hidden />
          </div>
        </div>
      </div>
    </div>
  );
}

function StatusBar() {
  return (
    <div className="flex h-[6.4%] min-h-[30px] shrink-0 items-center justify-between px-[8%] pt-[2%] text-[10.5px] font-semibold">
      <span className="w-[22%] text-center tnum">9:41</span>
      <span className="flex scale-[.82] items-center gap-[3px] origin-right" aria-hidden>
        <svg width="16" height="10" viewBox="0 0 16 10"><rect x="0" y="7" width="3" height="3" rx=".6" fill="currentColor" /><rect x="4.3" y="5" width="3" height="5" rx=".6" fill="currentColor" /><rect x="8.6" y="2.6" width="3" height="7.4" rx=".6" fill="currentColor" /><rect x="12.9" y="0" width="3" height="10" rx=".6" fill="currentColor" /></svg>
        <svg width="14" height="10" viewBox="0 0 14 10"><path d="M7 9.6 4.9 7.4a3 3 0 0 1 4.2 0Z M2.8 5.3a6 6 0 0 1 8.4 0l-1.1 1.1a4.4 4.4 0 0 0-6.2 0Z M.6 3.1a9.1 9.1 0 0 1 12.8 0l-1.1 1.1a7.5 7.5 0 0 0-10.6 0Z" fill="currentColor" /></svg>
        <svg width="24" height="11" viewBox="0 0 24 11"><rect x=".5" y=".5" width="20" height="10" rx="3" fill="none" stroke="currentColor" opacity=".4" /><rect x="2" y="2" width="15" height="7" rx="1.8" fill="currentColor" /><path d="M22 3.8v3.4a1.8 1.8 0 0 0 0-3.4Z" fill="currentColor" opacity=".45" /></svg>
      </span>
    </div>
  );
}

function TabBar({ active }: { active: string }) {
  const tabs = [
    { k: "live", l: "Live", I: Activity },
    { k: "alerts", l: "Alerts", I: Bell },
    { k: "history", l: "History", I: LineChart },
    { k: "settings", l: "Settings", I: Settings },
  ];
  return (
    <div className="relative shrink-0 border-t border-line bg-white/95 px-[6%] pb-[7%] pt-2">
      <div className="flex justify-between">
        {tabs.map(({ k, l, I }) => (
          <span key={k} className={`flex flex-col items-center gap-0.5 text-[9px] font-medium ${k === active ? "text-brand" : "text-ink-soft/70"}`}>
            <I size={16} strokeWidth={k === active ? 2.4 : 1.8} />{l}
          </span>
        ))}
      </div>
      <span className="absolute bottom-[22%] left-1/2 h-[4px] w-[36%] -translate-x-1/2 rounded-full bg-ink" aria-hidden />
    </div>
  );
}

/** Small floating glass card placed around the hero phone. */
export function Chip({ children, className = "", style }: { children: React.ReactNode; className?: string; style?: React.CSSProperties }) {
  return (
    <div className={`absolute z-20 rounded-2xl border border-white/70 bg-white/85 p-3 text-left text-ink shadow-[0_20px_40px_-16px_rgba(12,26,58,.35)] backdrop-blur-md ${className}`} style={style}>
      {children}
    </div>
  );
}
