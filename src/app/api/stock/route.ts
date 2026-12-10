import { z } from "zod";
import { apiError, apiJson } from "@/lib/api/responses";
import { getAvailableStock } from "@/lib/services/local/store";

const schema = z.object({
  skus: z.array(z.string().trim().min(3).max(80)).min(1).max(1000),
});

export async function POST(request: Request) {
  try {
    const { skus } = schema.parse(await request.json());
    const stock = Object.fromEntries(skus.map((sku) => [sku, getAvailableStock(sku)]));
    return apiJson({ stock });
  } catch (error) {
    return apiError(error);
  }
}
