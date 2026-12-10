import { z } from "zod";
import { apiError, apiJson } from "@/lib/api/responses";
import { assertSameOrigin } from "@/lib/api/csrf";
import { clientKey, rateLimit, tooManyRequests } from "@/lib/api/rate-limit";
import { getCurrentUser } from "@/lib/services/local/auth";
import {
  attachStripeSession,
  createOrder,
  getOrderById,
  releaseFailedCheckout,
} from "@/lib/services/local/store";
import {
  createCheckoutSession,
  isStripeConfigured,
  type CheckoutSession,
} from "@/lib/services/payments";
import type { Order } from "@/lib/services/types";
import { getSiteUrl } from "@/lib/utils/site-url";

const customerSchema = z.object({
  fullName: z.string().trim().min(2).max(120),
  phone: z.string().trim().min(6).max(30),
  email: z.string().trim().email().max(200),
  city: z.string().trim().min(2).max(80),
  district: z.string().trim().min(2).max(80),
  addressLine: z.string().trim().min(5).max(300),
  postalCode: z.string().trim().max(20).optional().or(z.literal("")),
  notes: z.string().trim().max(500).optional().or(z.literal("")),
});

const schema = z.object({
  items: z
    .array(z.object({ sku: z.string().trim().min(3).max(80), quantity: z.number().int().min(1).max(10) }))
    .min(1)
    .max(40),
  customer: customerSchema,
  idempotencyKey: z.string().trim().min(8).max(120),
  locale: z.enum(["ar", "tr"]).default("ar"),
});

function orderSummary(order: Order) {
  return {
    orderId: order.id,
    orderNumber: order.orderNumber,
    trackingCode: order.trackingCode,
    status: order.status,
    subtotalKurus: order.subtotalKurus,
    shippingKurus: order.shippingKurus,
    totalKurus: order.totalKurus,
    reservationExpiresAt: order.reservationExpiresAt,
    itemsCount: order.items.reduce((sum, item) => sum + item.quantity, 0),
  };
}

export async function POST(request: Request) {
  try {
    const csrfBlocked = assertSameOrigin(request);
    if (csrfBlocked) return csrfBlocked;

    const user = await getCurrentUser();
    if (!user) {
      return Response.json(
        { error: { code: "AUTH_REQUIRED", message: "Sign in required." } },
        { status: 401 },
      );
    }

    const limited = rateLimit(`checkout:${user.id}:${clientKey(request)}`, 15, 10 * 60 * 1000);
    if (!limited.allowed) return tooManyRequests(limited.retryAfterSeconds);

    const body = schema.parse(await request.json());
    const { order, replay } = createOrder({
      userId: user.id,
      items: body.items,
      customer: { ...body.customer, postalCode: body.customer.postalCode || undefined, notes: body.customer.notes || undefined },
      idempotencyKey: body.idempotencyKey,
    });

    if (replay) {
      return apiJson({
        replay: true,
        provider: order.stripeSessionId ? ("stripe" as const) : ("mock" as const),
        order: orderSummary(order),
      });
    }

    if (!isStripeConfigured()) {
      return apiJson({ replay: false, provider: "mock" as const, order: orderSummary(order) });
    }

    const stored = getOrderById(order.id) ?? order;
    let session: CheckoutSession;
    try {
      session = await createCheckoutSession(stored, {
        baseUrl: getSiteUrl(),
        locale: body.locale,
      });
    } catch (error) {
      releaseFailedCheckout(order.id);
      throw error;
    }

    if (session.provider === "stripe") {
      attachStripeSession(order.id, session.sessionId, session.expiresAt);
    }

    return apiJson({
      replay: false,
      provider: session.provider,
      checkoutUrl: session.provider === "stripe" ? session.url : undefined,
      order: orderSummary(order),
    });
  } catch (error) {
    return apiError(error);
  }
}
