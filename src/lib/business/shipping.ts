import { sumKurus } from "./pricing";

/** 1,000 TRY expressed in kuruş. */
export const FREE_SHIPPING_THRESHOLD_KURUS = 100_000;

/** Flat 60 TRY shipping fee expressed in kuruş. */
export const FLAT_SHIPPING_KURUS = 6_000;

export function getShippingKurus(subtotalKurus: number): number {
  if (subtotalKurus <= 0) return 0;
  return subtotalKurus >= FREE_SHIPPING_THRESHOLD_KURUS ? 0 : FLAT_SHIPPING_KURUS;
}

export function getFreeShippingRemainingKurus(subtotalKurus: number): number {
  return Math.max(FREE_SHIPPING_THRESHOLD_KURUS - subtotalKurus, 0);
}

export function isFreeShipping(subtotalKurus: number): boolean {
  return subtotalKurus >= FREE_SHIPPING_THRESHOLD_KURUS;
}

/** 0-100, clamped — drives the cart progress bar. */
export function getFreeShippingProgress(subtotalKurus: number): number {
  if (subtotalKurus <= 0) return 0;
  return Math.min(100, Math.round((subtotalKurus / FREE_SHIPPING_THRESHOLD_KURUS) * 100));
}

export type PricedLine = {
  priceKurus: number;
  quantity: number;
};

export type OrderTotals = {
  subtotalKurus: number;
  shippingKurus: number;
  totalKurus: number;
  freeShipping: boolean;
  remainingForFreeShippingKurus: number;
};

export function getOrderTotals(lines: readonly PricedLine[]): OrderTotals {
  const subtotalKurus = sumKurus(
    lines.map((line) => line.priceKurus * Math.max(0, Math.trunc(line.quantity))),
  );
  const shippingKurus = getShippingKurus(subtotalKurus);

  return {
    subtotalKurus,
    shippingKurus,
    totalKurus: subtotalKurus + shippingKurus,
    freeShipping: isFreeShipping(subtotalKurus),
    remainingForFreeShippingKurus: getFreeShippingRemainingKurus(subtotalKurus),
  };
}
