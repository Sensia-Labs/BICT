import Link from "next/link";

/** The bict mark: a soft four-lobed shape with a smile. */
export function BrandMark({ size = 32, fill = "#faf2da", smile = "#0c1a3a", className = "" }: { size?: number; fill?: string; smile?: string; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" className={className} aria-hidden>
      <path fill={fill} d="M36 0C41 0 45 7 50 7S59 0 64 0C78 0 100 22 100 36C100 41 93 45 93 50S100 59 100 64C100 78 78 100 64 100C59 100 55 93 50 93S41 100 36 100C22 100 0 78 0 64C0 59 7 55 7 50S0 41 0 36C0 22 22 0 36 0Z" />
      <path d="M38 52a12 12 0 0 0 24 0" fill="none" stroke={smile} strokeWidth="4.5" strokeLinecap="round" />
    </svg>
  );
}

/** Logo: mark plus the lowercase "bict" wordmark. On light backgrounds the mark sits on an indigo tile. */
export function Brand({ href = "/", light = false, size = "md" }: { href?: string; light?: boolean; size?: "md" | "lg" }) {
  const s = size === "lg" ? 34 : 28;
  return (
    <Link href={href} className="inline-flex w-fit items-center gap-2 self-start" aria-label="bict home">
      {light ? (
        <BrandMark size={s} />
      ) : (
        <span className="flex items-center justify-center rounded-[10px] bg-brand" style={{ width: s + 6, height: s + 6 }}>
          <BrandMark size={s - 6} />
        </span>
      )}
      <span className={`font-display font-bold leading-none tracking-tight ${size === "lg" ? "text-3xl" : "text-2xl"} ${light ? "text-cream" : "text-ink"}`}>bict</span>
    </Link>
  );
}
