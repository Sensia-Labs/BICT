import "server-only";

/*
 * Small in-memory fixed-window rate limiter.
 *
 * Good enough for a single app instance (our case). If the app is ever run as
 * several instances behind a load balancer, move this to a shared store such as
 * Redis so the limit is counted across all of them.
 */

type Hit = { count: number; resetAt: number };
const buckets = new Map<string, Hit>();

export type RateResult = { ok: boolean; retryAfterS: number };

export function rateLimit(key: string, limit: number, windowS: number): RateResult {
  const now = Date.now();
  const hit = buckets.get(key);
  if (!hit || hit.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowS * 1000 });
    return { ok: true, retryAfterS: 0 };
  }
  hit.count++;
  if (hit.count > limit) return { ok: false, retryAfterS: Math.ceil((hit.resetAt - now) / 1000) };
  return { ok: true, retryAfterS: 0 };
}

/** Clears a bucket, e.g. after a successful sign-in. */
export function rateLimitReset(key: string) {
  buckets.delete(key);
}

// Forget stale buckets so the map cannot grow without bound.
const sweep = setInterval(() => {
  const now = Date.now();
  for (const [k, v] of buckets) if (v.resetAt <= now) buckets.delete(k);
}, 60_000);
sweep.unref?.();
