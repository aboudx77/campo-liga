import "server-only";
import Stripe from "stripe";
import type { Order } from "../types";
import type { CheckoutSession, PaymentProvider } from "./provider";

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
      {
        mode: "payment",
        currency: "try",
        customer_email: order.email,
        client_reference_id: order.id,
        expires_at: expiresAt,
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
        success_url: `${urls.baseUrl}/${urls.locale}/checkout/success?order=${order.id}&session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${urls.baseUrl}/${urls.locale}/cart?canceled=1`,
      },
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
