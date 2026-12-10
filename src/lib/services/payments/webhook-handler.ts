import type Stripe from "stripe";
import {
  confirmOrderPayment,
  expireOrder,
  getOrderById,
} from "@/lib/services/local/store";

export type StripeWebhookResponse = {
  status: number;
  body: Record<string, unknown>;
};

function sessionOrderId(session: Stripe.Checkout.Session): string | null {
  return session.metadata?.order_id ?? session.client_reference_id ?? null;
}

function paymentIntentId(session: Stripe.Checkout.Session): string | null {
  const intent = session.payment_intent;
  if (typeof intent === "string") return intent;
  return intent?.id ?? null;
}

/**
 * Testable Stripe webhook core. Lives outside `app/api/.../route.ts` because
 * Next.js route files may only export HTTP methods and route config.
 *
 * Confirmation is webhook-driven. Amount/currency must match the stored order
 * before stock is converted, and a charge that lands after the reservation was
 * swept is flagged `needs_refund` and refunded through the injected callback.
 */
export async function handleStripeWebhookEvent(
  event: Stripe.Event,
  refundFn: (paymentIntentId: string, orderId: string) => Promise<void>,
): Promise<StripeWebhookResponse> {
  if (event.type === "checkout.session.completed") {
    const session = event.data.object as Stripe.Checkout.Session;

    if (session.payment_status !== "paid") {
      return { status: 200, body: { received: true, ignored: "unpaid" } };
    }

    const orderId = sessionOrderId(session);
    const order = orderId ? getOrderById(orderId) : null;
    if (!orderId || !order) {
      return { status: 200, body: { received: true, ignored: "order_not_found" } };
    }

    const currency = session.currency?.toLowerCase();
    if (
      currency !== "try" ||
      typeof session.amount_total !== "number" ||
      session.amount_total !== order.totalKurus
    ) {
      console.error("Stripe webhook amount mismatch", {
        orderId,
        expected: order.totalKurus,
        received: session.amount_total,
        currency: session.currency,
      });
      return {
        status: 400,
        body: { error: { code: "AMOUNT_MISMATCH", message: "Payment amount mismatch." } },
      };
    }

    const intentId = paymentIntentId(session);
    const confirmed = confirmOrderPayment(orderId, {
      stripeSessionId: session.id,
      stripePaymentIntent: intentId,
    });

    if (confirmed.status === "needs_refund" && intentId) {
      await refundFn(intentId, orderId);
    }

    return { status: 200, body: { received: true } };
  }

  if (event.type === "checkout.session.expired") {
    const session = event.data.object as Stripe.Checkout.Session;
    const orderId = sessionOrderId(session);
    if (orderId) expireOrder(orderId);
    return { status: 200, body: { received: true } };
  }

  return { status: 200, body: { received: true } };
}
