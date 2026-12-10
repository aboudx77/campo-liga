import "server-only";
import type { Order } from "../types";
import { isStripeConfigured, MockPaymentProvider, type CheckoutSession } from "./provider";
import { isRealStripePaymentIntent } from "./stripe";

export { isStripeConfigured, isRealStripePaymentIntent };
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

/**
 * Refunds a paid Stripe PaymentIntent when a customer self-cancels a confirmed
 * order. Showcase (unconfigured) mode and local `mock_pi_...` intents are never
 * sent to Stripe. Idempotent per order, so a retried cancel cannot double-refund.
 *
 * Returns `true` when Stripe accepted the refund, `false` when no refund was
 * attempted.
 */
export async function refundStripePayment(
  paymentIntentId: string,
  orderId: string,
  reasonTag = "customer_cancelled",
): Promise<boolean> {
  if (!isStripeConfigured() || !isRealStripePaymentIntent(paymentIntentId)) {
    return false;
  }

  const { default: Stripe } = await import("stripe");
  const stripe = new Stripe(process.env.STRIPE_SECRET_KEY as string);
  await stripe.refunds.create(
    {
      payment_intent: paymentIntentId,
      reason: "requested_by_customer",
      metadata: { order_id: orderId, reason: reasonTag },
    },
    { idempotencyKey: `cancel_refund_${orderId}` },
  );

  return true;
}
