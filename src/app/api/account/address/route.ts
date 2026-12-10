import { z } from "zod";
import { assertSameOrigin } from "@/lib/api/csrf";
import { clientKey, rateLimit, tooManyRequests } from "@/lib/api/rate-limit";
import { apiError, apiJson } from "@/lib/api/responses";
import { getCurrentUser } from "@/lib/services/local/auth";
import { saveCustomerAddress } from "@/lib/services/local/store";

const schema = z.object({
  fullName: z.string().trim().min(2).max(120),
  phone: z.string().trim().min(6).max(30),
  email: z.string().trim().email().max(200),
  city: z.string().trim().min(2).max(80),
  district: z.string().trim().min(2).max(80),
  addressLine: z.string().trim().min(5).max(300),
  postalCode: z.string().trim().max(20).optional().or(z.literal("")),
  notes: z.string().trim().max(500).optional().or(z.literal("")),
});

export async function POST(request: Request) {
  try {
    const csrfBlocked = assertSameOrigin(request);
    if (csrfBlocked) return csrfBlocked;

    const user = await getCurrentUser();
    if (!user) {
      return Response.json(
        { error: { code: "AUTH_REQUIRED", message: "Sign in required." } },
        { status: 401 },
      );
    }

    const limited = rateLimit(
      `address:${user.id}:${clientKey(request)}`,
      20,
      10 * 60 * 1000,
    );
    if (!limited.allowed) return tooManyRequests(limited.retryAfterSeconds);

    const body = schema.parse(await request.json());
    const address = saveCustomerAddress(user.id, {
      ...body,
      postalCode: body.postalCode || undefined,
      notes: body.notes || undefined,
    });
    return apiJson({ address });
  } catch (error) {
    return apiError(error);
  }
}
