import { z } from "zod";
import { assertSameOrigin } from "@/lib/api/csrf";
import { clientKey, rateLimit, tooManyRequests } from "@/lib/api/rate-limit";
import { apiError, apiJson } from "@/lib/api/responses";
import { requireAdmin } from "@/lib/services/local/auth";
import { updateVariantStock } from "@/lib/services/local/store";

const schema = z.object({
  sku: z.string().trim().min(3).max(80),
  stock: z.number().int().min(0).max(10_000),
});

export async function POST(request: Request) {
  try {
    const csrfBlocked = assertSameOrigin(request);
    if (csrfBlocked) return csrfBlocked;

    const admin = await requireAdmin();

    const limited = rateLimit(
      `admin-stock:${admin.id}:${clientKey(request)}`,
      60,
      60 * 1000,
    );
    if (!limited.allowed) return tooManyRequests(limited.retryAfterSeconds);

    const body = schema.parse(await request.json());
    const snapshot = updateVariantStock(body.sku, body.stock);
    return apiJson({ stock: snapshot });
  } catch (error) {
    return apiError(error);
  }
}
