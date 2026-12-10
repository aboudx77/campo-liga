import { z } from "zod";
import { apiError, apiJson } from "@/lib/api/responses";
import { assertSameOrigin } from "@/lib/api/csrf";
import { clientKey, rateLimit, tooManyRequests } from "@/lib/api/rate-limit";
import { getCurrentUser } from "@/lib/services/local/auth";
import { confirmOrderPayment, getOrderById } from "@/lib/services/local/store";
import { isStripeConfigured } from "@/lib/services/payments";

const schema = z.object({ orderId: z.string().trim().min(6).max(120) });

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

    const limited = rateLimit(`confirm:${user.id}:${clientKey(request)}`, 20, 10 * 60 * 1000);
    if (!limited.allowed) return tooManyRequests(limited.retryAfterSeconds);

    if (isStripeConfigured()) {
      return Response.json(
        {
          error: {
            code: "STRIPE_ACTIVE",
            message: "Mock payment is disabled while Stripe is configured.",
          },
        },
        { status: 409 },
      );
    }

    const { orderId } = schema.parse(await request.json());
    const existing = getOrderById(orderId);
    if (!existing) {
      return Response.json(
        { error: { code: "NOT_FOUND", message: "Order not found." } },
        { status: 404 },
      );
    }
    if (existing.userId !== user.id && user.role !== "admin") {
      return Response.json(
        { error: { code: "FORBIDDEN", message: "Forbidden." } },
        { status: 403 },
      );
    }

    const order = confirmOrderPayment(orderId);
    return apiJson({
      order: {
        orderId: order.id,
        orderNumber: order.orderNumber,
        trackingCode: order.trackingCode,
        status: order.status,
        totalKurus: order.totalKurus,
      },
    });
  } catch (error) {
    return apiError(error);
  }
}
