import { apiError, apiJson } from "@/lib/api/responses";
import { assertSameOrigin } from "@/lib/api/csrf";
import { logout } from "@/lib/services/local/auth";

export async function POST(request: Request) {
  try {
    const csrfBlocked = assertSameOrigin(request);
    if (csrfBlocked) return csrfBlocked;

    await logout();
    return apiJson({ ok: true });
  } catch (error) {
    return apiError(error);
  }
}
