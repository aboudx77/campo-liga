type Bucket = { count: number; resetAt: number };

const globalBuckets = globalThis as typeof globalThis & {
  __campoLigaRateBuckets?: Map<string, Bucket>;
};

function buckets(): Map<string, Bucket> {
  if (!globalBuckets.__campoLigaRateBuckets) {
    globalBuckets.__campoLigaRateBuckets = new Map();
  }
  return globalBuckets.__campoLigaRateBuckets;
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
    map.set(bucket, { count: 1, resetAt: now + windowMs });
    return { allowed: true, retryAfterSeconds: 0 };
  }

  if (entry.count >= limit) {
    return { allowed: false, retryAfterSeconds: Math.ceil((entry.resetAt - now) / 1000) };
  }

  entry.count += 1;
  return { allowed: true, retryAfterSeconds: 0 };
}

export function clientKey(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  return forwarded?.split(",")[0]?.trim() ?? request.headers.get("x-real-ip") ?? "local";
}

export function tooManyRequests(retryAfterSeconds: number): Response {
  return Response.json(
    { error: { code: "RATE_LIMITED", message: "Too many attempts. Try again later." } },
    { status: 429, headers: { "retry-after": String(retryAfterSeconds) } },
  );
}
