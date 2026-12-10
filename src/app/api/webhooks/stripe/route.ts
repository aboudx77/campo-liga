import Stripe from "stripe";
import { confirmOrderPayment, expireOrder } from "@/lib/services/local/store";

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
    if (event.type === "checkout.session.completed") {
      const session = event.data.object as Stripe.Checkout.Session;
      const orderId = session.metadata?.order_id ?? session.client_reference_id;
      if (orderId) confirmOrderPayment(orderId);
    }

    if (event.type === "checkout.session.expired") {
      const session = event.data.object as Stripe.Checkout.Session;
      const orderId = session.metadata?.order_id ?? session.client_reference_id;
      if (orderId) expireOrder(orderId);
    }

    return Response.json({ received: true });
  } catch (error) {
    console.error("Stripe webhook handling failed:", error);
    return Response.json(
      { error: { code: "WEBHOOK_FAILED", message: "Webhook handling failed." } },
      { status: 500 },
    );
  }
}
