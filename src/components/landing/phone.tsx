/** A modern phone frame drawn in CSS. Children render as the screen. */
export function Phone({ children, className = "", style, size = "md" }: { children: React.ReactNode; className?: string; style?: React.CSSProperties; size?: "sm" | "md" }) {
  const w = size === "sm" ? "w-[230px]" : "w-[270px]";
  const h = size === "sm" ? "h-[480px]" : "h-[560px]";
  return (
    <div className={`relative ${w} rounded-[46px] bg-[#0c1f1e] p-[10px] shadow-[0_50px_100px_-30px_rgba(4,40,36,.45),inset_0_0_0_1.5px_#2c4544] ${className}`} style={style}>
      <div className={`relative ${h} overflow-hidden rounded-[36px] bg-white text-left text-ink`}>
        <div className="absolute left-1/2 top-2.5 z-10 h-6 w-20 -translate-x-1/2 rounded-full bg-[#0c1f1e]" aria-hidden />
        <div className="flex h-9 items-end justify-between px-6 pb-1 text-[10px] font-semibold">
          <span className="tnum">9:41</span><span aria-hidden>●●●</span>
        </div>
        {children}
      </div>
    </div>
  );
}

/** Small floating glass card placed around the hero phone. */
export function Chip({ children, className = "", style }: { children: React.ReactNode; className?: string; style?: React.CSSProperties }) {
  return (
    <div className={`absolute z-20 rounded-2xl border border-white/70 bg-white/85 p-3 text-left text-ink shadow-[0_20px_40px_-16px_rgba(18,48,47,.35)] backdrop-blur-md ${className}`} style={style}>
      {children}
    </div>
  );
}
