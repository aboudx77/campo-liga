import { apiError, apiJson } from "@/lib/api/responses";
import { isValidTrackingCode } from "@/lib/business/tracking";
import { getTrackedOrder } from "@/lib/services/local/tracking";

export async function GET(request: Request) {
  try {
    const code = new URL(request.url).searchParams.get("code") ?? "";
    if (!isValidTrackingCode(code)) {
      return apiJson({ error: { code: "NOT_FOUND", message: "Invalid tracking code." } }, 404);
    }

    const tracking = getTrackedOrder(code);
    if (!tracking) {
      return apiJson({ error: { code: "NOT_FOUND", message: "Order not found." } }, 404);
    }

    return apiJson({ tracking });
  } catch (error) {
    return apiError(error);
  }
}
