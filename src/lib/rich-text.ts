const ALLOWED_TAGS = new Set([
  "B",
  "STRONG",
  "I",
  "EM",
  "U",
  "S",
  "P",
  "DIV",
  "BR",
  "UL",
  "OL",
  "LI",
  "H1",
  "H2",
  "H3",
  "H4",
  "BLOCKQUOTE",
  "SPAN",
]);

const DANGEROUS_TAGS =
  "script|style|iframe|object|embed|link|meta|svg|math|form|input|button|textarea|select";

const ALIGN_BLOCK_TAGS = /^(p|div|h[1-6]|li|ul|ol|blockquote)$/i;

function sanitizeAttributes(tag: string, attributes: string): string {
  const kept: string[] = [];

  const dirMatch = attributes.match(
    /\bdir\s*=\s*("([^"]*)"|'([^']*)'|([^\s>]+))/i,
  );
  if (dirMatch) {
    const value = (dirMatch[2] ?? dirMatch[3] ?? dirMatch[4] ?? "")
      .toLowerCase()
      .trim();
    if (value === "rtl" || value === "ltr") {
      kept.push(`dir="${value}"`);
    }
  }

  if (ALIGN_BLOCK_TAGS.test(tag)) {
    const styleMatch = attributes.match(
      /\bstyle\s*=\s*("([^"]*)"|'([^']*)')/i,
    );
    if (styleMatch) {
      const style = styleMatch[2] ?? styleMatch[3] ?? "";
      const align = style.match(
        /text-align\s*:\s*(left|right|center|justify)/i,
      );
      if (align) {
        kept.push(`style="text-align: ${align[1].toLowerCase()}"`);
      }
    }
  }

  return kept.length > 0 ? ` ${kept.join(" ")}` : "";
}

export function sanitizeRichText(html: string): string {
  if (!html) return "";

  let output = html;

  output = output.replace(
    new RegExp(`<(${DANGEROUS_TAGS})\\b[\\s\\S]*?<\\/\\1>`, "gi"),
    "",
  );
  output = output.replace(
    new RegExp(`<(${DANGEROUS_TAGS})\\b[^>]*\\/?>`, "gi"),
    "",
  );

  output = output.replace(
    /<([a-zA-Z0-9]+)((?:[^>"']|"[^"]*"|'[^']*')*)>/g,
    (_match, rawTag: string, rawAttributes: string) => {
      const tag = rawTag.toLowerCase();
      if (!ALLOWED_TAGS.has(tag.toUpperCase())) return "";
      return `<${tag}${sanitizeAttributes(tag, rawAttributes || "")}>`;
    },
  );

  output = output.replace(/<\/([a-zA-Z0-9]+)\s*>/g, (_match, rawTag: string) => {
    const tag = String(rawTag).toLowerCase();
    return ALLOWED_TAGS.has(tag.toUpperCase()) ? `</${tag}>` : "";
  });

  return output.trim();
}

export function looksLikeRichText(html: string): boolean {
  return /<\/?(b|strong|i|em|u|s|p|div|br|ul|ol|li|h[1-4]|blockquote|span)\b/i.test(
    html,
  );
}