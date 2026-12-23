import Link from "next/link";

/** Wordmark: a small thermal bar under the letters. */
export function Brand({ href = "/", light = false }: { href?: string; light?: boolean }) {
  return (
    <Link href={href} className="inline-flex w-fit flex-col gap-1 self-start">
      <span className={`font-display text-xl font-bold leading-none ${light ? "text-white" : "text-ink"}`}>B-ICT</span>
      <span className="thermal h-1 w-full rounded-full" aria-hidden />
    </Link>
  );
}
