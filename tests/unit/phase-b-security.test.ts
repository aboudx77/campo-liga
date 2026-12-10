import { randomUUID } from "node:crypto";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { z } from "zod";
import nextConfig from "../../next.config";
import { assertSameOrigin } from "@/lib/api/csrf";
import {
  MAX_BUCKETS,
  rateLimit,
  rateLimitBucketCountForTests,
  resetRateLimitBucketsForTests,
} from "@/lib/api/rate-limit";
import { apiError } from "@/lib/api/responses";
import { serializeJsonLd } from "@/lib/utils/json-ld";
import { PRODUCTS } from "@/lib/catalog/products";
import {
  authenticate,
  createOrder,
  getDemoUser,
  getShowcaseStore,
  resetShowcaseStore,
} from "@/lib/services/local/store";
import type { CustomerDetails } from "@/lib/services/types";
import { POST as loginPost } from "@/app/api/auth/login/route";
import { GET as trackGet } from "@/app/api/track/route";

const cookieMock = vi.hoisted(() => ({
  set: vi.fn(),
  delete: vi.fn(),
  get: vi.fn(),
}));

vi.mock("next/headers", () => ({
  cookies: async () => cookieMock,
}));

const CUSTOMER: CustomerDetails = {
  fullName: "Phase B Tester",
  phone: "+90 555 000 0001",
  email: "customer@campoliga.demo",
  city: "İstanbul",
  district: "Kadıköy",
  addressLine: "Phase B Sok. No: 1",
};

let ipCounter = 0;

beforeEach(() => {
  resetShowcaseStore();
  resetRateLimitBucketsForTests();
  cookieMock.set.mockClear();
  cookieMock.delete.mockClear();
});

describe("H-04 — HTTP security headers", () => {
  it("declares hardening headers for every route", async () => {
    const rules = await (
      nextConfig.headers as unknown as () => Promise<
        Array<{ source: string; headers: Array<{ key: string; value: string }> }>
      >
    )();
    const rule = rules.find((entry) => entry.source === "/(.*)");
    expect(rule).toBeTruthy();

    const headers = Object.fromEntries((rule?.headers ?? []).map((entry) => [entry.key, entry.value]));

    expect(headers["X-Frame-Options"]).toBe("DENY");
    expect(headers["X-Content-Type-Options"]).toBe("nosniff");
    expect(headers["Referrer-Policy"]).toBe("strict-origin-when-cross-origin");
    expect(headers["Permissions-Policy"]).toBe(
      "camera=(), microphone=(), geolocation=(), payment=(self)",
    );

    const csp = headers["Content-Security-Policy"];
    expect(csp).toContain("default-src 'self'");
    expect(csp).toContain("frame-ancestors 'none'");
    expect(csp).toContain("object-src 'none'");
    expect(csp).toContain("form-action 'self' https://checkout.stripe.com");
    expect(csp).toContain("connect-src 'self' https://api.stripe.com https://*.supabase.co");
  });
});

describe("H-05 — non-sequential tracking codes and track rate limit", () => {
  it("enforces 20 requests per minute on GET /api/track", async () => {
    const responses: Response[] = [];
    for (let index = 0; index < 21; index += 1) {
      responses.push(
        await trackGet(new Request("http://localhost/api/track?code=CL-2026-4821")),
      );
    }

    expect(responses.slice(0, 20).every((response) => response.status !== 429)).toBe(true);
    expect(responses[20]?.status).toBe(429);

    const body = (await responses[20]?.json()) as { error?: { code?: string } };
    expect(body.error?.code).toBe("RATE_LIMITED");
  });

  it("generates CL-YYYY-XXXX codes that are not a +1 sequence", () => {
    const user = getDemoUser("customer");
    const skus = PRODUCTS.flatMap((product) => product.variants)
      .filter((variant) => variant.stock >= 3)
      .slice(0, 8)
      .map((variant) => variant.sku);

    expect(skus).toHaveLength(8);

    const codes = skus.map((sku) =>
      createOrder({
        userId: user.id,
        items: [{ sku, quantity: 1 }],
        customer: CUSTOMER,
        idempotencyKey: randomUUID(),
      }).order.trackingCode,
    );

    for (const code of codes) {
      expect(code).toMatch(/^CL-\d{4}-\d{4}$/);
    }
    expect(new Set(codes).size).toBe(8);

    const sequence = codes.map((code) => Number(code.slice(-4)));
    const strictlySequential = sequence.every(
      (value, index) => index === 0 || value === (sequence[index - 1] ?? 0) + 1,
    );
    expect(strictlySequential).toBe(false);
  });
});

describe("H-06 — same-origin guard and bounded rate limiter", () => {
  it("rejects cross-origin and opaque origins with 403 CSRF_ORIGIN_MISMATCH", async () => {
    const evil = assertSameOrigin(
      new Request("http://localhost/api/auth/login", {
        method: "POST",
        headers: { origin: "https://evil.example" },
      }),
    );
    expect(evil?.status).toBe(403);
    await expect(evil?.json()).resolves.toEqual({
      error: { code: "CSRF_ORIGIN_MISMATCH", message: "Cross-origin request blocked." },
    });

    const opaque = assertSameOrigin(
      new Request("http://localhost/api/auth/login", {
        method: "POST",
        headers: { origin: "null" },
      }),
    );
    expect(opaque?.status).toBe(403);

    const badReferer = assertSameOrigin(
      new Request("http://localhost/api/auth/login", {
        method: "POST",
        headers: { referer: "https://evil.example/phish" },
      }),
    );
    expect(badReferer?.status).toBe(403);
  });

  it("allows same-origin, same-host and header-less requests", () => {
    expect(
      assertSameOrigin(
        new Request("http://localhost/api/auth/login", {
          method: "POST",
          headers: { origin: "http://localhost" },
        }),
      ),
    ).toBeNull();

    expect(
      assertSameOrigin(
        new Request("http://localhost/api/auth/login", {
          method: "POST",
          headers: { referer: "http://localhost/ar/login" },
        }),
      ),
    ).toBeNull();

    // Server-to-server / Playwright API requests carry no Origin or Referer.
    expect(
      assertSameOrigin(new Request("http://localhost/api/auth/login", { method: "POST" })),
    ).toBeNull();
  });

  it("prunes expired buckets instead of leaking memory", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-12-10T09:00:00.000Z"));
    try {
      for (let index = 0; index < 600; index += 1) {
        rateLimit(`prune:${index}`, 1, 1_000);
      }
      const before = rateLimitBucketCountForTests();
      expect(before).toBe(600);

      // Advance past the window: every tracked bucket is now expired.
      vi.advanceTimersByTime(5_000);
      rateLimit("prune:fresh", 1, 60_000);

      expect(rateLimitBucketCountForTests()).toBeLessThanOrEqual(before - 200);

      // The live bucket that triggered the sweep is still tracked.
      expect(rateLimit("prune:fresh", 1, 60_000).allowed).toBe(false);
    } finally {
      vi.useRealTimers();
    }
  });

  it("never tracks more than MAX_BUCKETS keys", () => {
    for (let index = 0; index < MAX_BUCKETS + 50; index += 1) {
      rateLimit(`bound:${index}`, 1, 60_000);
    }
    expect(rateLimitBucketCountForTests()).toBe(MAX_BUCKETS);

    // The oldest tracked key was evicted, so it starts a fresh window.
    expect(rateLimit("bound:0", 1, 60_000).allowed).toBe(true);
    expect(rateLimit("bound:0", 1, 60_000).allowed).toBe(false);
  });
});

describe("M-02 — salted scrypt password storage", () => {
  it("stores salted scrypt hashes, never plaintext", () => {
    const users = [...getShowcaseStore().users.values()];
    expect(users).toHaveLength(3);

    for (const user of users) {
      expect(typeof user.passwordHash).toBe("string");
      expect(user.passwordHash).not.toContain("demo1234");
      expect(user.passwordHash).toMatch(/^[0-9a-f]{32}:[0-9a-f]{128}$/);
      expect((user as unknown as Record<string, unknown>).password).toBeUndefined();
    }

    // Random per-user salt: identical passwords never share a hash.
    expect(new Set(users.map((user) => user.passwordHash)).size).toBe(3);
  });

  it("authenticates the right password and rejects a wrong one", () => {
    expect(authenticate("customer@campoliga.demo", "demo1234").role).toBe("customer");
    expect(authenticate("admin@campoliga.demo", "demo1234").role).toBe("admin");
    expect(() => authenticate("admin@campoliga.demo", "wrong-password")).toThrow();
  });
});

describe("M-04 — ZodError mapped to 400 VALIDATION", () => {
  it("returns 400 with code VALIDATION for a Zod failure", async () => {
    const parsed = z.object({ email: z.string().email() }).safeParse({ email: "nope" });
    expect(parsed.success).toBe(false);
    if (parsed.success) return;

    const response = apiError(parsed.error);
    expect(response.status).toBe(400);
    await expect(response.json()).resolves.toEqual({
      error: { code: "VALIDATION", message: "Invalid request payload." },
    });
  });

  it("POST /api/auth/login returns 400 (not 500) on a malformed payload", async () => {
    ipCounter += 1;
    const response = await loginPost(
      new Request("http://localhost/api/auth/login", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          "x-forwarded-for": `10.20.0.${ipCounter}`,
        },
        body: JSON.stringify({ email: "not-an-email", password: "" }),
      }),
    );

    expect(response.status).toBe(400);
    const body = (await response.json()) as { error?: { code?: string } };
    expect(body.error?.code).toBe("VALIDATION");
    expect(cookieMock.set).not.toHaveBeenCalled();
  });
});

describe("M-06 — JSON-LD script escaping", () => {
  it("escapes `</script>` so JSON-LD cannot break out of the tag", () => {
    const payload = {
      "@type": "Product",
      name: "</script><script>alert(1)</script>",
      note: "2 < 3",
    };

    const serialized = serializeJsonLd(payload);
    expect(serialized).not.toContain("</script>");
    expect(serialized).toContain("\\u003c/script>");
    expect(serialized).not.toContain("<");
    expect(JSON.parse(serialized)).toEqual(payload);
  });
});
