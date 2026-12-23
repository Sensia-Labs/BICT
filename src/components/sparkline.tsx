/** Tiny trend line for metric cards. Nulls break the line. */
export function Sparkline({ values, color, height = 36, min, max }: { values: (number | null)[]; color: string; height?: number; min?: number; max?: number }) {
  const nums = values.filter((v): v is number => v !== null);
  if (nums.length < 2) return <div style={{ height }} />;
  const lo = min ?? Math.min(...nums), hi = max ?? Math.max(...nums);
  const span = hi - lo || 1;
  const w = 160;
  const pts = values.map((v, i) => (v === null ? null : [(i / (values.length - 1)) * w, height - 3 - ((v - lo) / span) * (height - 6)] as const));
  let d = "";
  pts.forEach((p, i) => { if (p) d += `${!pts[i - 1] ? "M" : "L"}${p[0].toFixed(1)} ${p[1].toFixed(1)}`; });
  const last = [...pts].reverse().find(Boolean);
  return (
    <svg viewBox={`0 0 ${w} ${height}`} preserveAspectRatio="none" className="w-full" style={{ height }} aria-hidden>
      <path d={d} fill="none" stroke={color} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
      {last && <circle cx={last[0]} cy={last[1]} r={3} fill={color} />}
    </svg>
  );
}
