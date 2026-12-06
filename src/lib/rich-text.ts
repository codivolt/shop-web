import sanitizeHtml from "sanitize-html";

// زیرمجموعه‌ی امنی از تگ‌های ویرایشگر محتوا؛ بقیه حذف می‌شوند و متن داخلشان می‌ماند.
const ALLOWED_TAGS = [
  "p",
  "br",
  "strong",
  "b",
  "em",
  "i",
  "u",
  "s",
  "ul",
  "ol",
  "li",
  "blockquote",
  "a",
  "h1",
  "h2",
  "h3",
  "h4",
  "code",
  "pre",
  "span",
  "div",
];

const TEXT_ALIGN_ONLY = {
  "text-align": [/^(left|right|center|justify)$/i],
};

// فقط همین تگ‌ها اجازه‌ی نگه‌داشتن text-align را دارند (مثل رفتار قبلی).
const allowedStyles: NonNullable<sanitizeHtml.IOptions["allowedStyles"]> = {
  p: TEXT_ALIGN_ONLY,
  div: TEXT_ALIGN_ONLY,
  h1: TEXT_ALIGN_ONLY,
  h2: TEXT_ALIGN_ONLY,
  h3: TEXT_ALIGN_ONLY,
  h4: TEXT_ALIGN_ONLY,
  li: TEXT_ALIGN_ONLY,
  ul: TEXT_ALIGN_ONLY,
  ol: TEXT_ALIGN_ONLY,
  blockquote: TEXT_ALIGN_ONLY,
};

export function sanitizeRichText(html: string): string {
  if (!html) return "";

  const cleaned = sanitizeHtml(html, {
    allowedTags: ALLOWED_TAGS,
    allowedAttributes: {
      "*": ["dir", "style"],
      a: ["href", "rel"],
    },
    allowedStyles,
    transformTags: {
      // لینک‌ها همیشه امن باز شوند.
      a: (tagName, attribs) => ({
        tagName,
        attribs: { ...attribs, rel: "noopener noreferrer" },
      }),
    },
  });

  // sanitize-html مقدار dir را اعتبارسنجی نمی‌کند؛ فقط rtl/ltr مجاز است.
  return cleaned
    .replace(/\sdir="([^"]*)"/gi, (match, value: string) =>
      /^(rtl|ltr)$/i.test(String(value).trim()) ? match : "",
    )
    .trim();
}

export function looksLikeRichText(html: string): boolean {
  return /<\/?(b|strong|i|em|u|s|p|div|br|ul|ol|li|h[1-4]|blockquote|span)\b/i.test(
    html,
  );
}
