import Image from "next/image";

import { absoluteImage } from "@/lib/format";
import { cn } from "@/lib/cn";

// Next's optimizer rejects private/local hosts ("url parameter is not allowed"),
// and the demo seed images come from a host that blocks server-side fetches.
function bypassOptimizer(url: string) {
  if (url.startsWith("data:") || url.startsWith("blob:")) return true;
  try {
    const { hostname } = new URL(url);
    if (hostname === "picsum.photos") return true;
    if (hostname === "localhost" || hostname === "0.0.0.0" || hostname === "::1") return true;
    if (hostname.endsWith(".local")) return true;
    const octets = hostname.split(".").map(Number);
    if (octets.length !== 4 || octets.some((octet) => Number.isNaN(octet))) return false;
    const [a, b] = octets;
    return (
      a === 10 ||
      a === 127 ||
      (a === 169 && b === 254) ||
      (a === 172 && b >= 16 && b <= 31) ||
      (a === 192 && b === 168)
    );
  } catch {
    return false;
  }
}

export function ProductImage({
  src,
  alt,
  sizes,
  priority,
  className,
}: {
  src: string | null | undefined;
  alt: string;
  sizes: string;
  priority?: boolean;
  className?: string;
}) {
  const normalized = absoluteImage(src);

  if (!normalized) {
    return (
      <div className="flex flex-col justify-center items-center gap-3 bg-gradient-to-br from-ink-900 via-ink-800 to-brand-500/10 w-full h-full text-stone-500">
        <svg width="44" height="44" viewBox="0 0 24 24" fill="none" aria-hidden>
          <path
            d="M4 7.5A2.5 2.5 0 0 1 6.5 5h11A2.5 2.5 0 0 1 20 7.5v9A2.5 2.5 0 0 1 17.5 19h-11A2.5 2.5 0 0 1 4 16.5v-9Z"
            stroke="currentColor"
            strokeWidth="1.5"
          />
          <circle cx="9" cy="10" r="1.5" fill="currentColor" />
          <path
            d="m4.8 16.5 4.3-3.9a1.4 1.4 0 0 1 1.9 0l2.1 1.9 2.2-2a1.4 1.4 0 0 1 1.9 0l3 2.7"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </svg>
        <span className="font-medium text-[11px] text-stone-400">بدون تصویر</span>
      </div>
    );
  }

  return (
    <Image
      src={normalized}
      alt={alt}
      fill
      sizes={sizes}
      priority={priority}
      unoptimized={bypassOptimizer(normalized)}
      className={cn("object-cover", className)}
    />
  );
}
