import { createHash } from "node:crypto";

type MemoryBucket = {
  count: number;
  resetAt: number;
};

export type RateLimitOptions = {
  key: string;
  limit: number;
  windowMs: number;
};

export type RateLimitResult = {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
  backend: "redis" | "memory";
};

const MAX_MEMORY_BUCKETS = 10_000;

const globalForRateLimit = globalThis as unknown as {
  poliranRateLimitStore?: Map<string, MemoryBucket>;
};

function getMemoryStore(): Map<string, MemoryBucket> {
  if (!globalForRateLimit.poliranRateLimitStore) {
    globalForRateLimit.poliranRateLimitStore = new Map();
  }
  return globalForRateLimit.poliranRateLimitStore;
}

export function resetInMemoryRateLimitsForTest(): void {
  getMemoryStore().clear();
}

export function hashRateLimitKey(namespace: string, rawIdentifier: string): string {
  const digest = createHash("sha256")
    .update(`${namespace}:${rawIdentifier}`)
    .digest("hex")
    .slice(0, 32);
  return `rl:${namespace}:${digest}`;
}

export function getClientIp(request: Request): string {
  const realIp = request.headers.get("x-real-ip")?.trim();
  if (realIp) return realIp;

  const forwardedFor = request.headers.get("x-forwarded-for");
  if (forwardedFor) {
    const first = forwardedFor.split(",")[0]?.trim();
    if (first) return first;
  }

  return "unknown";
}

function pruneExpiredMemoryBuckets(
  store: Map<string, MemoryBucket>,
  now: number,
): void {
  if (store.size < MAX_MEMORY_BUCKETS) return;
  for (const [entryKey, bucket] of store.entries()) {
    if (bucket.resetAt <= now) {
      store.delete(entryKey);
    }
    if (store.size < MAX_MEMORY_BUCKETS * 0.8) break;
  }
  while (store.size >= MAX_MEMORY_BUCKETS) {
    const oldestKey = store.keys().next().value;
    if (!oldestKey) break;
    store.delete(oldestKey);
  }
}

function checkMemoryRateLimit({
  key,
  limit,
  windowMs,
}: RateLimitOptions): RateLimitResult {
  const now = Date.now();
  const store = getMemoryStore();
  pruneExpiredMemoryBuckets(store, now);

  const existing = store.get(key);
  if (!existing || existing.resetAt <= now) {
    store.set(key, { count: 1, resetAt: now + windowMs });
    return {
      allowed: true,
      remaining: Math.max(0, limit - 1),
      retryAfterSeconds: Math.ceil(windowMs / 1000),
      backend: "memory",
    };
  }

  const nextCount = existing.count + 1;
  existing.count = nextCount;
  const retryAfterSeconds = Math.max(
    1,
    Math.ceil((existing.resetAt - now) / 1000),
  );

  if (nextCount > limit) {
    return {
      allowed: false,
      remaining: 0,
      retryAfterSeconds,
      backend: "memory",
    };
  }

  return {
    allowed: true,
    remaining: Math.max(0, limit - nextCount),
    retryAfterSeconds,
    backend: "memory",
  };
}

async function checkUpstashRateLimit({
  key,
  limit,
  windowMs,
}: RateLimitOptions): Promise<RateLimitResult | null> {
  const restUrl = process.env.UPSTASH_REDIS_REST_URL?.replace(/\/$/, "");
  const restToken = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!restUrl || !restToken) return null;

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 2500);
    const response = await fetch(`${restUrl}/pipeline`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${restToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify([
        ["INCR", key],
        ["PTTL", key],
      ]),
      signal: controller.signal,
    });
    clearTimeout(timer);

    if (!response.ok) return null;
    const results = (await response.json()) as Array<{ result?: number }>;
    const count = Number(results?.[0]?.result ?? 0);
    let ttlMs = Number(results?.[1]?.result ?? -1);

    if (count === 1 || ttlMs < 0) {
      await fetch(`${restUrl}/pexpire/${encodeURIComponent(key)}/${windowMs}`, {
        method: "POST",
        headers: { Authorization: `Bearer ${restToken}` },
      });
      ttlMs = windowMs;
    }

    const retryAfterSeconds = Math.max(1, Math.ceil(ttlMs / 1000));
    return {
      allowed: count <= limit,
      remaining: Math.max(0, limit - count),
      retryAfterSeconds,
      backend: "redis",
    };
  } catch {
    return null;
  }
}

export async function checkRateLimit(
  options: RateLimitOptions,
): Promise<RateLimitResult> {
  const redisResult = await checkUpstashRateLimit(options);
  if (redisResult) return redisResult;
  return checkMemoryRateLimit(options);
}
