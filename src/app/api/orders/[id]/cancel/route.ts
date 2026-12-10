import { assertSameOrigin } from "@/lib/api/csrf";
import { clientKey, rateLimit, tooManyRequests } from "@/lib/api/rate-limit";
import { apiError, apiJson } from "@/lib/api/responses";
import { getCurrentUser } from "@/lib/services/local/auth";
import { cancelOrder, getOrderById } from "@/lib/services/local/store";

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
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

    const limited = rateLimit(
      `cancel:${user.id}:${clientKey(request)}`,
      15,
      10 * 60 * 1000,
    );
    if (!limited.allowed) return tooManyRequests(limited.retryAfterSeconds);

    const { id } = await context.params;
    const existing = getOrderById(id);
    if (!existing) {
      return Response.json(
        { error: { code: "NOT_FOUND", message: "Order not found." } },
        { status: 404 },
      );
    }

    const order = cancelOrder(id, user.id, user.role === "admin");
    return apiJson({
      order: {
        orderId: order.id,
        status: order.status,
        trackingCode: order.trackingCode,
        cancelledAt: order.cancelledAt,
      },
    });
  } catch (error) {
    return apiError(error);
  }
}
