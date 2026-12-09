import "server-only";
import type { Order } from "../types";
import { isStripeConfigured, MockPaymentProvider, type CheckoutSession } from "./provider";

export { isStripeConfigured };
export type { CheckoutSession };

/**
 * Payment factory: Stripe Test Mode when STRIPE_SECRET_KEY exists, otherwise
 * the deterministic in-app MockPaymentProvider (no fake success on Stripe).
 */
export async function createCheckoutSession(
  order: Order,
  urls: { baseUrl: string; locale: "ar" | "tr" },
): Promise<CheckoutSession> {
  if (!isStripeConfigured()) {
    return new MockPaymentProvider().createCheckout();
  }

  const { StripePaymentProvider } = await import("./stripe");
  return new StripePaymentProvider(process.env.STRIPE_SECRET_KEY as string).createCheckout(order, urls);
}
