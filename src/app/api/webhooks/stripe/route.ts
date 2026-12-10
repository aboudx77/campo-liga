import Stripe from "stripe";
import { handleStripeWebhookEvent } from "@/lib/services/payments/webhook-handler";

export const runtime = "nodejs";

/**
 * Stripe Test Mode webhook. Confirmation and release are webhook-driven so a
 * browser redirect (or a forged success page) can never mark an order paid.
 */
export async function POST(request: Request) {
  const secretKey = process.env.STRIPE_SECRET_KEY;
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

  if (!secretKey || !webhookSecret) {
    return Response.json(
      { error: { code: "STRIPE_NOT_CONFIGURED", message: "Stripe is not configured." } },
      { status: 503 },
    );
  }

  const signature = request.headers.get("stripe-signature");
  if (!signature) {
    return Response.json(
      { error: { code: "SIGNATURE_MISSING", message: "Missing Stripe signature." } },
      { status: 400 },
    );
  }

  const stripe = new Stripe(secretKey);
  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(await request.text(), signature, webhookSecret);
  } catch (error) {
    console.error("Stripe webhook signature verification failed:", error);
    return Response.json(
      { error: { code: "SIGNATURE_INVALID", message: "Invalid signature." } },
      { status: 400 },
    );
  }

  try {
    const result = await handleStripeWebhookEvent(event, async (paymentIntentId, orderId) => {
      await stripe.refunds.create(
        {
          payment_intent: paymentIntentId,
          reason: "requested_by_customer",
          metadata: { order_id: orderId, reason: "reservation_expired" },
        },
        { idempotencyKey: `refund_${orderId}` },
      );
    });

    return Response.json(result.body, { status: result.status });
  } catch (error) {
    console.error("Stripe webhook handling failed:", error);
    return Response.json(
      { error: { code: "WEBHOOK_FAILED", message: "Webhook handling failed." } },
      { status: 500 },
    );
  }
}
