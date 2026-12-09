import { describe, expect, it } from "vitest";
import { formatKurus, kurusToTry, tryToKurus } from "@/lib/business/pricing";
import {
  FLAT_SHIPPING_KURUS,
  FREE_SHIPPING_THRESHOLD_KURUS,
  getFreeShippingProgress,
  getFreeShippingRemainingKurus,
  getOrderTotals,
  getShippingKurus,
} from "@/lib/business/shipping";
import {
  canCustomerCancel,
  formatTrackingCode,
  isValidTrackingCode,
  nextStage,
  normalizeTrackingCode,
  statusToStage,
} from "@/lib/business/tracking";

describe("pricing", () => {
  it("converts between lira and kuruş without drift", () => {
    expect(tryToKurus(790)).toBe(79000);
    expect(tryToKurus(1190.5)).toBe(119050);
    expect(kurusToTry(79000)).toBe(790);
  });

  it("formats kuruş with locale grouping and the lira symbol", () => {
    expect(formatKurus("ar", 79000)).toBe("790 ₺");
    expect(formatKurus("ar", 100000)).toBe("1,000 ₺");
    expect(formatKurus("tr", 100000)).toBe("1.000 ₺");
    expect(formatKurus("tr", 79050)).toBe("790,50 ₺");
  });
});

describe("shipping rule", () => {
  it("charges 60 TRY below the threshold and frees shipping at 1,000 TRY", () => {
    expect(getShippingKurus(99999)).toBe(FLAT_SHIPPING_KURUS);
    expect(getShippingKurus(100000)).toBe(0);
    expect(getShippingKurus(250000)).toBe(0);
  });

  it("computes remaining amount and progress for the cart bar", () => {
    expect(getFreeShippingRemainingKurus(65000)).toBe(35000);
    expect(getFreeShippingRemainingKurus(100000)).toBe(0);
    expect(getFreeShippingProgress(50000)).toBe(50);
    expect(getFreeShippingProgress(150000)).toBe(100);
  });

  it("totals lines with shipping included", () => {
    expect(getOrderTotals([{ priceKurus: 79000, quantity: 1 }])).toMatchObject({
      subtotalKurus: 79000,
      shippingKurus: 6000,
      totalKurus: 85000,
      freeShipping: false,
      remainingForFreeShippingKurus: 21000,
    });

    expect(
      getOrderTotals([
        { priceKurus: 119000, quantity: 1 },
        { priceKurus: 79000, quantity: 1 },
      ]),
    ).toMatchObject({
      subtotalKurus: 198000,
      shippingKurus: 0,
      totalKurus: 198000,
      freeShipping: true,
    });
  });

  it("keeps the threshold constant aligned with the spec", () => {
    expect(FREE_SHIPPING_THRESHOLD_KURUS).toBe(100_000);
    expect(FLAT_SHIPPING_KURUS).toBe(6_000);
  });
});

describe("tracking", () => {
  it("formats and validates CL-YYYY-XXXX codes", () => {
    expect(formatTrackingCode(2026, 4821)).toBe("CL-2026-4821");
    expect(formatTrackingCode(2026, 7)).toBe("CL-2026-0007");
    expect(isValidTrackingCode(" cl-2026-4821 ")).toBe(true);
    expect(isValidTrackingCode("CL-2026-48211")).toBe(false);
    expect(normalizeTrackingCode(" cl-2026-4821 ")).toBe("CL-2026-4821");
  });

  it("moves through the five stages in order", () => {
    expect(nextStage("confirmed")).toBe("processing");
    expect(nextStage("in_transit")).toBe("delivered");
    expect(nextStage("delivered")).toBeNull();
  });

  it("maps order status to tracking stage and blocks cancel after packing", () => {
    expect(statusToStage("in_transit")).toBe("in_transit");
    expect(statusToStage("cancelled")).toBeNull();
    expect(canCustomerCancel("pending_payment")).toBe(true);
    expect(canCustomerCancel("confirmed")).toBe(true);
    expect(canCustomerCancel("processing")).toBe(false);
  });
});
