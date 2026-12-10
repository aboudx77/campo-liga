import { randomUUID, createHmac } from "node:crypto";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type Stripe from "stripe";
import { PRODUCTS } from "@/lib/catalog/products";
import type { ProductVariant } from "@/lib/catalog/types";
import { sanitizeReturnTo } from "@/lib/auth/return-to";
import {
  SESSION_MAX_AGE_SECONDS,
  signSession,
  validateSessionSecretValue,
  verifySession,
} from "@/lib/auth/session";
import { FLAT_SHIPPING_KURUS } from "@/lib/business/shipping";
import {
  createOrder,
  getAvailableStock,
  getDemoUser,
  getOrderById,
  getShowcaseStore,
  releaseFailedCheckout,
  resetShowcaseStore,
  updateVariantStock,
} from "@/lib/services/local/store";
import { ValidationError } from "@/lib/services/errors";
import { buildStripeCheckoutParams } from "@/lib/services/payments/stripe";
import { handleStripeWebhookEvent } from "@/lib/services/payments/webhook-handler";
import type { CustomerDetails } from "@/lib/services/types";
import { POST as loginPost } from "@/app/api/auth/login/route";

const cookieMock = vi.hoisted(() => ({
  set: vi.fn(),
  delete: vi.fn(),
  get: vi.fn(),
}));

vi.mock("next/headers", () => ({
  cookies: async () => cookieMock,
}));

const VALID_SECRET = "phase-a-test-session-secret-0123456789abcdef";
const PLACEHOLDER_SECRET = "campo-liga-showcase-local-secret-2026";

const CUSTOMER: CustomerDetails = {
  fullName: "Phase A Tester",
  phone: "+90 555 000 0000",
  email: "customer@campoliga.demo",
  city: "İstanbul",
  district: "Kadıköy",
  addressLine: "Test Sok. No: 1",
};

let ipCounter = 0;

async function postLogin(body: unknown): Promise<Response> {
  ipCounter += 1;
  return loginPost(
    new Request("http://localhost/api/auth/login", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-forwarded-for": `10.10.0.${ipCounter}`,
      },
      body: JSON.stringify(body),
    }),
  );
}

function pickVariant(predicate: (variant: ProductVariant) => boolean): ProductVariant {
  const variant = PRODUCTS.flatMap((product) => product.variants).find(predicate);
  if (!variant) throw new Error("No catalog variant matched the predicate.");
  return variant;
}

function makeOrder(sku: string, quantity = 1, idempotencyKey = randomUUID()) {
  const user = getDemoUser("customer");
  return createOrder({
    userId: user.id,
    items: [{ sku, quantity }],
    customer: CUSTOMER,
    idempotencyKey,
  }).order;
}

function stripeEvent(
  session: Partial<Stripe.Checkout.Session>,
  type: Stripe.Event["type"] = "checkout.session.completed",
): Stripe.Event {
  return {
    id: "evt_phase_a",
    object: "event",
    type,
    data: { object: session },
  } as unknown as Stripe.Event;
}

beforeEach(() => {
  resetShowcaseStore();
  cookieMock.set.mockClear();
  cookieMock.delete.mockClear();
  vi.stubEnv("SESSION_SECRET", VALID_SECRET);
  vi.stubEnv("NEXT_PUBLIC_DEMO_MODE", "false");
});

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("C-01 — demo mode gate", () => {
  it.each(["admin", "customer"] as const)(
    "rejects demo %s with 403 and no cookie when disabled",
    async (role) => {
      vi.stubEnv("NEXT_PUBLIC_DEMO_MODE", "false");
      const response = await postLogin({ demo: role });

      expect(response.status).toBe(403);
      expect(response.headers.get("set-cookie")).toBeNull();
      expect(cookieMock.set).not.toHaveBeenCalled();
      await expect(response.json()).resolves.toEqual({
        error: { code: "DEMO_DISABLED", message: "Demo login is disabled." },
      });
    },
  );

  it("rejects demo login when NEXT_PUBLIC_DEMO_MODE is unset", async () => {
    vi.stubEnv("NEXT_PUBLIC_DEMO_MODE", "");
    const response = await postLogin({ demo: "admin" });

    expect(response.status).toBe(403);
    expect(cookieMock.set).not.toHaveBeenCalled();
  });

  it("allows demo login when NEXT_PUBLIC_DEMO_MODE is true", async () => {
    vi.stubEnv("NEXT_PUBLIC_DEMO_MODE", "true");
    const response = await postLogin({ demo: "admin" });
    const data = (await response.json()) as { user?: { role?: string } };

    expect(response.status).toBe(200);
    expect(data.user?.role).toBe("admin");
    expect(cookieMock.set).toHaveBeenCalledTimes(1);
  });

  it("keeps standard email/password login working while demo is disabled", async () => {
    vi.stubEnv("NEXT_PUBLIC_DEMO_MODE", "false");
    const response = await postLogin({
      email: "customer@campoliga.demo",
      password: "demo1234",
    });
    const data = (await response.json()) as { user?: { email?: string; role?: string } };

    expect(response.status).toBe(200);
    expect(data.user).toMatchObject({ email: "customer@campoliga.demo", role: "customer" });
    expect(cookieMock.set).toHaveBeenCalledTimes(1);
  });
});

describe("C-02 — fail-closed session secret", () => {
  it("throws in production for missing, short, and placeholder secrets", () => {
    expect(() => validateSessionSecretValue(undefined, "production")).toThrow(/SESSION_SECRET/);
    expect(() => validateSessionSecretValue("too-short", "production")).toThrow(/SESSION_SECRET/);
    expect(() =>
      validateSessionSecretValue("change-me-to-a-long-random-secret-in-local-env", "production"),
    ).toThrow(/SESSION_SECRET/);
    expect(() => validateSessionSecretValue(PLACEHOLDER_SECRET, "production")).toThrow(
      /SESSION_SECRET/,
    );
  });

  it("accepts a strong secret and signs/verifies a session", () => {
    expect(validateSessionSecretValue(VALID_SECRET, "production")).toBe(VALID_SECRET);

    const token = signSession("usr_phase_a");
    expect(verifySession(token)).toBe("usr_phase_a");
  });

  it("rejects a tampered signature", () => {
    const token = signSession("usr_phase_a");
    const tampered = `${token.slice(0, -1)}${token.endsWith("A") ? "B" : "A"}`;

    expect(verifySession(tampered)).toBeNull();
  });

  it("rejects an expired token", () => {
    const expired = signSession(
      "usr_phase_a",
      Date.now() - (SESSION_MAX_AGE_SECONDS + 10) * 1000,
    );

    expect(verifySession(expired)).toBeNull();
  });

  it("rejects a future-dated token beyond the clock skew", () => {
    const now = Date.now();
    const future = signSession("usr_phase_a", now + 120_000);

    expect(verifySession(future, now)).toBeNull();
  });

  it("rejects a token forged with the old public placeholder secret", () => {
    const now = Date.now();
    const payload = `usr_forged.${now}`;
    const signature = createHmac("sha256", PLACEHOLDER_SECRET)
      .update(payload)
      .digest("base64url");

    expect(verifySession(`${payload}.${signature}`, now)).toBeNull();
  });
});

describe("C-03 — idempotency key scoping", () => {
  it("replays the same order for the same user and key", () => {
    const variant = pickVariant((candidate) => candidate.stock > 2);
    const user = getDemoUser("customer");
    const key = "phase-a-replay-key-0001";

    const first = createOrder({
      userId: user.id,
      items: [{ sku: variant.sku, quantity: 1 }],
      customer: CUSTOMER,
      idempotencyKey: key,
    });
    const second = createOrder({
      userId: user.id,
      items: [{ sku: variant.sku, quantity: 1 }],
      customer: CUSTOMER,
      idempotencyKey: key,
    });

    expect(second.replay).toBe(true);
    expect(second.order.id).toBe(first.order.id);
  });

  it("lets a different user reuse a seeded key without receiving the seed order", () => {
    const variant = pickVariant((candidate) => candidate.stock > 2);
    const admin = getDemoUser("admin");

    const result = createOrder({
      userId: admin.id,
      items: [{ sku: variant.sku, quantity: 1 }],
      customer: { ...CUSTOMER, email: admin.email },
      idempotencyKey: "11111111-1111-4111-8111-111111111111",
    });

    expect(result.replay).toBe(false);
    expect(result.order.userId).toBe(admin.id);
    expect(result.order.id).not.toBe("ord_demo_1");
  });

  it("never returns another user's order for a shared key", () => {
    const variant = pickVariant((candidate) => candidate.stock > 2);
    const customer = getDemoUser("customer");
    const admin = getDemoUser("admin");
    const key = "phase-a-shared-key-0001";

    const first = createOrder({
      userId: customer.id,
      items: [{ sku: variant.sku, quantity: 1 }],
      customer: CUSTOMER,
      idempotencyKey: key,
    });
    const second = createOrder({
      userId: admin.id,
      items: [{ sku: variant.sku, quantity: 1 }],
      customer: { ...CUSTOMER, email: admin.email },
      idempotencyKey: key,
    });

    expect(second.replay).toBe(false);
    expect(second.order.userId).toBe(admin.id);
    expect(second.order.id).not.toBe(first.order.id);
  });

  it("validates the key before touching the replay map", () => {
    const variant = pickVariant((candidate) => candidate.stock > 2);
    const user = getDemoUser("customer");

    expect(() =>
      createOrder({
        userId: user.id,
        items: [{ sku: variant.sku, quantity: 1 }],
        customer: CUSTOMER,
        idempotencyKey: "short",
      }),
    ).toThrowError(ValidationError);
  });
});

describe("H-01 — Stripe shipping fee, rollback, and webhook", () => {
  const stripeUrls = { baseUrl: "https://example.test", locale: "ar" as const };
  const expiresAt = Math.floor(Date.now() / 1000) + 30 * 60 + 60;

  it("adds 60 TRY shipping below the free-shipping threshold", () => {
    const variant = pickVariant((candidate) => candidate.priceKurus < 100_000 && candidate.stock > 2);
    const order = makeOrder(variant.sku);
    const params = buildStripeCheckoutParams(order, stripeUrls, expiresAt);
    const option = params.shipping_options?.[0]?.shipping_rate_data;

    expect(order.shippingKurus).toBe(FLAT_SHIPPING_KURUS);
    expect(option?.fixed_amount).toEqual({ amount: 6_000, currency: "try" });
    expect(option?.display_name).toContain("شحن");

    const lineTotal = (params.line_items ?? []).reduce((sum, line) => {
      const unit = line.price_data?.unit_amount ?? 0;
      return sum + unit * (line.quantity ?? 0);
    }, 0);
    expect(lineTotal + (option?.fixed_amount?.amount ?? 0)).toBe(order.totalKurus);
  });

  it("adds 0 shipping at or above the threshold", () => {
    const variant = pickVariant((candidate) => candidate.priceKurus >= 100_000 && candidate.stock > 2);
    const order = makeOrder(variant.sku);
    const params = buildStripeCheckoutParams(order, stripeUrls, expiresAt);
    const option = params.shipping_options?.[0]?.shipping_rate_data;

    expect(order.shippingKurus).toBe(0);
    expect(option?.fixed_amount?.amount).toBe(0);
    expect(option?.display_name).toContain("مجاني");
  });

  it("releases stock and clears idempotency when checkout init fails", () => {
    const variant = pickVariant((candidate) => candidate.stock > 4);
    updateVariantStock(variant.sku, 5);
    const before = getAvailableStock(variant.sku);
    const key = randomUUID();
    const order = makeOrder(variant.sku, 2, key);

    expect(getAvailableStock(variant.sku)).toBe(before - 2);

    releaseFailedCheckout(order.id);

    expect(getAvailableStock(variant.sku)).toBe(before);
    expect(getOrderById(order.id)?.status).toBe("expired");

    const retried = createOrder({
      userId: getDemoUser("customer").id,
      items: [{ sku: variant.sku, quantity: 2 }],
      customer: CUSTOMER,
      idempotencyKey: key,
    });
    expect(retried.replay).toBe(false);
    expect(retried.order.id).not.toBe(order.id);
  });

  it("ignores unpaid checkout sessions", async () => {
    const variant = pickVariant((candidate) => candidate.stock > 2);
    const order = makeOrder(variant.sku);
    const refund = vi.fn(async () => {});

    const result = await handleStripeWebhookEvent(
      stripeEvent({
        id: "cs_unpaid",
        payment_status: "unpaid",
        currency: "try",
        amount_total: order.totalKurus,
        metadata: { order_id: order.id },
      }),
      refund,
    );

    expect(result.status).toBe(200);
    expect(result.body).toMatchObject({ received: true, ignored: "unpaid" });
    expect(getOrderById(order.id)?.status).toBe("pending_payment");
    expect(refund).not.toHaveBeenCalled();
  });

  it("rejects an amount mismatch with 400 and leaves the order pending", async () => {
    const variant = pickVariant((candidate) => candidate.stock > 2);
    const order = makeOrder(variant.sku);
    const refund = vi.fn(async () => {});

    const result = await handleStripeWebhookEvent(
      stripeEvent({
        id: "cs_mismatch",
        payment_status: "paid",
        currency: "try",
        amount_total: order.totalKurus + 1,
        payment_intent: "pi_mismatch",
        metadata: { order_id: order.id },
      }),
      refund,
    );

    expect(result.status).toBe(400);
    expect(result.body).toMatchObject({
      error: { code: "AMOUNT_MISMATCH", message: "Payment amount mismatch." },
    });
    expect(getOrderById(order.id)?.status).toBe("pending_payment");
    expect(refund).not.toHaveBeenCalled();
  });

  it("confirms a valid paid session and persists payment metadata", async () => {
    const variant = pickVariant((candidate) => candidate.stock > 2);
    const order = makeOrder(variant.sku);
    const refund = vi.fn(async () => {});

    const result = await handleStripeWebhookEvent(
      stripeEvent({
        id: "cs_paid",
        payment_status: "paid",
        currency: "try",
        amount_total: order.totalKurus,
        payment_intent: "pi_paid_test",
        metadata: { order_id: order.id },
      }),
      refund,
    );

    const confirmed = getOrderById(order.id);
    expect(result.status).toBe(200);
    expect(confirmed?.status).toBe("confirmed");
    expect(confirmed?.stripeSessionId).toBe("cs_paid");
    expect(confirmed?.stripePaymentIntent).toBe("pi_paid_test");
    expect(refund).not.toHaveBeenCalled();
  });

  it("flags and refunds a payment that lands after the reservation expired", async () => {
    const variant = pickVariant((candidate) => candidate.stock > 2);
    updateVariantStock(variant.sku, 4);
    const order = makeOrder(variant.sku);
    const stored = getShowcaseStore().orders.get(order.id);
    if (!stored) throw new Error("order missing");
    stored.reservationExpiresAt = new Date(Date.now() - 60_000).toISOString();

    const refund = vi.fn(async () => {});
    const result = await handleStripeWebhookEvent(
      stripeEvent({
        id: "cs_late",
        payment_status: "paid",
        currency: "try",
        amount_total: order.totalKurus,
        payment_intent: "pi_late_test",
        metadata: { order_id: order.id },
      }),
      refund,
    );

    expect(result.status).toBe(200);
    expect(getOrderById(order.id)?.status).toBe("needs_refund");
    expect(refund).toHaveBeenCalledWith("pi_late_test", order.id);
  });
});

describe("H-02 — returnTo sanitization", () => {
  it("accepts same-origin relative paths", () => {
    expect(sanitizeReturnTo("/ar/checkout")).toBe("/ar/checkout");
    expect(sanitizeReturnTo("/ar/admin?tab=orders")).toBe("/ar/admin?tab=orders");
  });

  it("rejects open-redirect payloads and control characters", () => {
    expect(sanitizeReturnTo("//evil.com")).toBeNull();
    expect(sanitizeReturnTo("https://evil.com")).toBeNull();
    expect(sanitizeReturnTo("/\\evil.com")).toBeNull();
    expect(sanitizeReturnTo("javascript:alert(1)")).toBeNull();
    expect(sanitizeReturnTo("/ar/checkout\nSet-Cookie: x")).toBeNull();
    expect(sanitizeReturnTo(null)).toBeNull();
    expect(sanitizeReturnTo(undefined)).toBeNull();
    expect(sanitizeReturnTo("")).toBeNull();
  });
});
