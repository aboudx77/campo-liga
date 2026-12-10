import { getSiteUrl } from "@/lib/utils/site-url";

/**
 * Same-origin guard for mutating API routes (defence-in-depth behind the
 * SameSite=Lax session cookie). It compares the browser-supplied `Origin`
 * (preferred) or `Referer` against the request origin, the configured site
 * URL and the request `Host`.
 *
 * A request with neither header (server-to-server calls, Playwright API
 * requests, curl) is allowed — there is no ambient browser credential to abuse.
 */
export function assertSameOrigin(request: Request): Response | null {
  const allowed = allowedOrigins(request);

  const origin = request.headers.get("origin");
  if (origin !== null) {
    if (origin === "null" || !allowed.has(origin)) return originMismatch();
    return null;
  }

  const referer = request.headers.get("referer");
  if (referer !== null) {
    let refererOrigin: string;
    try {
      refererOrigin = new URL(referer).origin;
    } catch {
      return originMismatch();
    }
    if (!allowed.has(refererOrigin)) return originMismatch();
  }

  return null;
}

function allowedOrigins(request: Request): Set<string> {
  const origins = new Set<string>();

  try {
    origins.add(new URL(request.url).origin);
  } catch {
    // Malformed request URL: keep whatever else we can derive.
  }

  try {
    origins.add(new URL(getSiteUrl()).origin);
  } catch {
    // A broken NEXT_PUBLIC_APP_URL must not weaken the guard silently; ignore it.
  }

  const host = request.headers.get("host")?.trim();
  if (host) {
    origins.add(`http://${host}`);
    origins.add(`https://${host}`);
  }

  return origins;
}

function originMismatch(): Response {
  return Response.json(
    {
      error: {
        code: "CSRF_ORIGIN_MISMATCH",
        message: "Cross-origin request blocked.",
      },
    },
    { status: 403 },
  );
}
