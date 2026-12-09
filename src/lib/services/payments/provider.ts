import type { Order } from "../types";

export type CheckoutSession =
  | { provider: "mock" }
  | {
      provider: "stripe";
      url: string;
      sessionId: string;
      expiresAt: string;
    };

export interface PaymentProvider {
  readonly mode: "mock" | "stripe";
  createCheckout(order: Order, urls: { baseUrl: string; locale: "ar" | "tr" }): Promise<CheckoutSession>;
}

export function isStripeConfigured(): boolean {
  return Boolean(process.env.STRIPE_SECRET_KEY?.trim());
}

/**
 * Deterministic fallback when Stripe keys are absent. It never pretends a card
 * was charged: the checkout UI shows an explicit demo notice and calls the
 * local confirmation RPC only after the user presses the simulation button.
 */
export class MockPaymentProvider implements PaymentProvider {
  readonly mode = "mock" as const;

  async createCheckout(): Promise<CheckoutSession> {
    return { provider: "mock" };
  }
}
