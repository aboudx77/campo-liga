import { createHmac, timingSafeEqual } from "node:crypto";

export const SESSION_COOKIE = "cl_session";
export const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 7;

function sessionSecret(): string {
  return process.env.SESSION_SECRET ?? "campo-liga-showcase-local-secret-2026";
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
  if (now - issuedAt > SESSION_MAX_AGE_SECONDS * 1000) return null;

  const expected = sign(`${userId}.${issuedAt}`);
  const receivedBuffer = Buffer.from(signature);
  const expectedBuffer = Buffer.from(expected);
  if (receivedBuffer.length !== expectedBuffer.length) return null;
  if (!timingSafeEqual(receivedBuffer, expectedBuffer)) return null;

  return userId;
}
