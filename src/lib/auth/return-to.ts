const CONTROL_CHAR_PATTERN = /[\u0000-\u001f\u007f]/;

/**
 * Accept only same-origin relative paths so `returnTo` / `next` can never be
 * used as an open redirect. Protocol-relative (`//`), absolute URLs, backslash
 * smuggling, and control characters are rejected.
 */
export function sanitizeReturnTo(raw: string | null | undefined): string | null {
  if (!raw) return null;
  if (!raw.startsWith("/")) return null;
  if (raw.startsWith("//")) return null;
  if (raw.includes("\\")) return null;
  if (CONTROL_CHAR_PATTERN.test(raw)) return null;
  return raw;
}
