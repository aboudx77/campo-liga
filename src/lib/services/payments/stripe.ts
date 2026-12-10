import "server-only";
import Stripe from "stripe";
import type { Order } from "../types";
import type { CheckoutSession, PaymentProvider } from "./provider";

const SHIPPING_LABELS = {
  free: { ar: "شحن مجاني", tr: "Ücretsiz kargo" },
  flat: { ar: "شحن قياسي — 60 ₺", tr: "Standart kargo — 60 ₺" },
} as const;

/**
 * Distinguishes a real Stripe PaymentIntent (`pi_...`) from the showcase
 * `mock_pi_...` marker persisted for local demo orders. Only real intents may
 * be sent to the Stripe Refunds API.
 */
export function isRealStripePaymentIntent(
  id: string | null | undefined,
): id is string {
  return Boolean(id && id.startsWith("pi_"));
}

/**
 * Pure builder for the Stripe Checkout payload. The shipping fee is sent as a
 * fixed-amount `shipping_options` entry so the amount Stripe charges always
 * reconciles with the order total (subtotal + 60 TRY / free over 1,000 TRY).
 */
export function buildStripeCheckoutParams(
  order: Order,
  urls: { baseUrl: string; locale: "ar" | "tr" },
  expiresAtUnix: number,
): Stripe.Checkout.SessionCreateParams {
  const itemsTotal = order.items.reduce(
    (sum, item) => sum + item.unitPriceKurus * item.quantity,
    0,
  );
  if (itemsTotal + order.shippingKurus !== order.totalKurus) {
    throw new Error("Checkout totals do not reconcile with the order total.");
  }

  const shippingLabel =
    order.shippingKurus === 0 ? SHIPPING_LABELS.free[urls.locale] : SHIPPING_LABELS.flat[urls.locale];

  return {
    mode: "payment",
    currency: "try",
    customer_email: order.email,
    client_reference_id: order.id,
    expires_at: expiresAtUnix,
    metadata: {
      order_id: order.id,
      tracking_code: order.trackingCode,
      idempotency_key: order.idempotencyKey,
    },
    line_items: order.items.map((item) => ({
      quantity: item.quantity,
      price_data: {
        currency: "try",
        unit_amount: item.unitPriceKurus,
        product_data: {
          name: `${item.nameTr} · ${item.size}`.slice(0, 250),
          description: `${item.category.toUpperCase()} · ${item.version.toUpperCase()} · CAMPO LIGA`,
        },
      },
    })),
    shipping_options: [
      {
        shipping_rate_data: {
          type: "fixed_amount",
          fixed_amount: { amount: order.shippingKurus, currency: "try" },
          display_name: shippingLabel,
        },
      },
    ],
    success_url: `${urls.baseUrl}/${urls.locale}/checkout/success?order=${order.id}&session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${urls.baseUrl}/${urls.locale}/cart?canceled=1`,
  };
}

/**
 * Stripe Test Mode adapter. The Checkout session expiry is aligned with the
 * 30-minute stock reservation; Stripe requires at least 30 minutes from session
 * creation, so we use a fresh 30-minute window here.
 * The webhook (checkout.session.completed / expired) drives order confirmation
 * and stock release — never the browser redirect.
 */
export class StripePaymentProvider implements PaymentProvider {
  readonly mode = "stripe" as const;
  private readonly stripe: Stripe;

  constructor(secretKey: string) {
    this.stripe = new Stripe(secretKey);
  }

  async createCheckout(
    order: Order,
    urls: { baseUrl: string; locale: "ar" | "tr" },
  ): Promise<CheckoutSession> {
    const expiresAt = Math.floor(Date.now() / 1000) + 30 * 60 + 60;

    const session = await this.stripe.checkout.sessions.create(
      buildStripeCheckoutParams(order, urls, expiresAt),
      { idempotencyKey: `checkout_${order.idempotencyKey}` },
    );

    if (!session.url) {
      throw new Error("Stripe did not return a Checkout URL.");
    }

    return {
      provider: "stripe",
      url: session.url,
      sessionId: session.id,
      expiresAt: new Date(expiresAt * 1000).toISOString(),
    };
  }
}
