import { z } from "zod";
import { apiError, apiJson } from "@/lib/api/responses";
import { requireAdmin } from "@/lib/services/local/auth";
import { updateVariantStock } from "@/lib/services/local/store";

const schema = z.object({
  sku: z.string().trim().min(3).max(80),
  stock: z.number().int().min(0).max(10_000),
});

export async function POST(request: Request) {
  try {
    await requireAdmin();
    const body = schema.parse(await request.json());
    const snapshot = updateVariantStock(body.sku, body.stock);
    return apiJson({ stock: snapshot });
  } catch (error) {
    return apiError(error);
  }
}
