export function firstQueryValue(
  value: string | string[] | undefined,
): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

/**
 * Serializes query parameters in the alphabetical order that src/proxy.ts
 * enforces, so generated links never need a redirect hop.
 */
export function canonicalQuery(params: URLSearchParams): string {
  return new URLSearchParams(
    [...params.entries()].sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0)),
  ).toString();
}
