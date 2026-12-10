import { apiError, apiJson } from "@/lib/api/responses";
import { logout } from "@/lib/services/local/auth";

export async function POST() {
  try {
    await logout();
    return apiJson({ ok: true });
  } catch (error) {
    return apiError(error);
  }
}
