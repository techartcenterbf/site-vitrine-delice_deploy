import crypto from 'crypto';

/**
 * Simple in-memory sliding-window rate limiter.
 *
 * Suitable for a single-process server (which matches this app's deployment:
 * one Next.js standalone process behind Caddy). State lives in module scope and
 * is NOT shared across instances — if you scale horizontally, swap this for a
 * Redis/Upstash-backed limiter.
 *
 * Entries older than the window are pruned on every check to bound memory.
 */

type Bucket = {
  /** Timestamps (ms) of recent requests within the window. */
  hits: number[];
};

const buckets = new Map<string, Bucket>();

// Prune the global map periodically so abandoned keys don't leak forever.
const PRUNE_INTERVAL_MS = 5 * 60 * 1000; // 5 min
let lastPrune = Date.now();

function pruneGlobal(now: number, windowMs: number) {
  if (now - lastPrune < PRUNE_INTERVAL_MS) return;
  lastPrune = now;
  const cutoff = now - windowMs;
  for (const [key, bucket] of buckets) {
    bucket.hits = bucket.hits.filter((t) => t > cutoff);
    if (bucket.hits.length === 0) buckets.delete(key);
  }
}

export type RateLimitResult = {
  success: boolean;
  /** Remaining attempts in the current window. */
  remaining: number;
  /** Ms until the oldest hit in the window expires (when retry becomes possible). */
  retryAfterMs: number;
  /** Total limit for the window. */
  limit: number;
};

export type RateLimitOptions = {
  /** Unique scope, e.g. "login" vs "contact". */
  key: string;
  /** Identifier for the client (IP, etc.). */
  clientId: string;
  /** Max number of requests allowed in the window. */
  limit: number;
  /** Sliding window length in ms. */
  windowMs: number;
};

export function rateLimit(opts: RateLimitOptions): RateLimitResult {
  const now = Date.now();
  pruneGlobal(now, opts.windowMs);

  const bucketKey = `${opts.key}:${opts.clientId}`;
  let bucket = buckets.get(bucketKey);
  if (!bucket) {
    bucket = { hits: [] };
    buckets.set(bucketKey, bucket);
  }

  // Drop hits outside the window.
  const cutoff = now - opts.windowMs;
  bucket.hits = bucket.hits.filter((t) => t > cutoff);

  if (bucket.hits.length >= opts.limit) {
    const oldest = bucket.hits[0];
    return {
      success: false,
      remaining: 0,
      retryAfterMs: Math.max(0, oldest + opts.windowMs - now),
      limit: opts.limit,
    };
  }

  bucket.hits.push(now);
  return {
    success: true,
    remaining: Math.max(0, opts.limit - bucket.hits.length),
    retryAfterMs: 0,
    limit: opts.limit,
  };
}

/**
 * Extracts the client IP from a Request, trusting X-Forwarded-For (set by
 * Caddy via X-Real-IP / X-Forwarded-For). Falls back to a hashed user-agent
 * so that requests without a discernible IP still get *some* bucketing.
 */
export function getClientId(request: Request): string {
  const xff = request.headers.get('x-forwarded-for');
  if (xff) return xff.split(',')[0].trim();
  const xRealIp = request.headers.get('x-real-ip');
  if (xRealIp) return xRealIp.trim();
  const ua = request.headers.get('user-agent') ?? 'unknown';
  return 'ua:' + crypto.createHash('sha1').update(ua).digest('hex').slice(0, 16);
}

/** Convenience: format milliseconds as seconds (ceil) for Retry-After header. */
export function retryAfterSeconds(ms: number): number {
  return Math.ceil(ms / 1000);
}
