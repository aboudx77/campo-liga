import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";

export const SESSION_COOKIE = "cl_session";
export const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 7;

const MIN_SECRET_LENGTH = 32;
const MAX_FUTURE_SKEW_MS = 60_000;

const FORBIDDEN_PLACEHOLDERS = new Set([
  "change-me-to-a-long-random-secret-in-local-env",
  "campo-liga-showcase-local-secret-2026",
]);

const globalSecret = globalThis as typeof globalThis & {
  __campoLigaDevSessionSecret?: string;
};

/**
 * Resolve a usable signing secret. A missing, short, or placeholder secret is
 * fatal in production; in development/test we fall back to one ephemeral random
 * secret per process so tokens never use a publicly known value.
 *
 * Exported so the production rejection path can be unit tested without
 * mutating process-wide environment state.
 */
export function validateSessionSecretValue(
  raw: string | undefined,
  nodeEnv: string,
): string {
  const value = raw?.trim() ?? "";

  if (value.length >= MIN_SECRET_LENGTH && !FORBIDDEN_PLACEHOLDERS.has(value)) {
    return value;
  }

  if (nodeEnv === "production") {
    throw new Error(
      "SESSION_SECRET must be set to a random string of at least 32 characters in production.",
    );
  }

  if (!globalSecret.__campoLigaDevSessionSecret) {
    globalSecret.__campoLigaDevSessionSecret = randomBytes(32).toString("hex");
    console.warn(
      "[campo-liga] SESSION_SECRET is unset or weak; using an ephemeral development secret.",
    );
  }

  return globalSecret.__campoLigaDevSessionSecret;
}

function sessionSecret(): string {
  // Validated lazily at call time: module import must never throw during build.
  const isProduction = process.env.NODE_ENV === "production" && process.env.VITEST !== "true";
  return validateSessionSecretValue(
    process.env.SESSION_SECRET,
    isProduction ? "production" : "development",
  );
}

function sign(payload: string): string {
  return createHmac("sha256", sessionSecret()).update(payload).digest("base64url");
}

/** Signed `userId.timestamp.signature` token stored in an httpOnly cookie. */
export function signSession(userId: string, issuedAt = Date.now()): string {
  const payload = `${userId}.${issuedAt}`;
  return `${payload}.${sign(payload)}`;
}

export function verifySession(
  token: string | undefined | null,
  now = Date.now(),
): string | null {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 3) return null;

  const [userId, issuedAtRaw, signature] = parts;
  const issuedAt = Number(issuedAtRaw);
  if (!userId || !signature || !Number.isFinite(issuedAt)) return null;
  if (issuedAt > now + MAX_FUTURE_SKEW_MS) return null;
  if (now - issuedAt > SESSION_MAX_AGE_SECONDS * 1000) return null;

  const expected = sign(`${userId}.${issuedAt}`);
  const receivedBuffer = Buffer.from(signature);
  const expectedBuffer = Buffer.from(expected);
  if (receivedBuffer.length !== expectedBuffer.length) return null;
  if (!timingSafeEqual(receivedBuffer, expectedBuffer)) return null;

  return userId;
}
