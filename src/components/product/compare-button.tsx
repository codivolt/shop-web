"use client";

import { useEffect, useState } from "react";

import { cn } from "@/lib/cn";
import {
  COMPARE_EVENT,
  type CompareItem,
  isComparing,
  toggleCompare,
} from "@/lib/compare";

export function CompareButton({
  product,
  className,
  withLabel = false,
}: {
  product: CompareItem;
  className?: string;
  withLabel?: boolean;
}) {
  const [active, setActive] = useState(false);

  useEffect(() => {
    const sync = () => setActive(isComparing(product.id));
    sync();
    window.addEventListener(COMPARE_EVENT, sync);
    return () => window.removeEventListener(COMPARE_EVENT, sync);
  }, [product.id]);

  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={(event) => {
        event.preventDefault();
        event.stopPropagation();
        toggleCompare(product);
        setActive(isComparing(product.id));
      }}
      aria-label={active ? "حذف از مقایسه" : "افزودن به مقایسه"}
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-xl border text-stone-400 transition",
        withLabel
          ? "h-11 px-4 text-sm font-semibold"
          : "h-9 w-9",
        active
          ? "border-brand-400/50 bg-brand-500/15 text-brand-300"
          : "border-white/10 bg-white/5 hover:border-brand-400/50 hover:text-brand-300",
        className,
      )}
    >
      <svg
        width={withLabel ? 18 : 16}
        height={withLabel ? 18 : 16}
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden
      >
        <path
          d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      {withLabel ? (active ? "در حال مقایسه" : "افزودن به مقایسه") : null}
    </button>
  );
}