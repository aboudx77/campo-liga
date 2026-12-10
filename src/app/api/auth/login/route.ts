import { z } from "zod";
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

export async function POST(request: Request) {
  try {
    const limited = rateLimit(`login:${clientKey(request)}`, 10, 5 * 60 * 1000);
    if (!limited.allowed) return tooManyRequests(limited.retryAfterSeconds);

    const body = schema.parse(await request.json());
    const user = "demo" in body ? await demoLogin(body.demo) : await login(body.email, body.password);
    return apiJson({ user });
  } catch (error) {
    return apiError(error);
  }
}
