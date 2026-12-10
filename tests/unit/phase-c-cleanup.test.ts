import { afterEach, describe, expect, it } from "vitest";
import {
  FLAT_SHIPPING_KURUS,
  FREE_SHIPPING_THRESHOLD_KURUS,
  getOrderTotals,
  getShippingKurus,
} from "@/lib/business/shipping";
import { getDataAdapterMode } from "@/lib/services";
import { isRealStripePaymentIntent, refundStripePayment } from "@/lib/services/payments";
import { getSiteUrl } from "@/lib/utils/site-url";

const SITE_URL_ENV_KEYS = [
  "NEXT_PUBLIC_APP_URL",
  "VERCEL_PROJECT_PRODUCTION_URL",
  "VERCEL_URL",
] as const;

const ORIGINAL_ENV = {
  siteUrl: Object.fromEntries(
    SITE_URL_ENV_KEYS.map((key) => [key, process.env[key]]),
  ) as Record<(typeof SITE_URL_ENV_KEYS)[number], string | undefined>,
  adapter: process.env.NEXT_PUBLIC_DATA_ADAPTER,
  stripeKey: process.env.STRIPE_SECRET_KEY,
};

function clearSiteUrlEnv(): void {
  for (const key of SITE_URL_ENV_KEYS) {
    delete process.env[key];
  }
}

afterEach(() => {
  for (const key of SITE_URL_ENV_KEYS) {
    const value = ORIGINAL_ENV.siteUrl[key];
    if (value === undefined) delete process.env[key];
    else process.env[key] = value;
  }

  if (ORIGINAL_ENV.adapter === undefined) delete process.env.NEXT_PUBLIC_DATA_ADAPTER;
  else process.env.NEXT_PUBLIC_DATA_ADAPTER = ORIGINAL_ENV.adapter;

  if (ORIGINAL_ENV.stripeKey === undefined) delete process.env.STRIPE_SECRET_KEY;
  else process.env.STRIPE_SECRET_KEY = ORIGINAL_ENV.stripeKey;
});

describe("L-01 — empty cart shipping edge case", () => {
  it("never charges shipping on an empty or negative subtotal", () => {
    expect(getShippingKurus(0)).toBe(0);
    expect(getShippingKurus(-500)).toBe(0);
  });

  it("still charges flat shipping below the threshold and frees it at 1,000 TRY", () => {
    expect(getShippingKurus(1)).toBe(FLAT_SHIPPING_KURUS);
    expect(getShippingKurus(99999)).toBe(FLAT_SHIPPING_KURUS);
    expect(getShippingKurus(100000)).toBe(0);
  });

  it("reports an empty cart as zeroed and explicitly not free shipping", () => {
    expect(getOrderTotals([])).toEqual({
      subtotalKurus: 0,
      shippingKurus: 0,
      totalKurus: 0,
      freeShipping: false,
      remainingForFreeShippingKurus: FREE_SHIPPING_THRESHOLD_KURUS,
    });
  });

  it("keeps freeShipping tied to the threshold, not to a zero fee", () => {
    expect(getOrderTotals([]).freeShipping).toBe(false);
    expect(getOrderTotals([{ priceKurus: 60000, quantity: 1 }]).freeShipping).toBe(false);
    expect(getOrderTotals([{ priceKurus: 100000, quantity: 1 }]).freeShipping).toBe(true);
  });
});

describe("M-05 — Stripe refund predicate and adapter mode", () => {
  it("recognises real PaymentIntents and rejects mock, empty and null ids", () => {
    expect(isRealStripePaymentIntent("pi_3QxAbCdEfGhIjKl")).toBe(true);
    expect(isRealStripePaymentIntent("mock_pi_123")).toBe(false);
    expect(isRealStripePaymentIntent(null)).toBe(false);
    expect(isRealStripePaymentIntent(undefined)).toBe(false);
    expect(isRealStripePaymentIntent("")).toBe(false);
  });

  it("refunds nothing when Stripe is not configured", async () => {
    delete process.env.STRIPE_SECRET_KEY;
    await expect(refundStripePayment("pi_3QxRealIntent", "order_1")).resolves.toBe(false);
  });

  it("never calls Stripe for a showcase mock intent", async () => {
    process.env.STRIPE_SECRET_KEY = "sk_test_phase_c_placeholder";
    await expect(refundStripePayment("mock_pi_123", "order_1")).resolves.toBe(false);
  });

  it("defaults the data adapter to showcase and honours an explicit supabase mode", () => {
    delete process.env.NEXT_PUBLIC_DATA_ADAPTER;
    expect(getDataAdapterMode()).toBe("showcase");

    process.env.NEXT_PUBLIC_DATA_ADAPTER = "supabase";
    expect(getDataAdapterMode()).toBe("supabase");

    process.env.NEXT_PUBLIC_DATA_ADAPTER = "anything-else";
    expect(getDataAdapterMode()).toBe("showcase");
  });
});

describe("L-02 — canonical site URL resolution", () => {
  it("prefers NEXT_PUBLIC_APP_URL and strips trailing slashes", () => {
    clearSiteUrlEnv();
    process.env.NEXT_PUBLIC_APP_URL = "https://campo-liga.example///";
    expect(getSiteUrl()).toBe("https://campo-liga.example");
  });

  it("falls back to the Vercel production and preview hosts", () => {
    clearSiteUrlEnv();
    process.env.VERCEL_PROJECT_PRODUCTION_URL = "campo-prod.vercel.app";
    expect(getSiteUrl()).toBe("https://campo-prod.vercel.app");

    delete process.env.VERCEL_PROJECT_PRODUCTION_URL;
    process.env.VERCEL_URL = "campo-preview-123.vercel.app/";
    expect(getSiteUrl()).toBe("https://campo-preview-123.vercel.app");
  });

  it("falls back to localhost:3000 when no host is configured", () => {
    clearSiteUrlEnv();
    expect(getSiteUrl()).toBe("http://localhost:3000");
  });
});
