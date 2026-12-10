/**
 * Serialize JSON-LD for an inline `<script type="application/ld+json">` tag.
 *
 * `<` is escaped to `\u003c` so catalog or dictionary strings can never close
 * the script element early (`</script>` injection) or open an HTML comment.
 * The escape is transparent once the JSON is parsed by crawlers.
 */
export function serializeJsonLd(value: unknown): string {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}
