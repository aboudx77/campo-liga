import { z } from "zod";
import { isDemoModeEnabled } from "@/lib/auth/demo-mode";
import { assertSameOrigin } from "@/lib/api/csrf";
import { clientKey, rateLimit, tooManyRequests } from "@/lib/api/rate-limit";
import { apiError, apiJson } from "@/lib/api/responses";
import { demoLogin, login } from "@/lib/services/local/auth";

const schema = z.union([
  z.object({
    email: z.string().trim().email().max(200),
    password: z.string().min(1).max(200),
  }),
  z.object({ demo: z.enum(["customer", "admin"]) }),
]);

const DEMO_DISABLED_BODY = {
  error: { code: "DEMO_DISABLED", message: "Demo login is disabled." },
} as const;

export async function POST(request: Request) {
  try {
    const csrfBlocked = assertSameOrigin(request);
    if (csrfBlocked) return csrfBlocked;

    const limited = rateLimit(`login:${clientKey(request)}`, 10, 5 * 60 * 1000);
    if (!limited.allowed) return tooManyRequests(limited.retryAfterSeconds);

    const body = schema.parse(await request.json());

    // Fail closed before any session cookie can be issued. Standard
    // email/password login is unaffected by NEXT_PUBLIC_DEMO_MODE.
    if ("demo" in body && !isDemoModeEnabled()) {
      return Response.json(DEMO_DISABLED_BODY, { status: 403 });
    }

    const user = "demo" in body ? await demoLogin(body.demo) : await login(body.email, body.password);
    return apiJson({ user });
  } catch (error) {
    return apiError(error);
  }
}
