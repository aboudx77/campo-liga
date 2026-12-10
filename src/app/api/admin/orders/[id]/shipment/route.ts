import { z } from "zod";
import { assertSameOrigin } from "@/lib/api/csrf";
import { clientKey, rateLimit, tooManyRequests } from "@/lib/api/rate-limit";
import { apiError, apiJson } from "@/lib/api/responses";
import { requireAdmin } from "@/lib/services/local/auth";
import { updateShipmentStage } from "@/lib/services/local/store";
import { TRACKING_STAGES } from "@/lib/business/tracking";

const schema = z.object({
  stage: z.enum(TRACKING_STAGES),
  location: z.string().trim().min(2).max(120),
  note: z.string().trim().max(300).optional().or(z.literal("")),
});

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const csrfBlocked = assertSameOrigin(request);
    if (csrfBlocked) return csrfBlocked;

    const admin = await requireAdmin();

    const limited = rateLimit(
      `admin-shipment:${admin.id}:${clientKey(request)}`,
      60,
      60 * 1000,
    );
    if (!limited.allowed) return tooManyRequests(limited.retryAfterSeconds);

    const { id } = await context.params;
    const body = schema.parse(await request.json());
    const order = updateShipmentStage(id, body.stage, body.location, body.note || undefined);

    return apiJson({
      order: {
        orderId: order.id,
        status: order.status,
        trackingCode: order.trackingCode,
        events: order.events.length,
        deliveredAt: order.deliveredAt,
      },
    });
  } catch (error) {
    return apiError(error);
  }
}
