/**
 * Serializes JSON-LD for injection into a <script> tag. Plain JSON.stringify
 * leaves "<" intact, so user/admin content containing "</script>" could break
 * out of the tag.
 */
export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data)
    .replace(/</g, "\\u003c")
    .replace(/>/g, "\\u003e")
    .replace(/&/g, "\\u0026");
}
