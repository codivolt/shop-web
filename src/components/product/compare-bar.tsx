"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { ProductImage } from "@/components/product/product-image";
import { COMPARE_EVENT, type CompareItem, clearCompare, getCompare, removeCompare } from "@/lib/compare";

export function CompareBar() {
  const [items, setItems] = useState<CompareItem[]>([]);

  useEffect(() => {
    const sync = () => setItems(getCompare());
    sync();
    window.addEventListener(COMPARE_EVENT, sync);
    return () => window.removeEventListener(COMPARE_EVENT, sync);
  }, []);

  if (items.length === 0) return null;

  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-ink-900/95 backdrop-blur">
      <div className="container-page flex items-center gap-3 py-3">
        <div className="flex flex-1 items-center gap-2 overflow-x-auto">
          {items.map((item) => (
            <div
              key={item.id}
              className="flex shrink-0 items-center gap-2 rounded-xl border border-white/10 bg-ink-800 py-1 pe-1 ps-2"
            >
              <div className="relative h-9 w-9 overflow-hidden rounded-lg bg-ink-900">
                <ProductImage src={item.imageUrl} alt={`تصویر ${item.name}`} sizes="36px" />
              </div>
              <span className="max-w-28 truncate text-xs font-semibold text-stone-200">
                {item.name}
              </span>
              <button
                type="button"
                onClick={() => removeCompare(item.id)}
                aria-label={`حذف ${item.name} از مقایسه`}
                className="flex h-6 w-6 items-center justify-center rounded-md text-stone-500 transition hover:bg-white/5 hover:text-rose-300"
              >
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" aria-hidden>
                  <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                </svg>
              </button>
            </div>
          ))}
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={clearCompare}
            className="rounded-lg px-2 py-1.5 text-xs font-semibold text-stone-400 transition hover:text-stone-200"
          >
            پاک کردن
          </button>
          <Link
            href="/compare"
            className="inline-flex items-center gap-1.5 rounded-xl bg-brand-500 px-4 py-2 text-sm font-bold text-white shadow-sm shadow-brand-500/25 transition hover:bg-brand-400"
          >
            مقایسه ({items.length})
            <span aria-hidden>←</span>
          </Link>
        </div>
      </div>
    </div>
  );
}