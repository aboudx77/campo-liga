import { z } from "zod";
import { assertSameOrigin } from "@/lib/api/csrf";
import { clientKey, rateLimit, tooManyRequests } from "@/lib/api/rate-limit";
import { apiError, apiJson } from "@/lib/api/responses";
import { register } from "@/lib/services/local/auth";

const schema = z.object({
  fullName: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(200),
  password: z.string().min(6).max(200),
});

export async function POST(request: Request) {
  try {
    const csrfBlocked = assertSameOrigin(request);
    if (csrfBlocked) return csrfBlocked;

    const limited = rateLimit(`register:${clientKey(request)}`, 8, 10 * 60 * 1000);
    if (!limited.allowed) return tooManyRequests(limited.retryAfterSeconds);

    const body = schema.parse(await request.json());
    const user = await register(body);
    return apiJson({ user }, 201);
  } catch (error) {
    return apiError(error);
  }
}
