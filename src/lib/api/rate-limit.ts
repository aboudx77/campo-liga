type Bucket = { count: number; resetAt: number };

/** Hard ceiling on tracked buckets so process memory stays strictly bounded. */
export const MAX_BUCKETS = 10_000;

/** Once the map is warm, expired buckets are swept on every insert. */
const PRUNE_THRESHOLD = 500;

/**
 * How many (oldest) entries a single insert may examine while pruning.
 * Insertion order tracks expiry order closely, so this keeps the per-request
 * cost O(1) instead of O(n) when an attacker rotates client keys.
 */
const PRUNE_BATCH = 256;

const globalBuckets = globalThis as typeof globalThis & {
  __campoLigaRateBuckets?: Map<string, Bucket>;
};

function buckets(): Map<string, Bucket> {
  if (!globalBuckets.__campoLigaRateBuckets) {
    globalBuckets.__campoLigaRateBuckets = new Map();
  }
  return globalBuckets.__campoLigaRateBuckets;
}

function pruneExpired(map: Map<string, Bucket>, now: number): void {
  let examined = 0;
  for (const [key, entry] of map) {
    if (examined >= PRUNE_BATCH) break;
    examined += 1;
    if (entry.resetAt <= now) map.delete(key);
  }
}

/**
 * Fixed-window limiter for auth and checkout mutations.
 * Process-local (showcase mode); the Supabase/edge deployment swaps in a
 * durable limiter without changing call sites.
 */
export function rateLimit(
  bucket: string,
  limit: number,
  windowMs: number,
): { allowed: boolean; retryAfterSeconds: number } {
  const now = Date.now();
  const map = buckets();
  const entry = map.get(bucket);

  if (!entry || entry.resetAt <= now) {
    if (!map.has(bucket)) {
      if (map.size >= PRUNE_THRESHOLD) pruneExpired(map, now);
      while (map.size >= MAX_BUCKETS) {
        const oldest = map.keys().next();
        if (oldest.done) break;
        map.delete(oldest.value);
      }
    }
    map.set(bucket, { count: 1, resetAt: now + windowMs });
    return { allowed: true, retryAfterSeconds: 0 };
  }

  if (entry.count >= limit) {
    return { allowed: false, retryAfterSeconds: Math.ceil((entry.resetAt - now) / 1000) };
  }

  entry.count += 1;
  return { allowed: true, retryAfterSeconds: 0 };
}

/** Test-only: drop every bucket so limiter state cannot leak between cases. */
export function resetRateLimitBucketsForTests(): void {
  buckets().clear();
}

/** Test-only: observe the tracked bucket count to assert the memory bound. */
export function rateLimitBucketCountForTests(): number {
  return buckets().size;
}

export function clientKey(request: Request): string {
  const headers = request.headers;
  const raw =
    headers.get("x-vercel-forwarded-for") ??
    headers.get("cf-connecting-ip") ??
    headers.get("x-real-ip") ??
    headers.get("x-forwarded-for")?.split(",")[0] ??
    "local";

  const trimmed = raw.trim();
  return (trimmed || "local").slice(0, 64);
}

export function tooManyRequests(retryAfterSeconds: number): Response {
  return Response.json(
    { error: { code: "RATE_LIMITED", message: "Too many attempts. Try again later." } },
    { status: 429, headers: { "retry-after": String(retryAfterSeconds) } },
  );
}
