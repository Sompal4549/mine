/**
 * Rate limiter with a pluggable store interface.
 *
 * Default: in-memory fixed-window (safe for single-instance / dev).
 * Production: set REDIS_URL + REDIS_TOKEN to use Upstash / Redis.
 *   npm install @upstash/redis
 *   export REDIS_URL=...
 *   export REDIS_TOKEN=...
 *
 * The in-memory fallback is per-server-instance; on serverless platforms each
 * instance throttles independently. For strict global limits, enable Redis.
 */

interface Bucket {
  count: number;
  resetAt: number;
}

const MAX_BUCKETS = 5000;
const inMemoryBuckets = new Map<string, Bucket>();

let redisClient: import("@upstash/redis").Redis | null | undefined;
const REDIS_URL = process.env.REDIS_URL;
const REDIS_TOKEN = process.env.REDIS_TOKEN;

async function initRedis() {
  if (redisClient !== undefined) return redisClient;
  if (!REDIS_URL || !REDIS_TOKEN) return null;
  try {
    const { Redis } = await import("@upstash/redis");
    redisClient = new Redis({ url: REDIS_URL, token: REDIS_TOKEN });
    return redisClient;
  } catch (err) {
    console.error("Failed to initialize Upstash Redis:", err);
    redisClient = null;
    return null;
  }
}

function pruneInMemory(now: number) {
  if (inMemoryBuckets.size <= MAX_BUCKETS) return;
  for (const [key, bucket] of inMemoryBuckets) {
    if (bucket.resetAt <= now) inMemoryBuckets.delete(key);
  }
}

export interface RateLimitResult {
  success: boolean;
  remaining: number;
  retryAfterSeconds: number;
}

async function checkRateLimitRedis(
  key: string,
  limit: number,
  windowMs: number
): Promise<RateLimitResult> {
  const client = await initRedis();
  if (!client) throw new Error("Redis client not initialized");
  const windowKey = `ratelimit:${key}`;
  const ttlSeconds = Math.ceil(windowMs / 1000);

  const current = await client.incr(windowKey);
  if (current === 1) {
    await client.expire(windowKey, ttlSeconds);
  }

  if (current > limit) {
    const ttl = (await client.ttl(windowKey)) ?? ttlSeconds;
    return {
      success: false,
      remaining: 0,
      retryAfterSeconds: Math.max(1, ttl > 0 ? ttl : ttlSeconds),
    };
  }

  return {
    success: true,
    remaining: limit - current,
    retryAfterSeconds: Math.max(1, ttlSeconds),
  };
}

function checkRateLimitInMemory(
  key: string,
  limit: number,
  windowMs: number
): RateLimitResult {
  const now = Date.now();
  pruneInMemory(now);

  const existing = inMemoryBuckets.get(key);
  if (!existing || existing.resetAt <= now) {
    inMemoryBuckets.set(key, { count: 1, resetAt: now + windowMs });
    return { success: true, remaining: limit - 1, retryAfterSeconds: Math.ceil(windowMs / 1000) };
  }

  if (existing.count >= limit) {
    return {
      success: false,
      remaining: 0,
      retryAfterSeconds: Math.max(1, Math.ceil((existing.resetAt - now) / 1000)),
    };
  }

  existing.count += 1;
  return {
    success: true,
    remaining: limit - existing.count,
    retryAfterSeconds: Math.ceil((existing.resetAt - now) / 1000),
  };
}

/**
 * Check and increment a rate limit bucket.
 * @param key    Unique identifier, e.g. `contact:1.2.3.4`
 * @param limit  Max requests per window
 * @param windowMs Window length in milliseconds
 */
export async function checkRateLimit(
  key: string,
  limit: number,
  windowMs: number
): Promise<RateLimitResult> {
  if (REDIS_URL && REDIS_TOKEN) {
    try {
      return await checkRateLimitRedis(key, limit, windowMs);
    } catch (err) {
      console.error("Redis rate limit failed, falling back to in-memory:", err);
    }
  }
  return checkRateLimitInMemory(key, limit, windowMs);
}

/** Best-effort client IP extraction from request headers. */
export function clientIp(headers: Headers): string {
  const forwarded = headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  return headers.get("x-real-ip") || "unknown";
}

/**
 * Returns the active rate-limit store for observability.
 */
export function rateLimitStore(): "redis" | "memory" {
  return (REDIS_URL && REDIS_TOKEN) ? "redis" : "memory";
}
