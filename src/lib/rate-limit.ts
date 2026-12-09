type Bucket = { count: number; resetAt: number };

const buckets = new Map<string, Bucket>();

const WINDOW_MS = 30 * 60 * 1000;
const MAX_REQUESTS = 5;

export type RateLimitResult = {
  ok: boolean;
  retryAfter: number;
};

/**
 * Best-effort limiter. The map lives in one server instance, so on Vercel
 * each isolate has its own counters and a cold start clears them.
 */
export function rateLimit(key: string): RateLimitResult {
  const now = Date.now();

  if (buckets.size > 5000) {
    for (const [bucketKey, bucket] of buckets) {
      if (bucket.resetAt <= now) buckets.delete(bucketKey);
    }
  }

  const current = buckets.get(key);

  if (!current || current.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + WINDOW_MS });
    return { ok: true, retryAfter: 0 };
  }

  if (current.count >= MAX_REQUESTS) {
    return {
      ok: false,
      retryAfter: Math.max(1, Math.ceil((current.resetAt - now) / 1000)),
    };
  }

  current.count += 1;
  return { ok: true, retryAfter: 0 };
}
