import { ZodError } from "zod";
import { CommerceError, StockConflictError } from "@/lib/services/errors";

const STATUS_BY_CODE: Record<string, number> = {
  STOCK_CONFLICT: 409,
  STOCK_BELOW_RESERVED: 409,
  INVALID_TRANSITION: 409,
  ORDER_EXISTS: 409,
  AUTH_INVALID: 401,
  AUTH_REQUIRED: 401,
  ADMIN_REQUIRED: 403,
  DEMO_DISABLED: 403,
  FORBIDDEN: 403,
  EMAIL_TAKEN: 409,
  NOT_FOUND: 404,
  VALIDATION: 400,
};

export function apiError(error: unknown): Response {
  if (error instanceof StockConflictError) {
    return Response.json(
      {
        error: {
          code: error.code,
          message: error.message,
          sku: error.sku,
          available: error.available,
        },
      },
      { status: 409 },
    );
  }

  if (error instanceof CommerceError) {
    return Response.json(
      { error: { code: error.code, message: error.message } },
      { status: STATUS_BY_CODE[error.code] ?? 400 },
    );
  }

  // Client payload problems are 400s, not server faults — no 500 stack trace.
  if (error instanceof ZodError) {
    return Response.json(
      { error: { code: "VALIDATION", message: "Invalid request payload." } },
      { status: 400 },
    );
  }

  const code = error instanceof Error ? error.message : "INTERNAL";
  if (code === "AUTH_REQUIRED" || code === "ADMIN_REQUIRED" || code === "AUTH_INVALID") {
    return Response.json(
      { error: { code, message: code } },
      { status: code === "ADMIN_REQUIRED" ? 403 : 401 },
    );
  }

  console.error("CAMPO LIGA API error:", error);
  return Response.json(
    { error: { code: "INTERNAL", message: "Something went wrong." } },
    { status: 500 },
  );
}

export function apiJson(data: unknown, status = 200): Response {
  return Response.json(data, {
    status,
    headers: { "cache-control": "no-store" },
  });
}
