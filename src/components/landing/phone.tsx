/** A modern phone frame drawn in CSS. Children render as the screen. */
export function Phone({ children, className = "", style }: { children: React.ReactNode; className?: string; style?: React.CSSProperties }) {
  return (
    <div className={`relative w-[260px] rounded-[44px] bg-[#0c1f1e] p-[10px] shadow-[0_40px_80px_-20px_rgba(4,24,22,.55),inset_0_0_0_1.5px_#2c4544] ${className}`} style={style}>
      <div className="relative h-[540px] overflow-hidden rounded-[34px] bg-white text-left text-ink">
        <div className="absolute left-1/2 top-2.5 z-10 h-6 w-20 -translate-x-1/2 rounded-full bg-[#0c1f1e]" aria-hidden />
        <div className="flex h-9 items-end justify-between px-6 pb-1 text-[10px] font-semibold text-ink">
          <span className="tnum">9:41</span><span aria-hidden>●●●</span>
        </div>
        {children}
      </div>
    </div>
  );
}
