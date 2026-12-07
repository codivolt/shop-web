"use client";

import type { ReactNode } from "react";

import { cn } from "@/lib/cn";
import { formatNumber } from "@/lib/format";

export type SearchSuggestionType = "product" | "category" | "brand";

export interface SearchSuggestion {
  type: SearchSuggestionType;
  label: string;
  value: string;
  count?: number;
}

const TYPE_META: Record<
  SearchSuggestionType,
  { label: string; tile: string; icon: ReactNode }
> = {
  product: {
    label: "محصول",
    tile: "bg-brand-500/15 text-brand-300 ring-brand-400/25",
    icon: (
      <svg width="17" height="17" viewBox="0 0 24 24" fill="none" aria-hidden>
        <path
          d="M21 8V6a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v2M4 10v10a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V10"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path d="M8 14h8M12 10v8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    ),
  },
  category: {
    label: "دسته‌بندی",
    tile: "bg-emerald-500/15 text-emerald-300 ring-emerald-400/25",
    icon: (
      <svg width="17" height="17" viewBox="0 0 24 24" fill="none" aria-hidden>
        <rect x="3" y="3" width="7" height="7" rx="2" stroke="currentColor" strokeWidth="1.7" />
        <rect x="14" y="3" width="7" height="7" rx="2" stroke="currentColor" strokeWidth="1.7" />
        <rect x="3" y="14" width="7" height="7" rx="2" stroke="currentColor" strokeWidth="1.7" />
        <rect x="14" y="14" width="7" height="7" rx="2" stroke="currentColor" strokeWidth="1.7" />
      </svg>
    ),
  },
  brand: {
    label: "برند",
    tile: "bg-violet-500/15 text-violet-300 ring-violet-400/25",
    icon: (
      <svg width="17" height="17" viewBox="0 0 24 24" fill="none" aria-hidden>
        <path
          d="m12 3 2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.4 6.8 19.1l1-5.8L3.5 9.2l5.9-.9L12 3Z"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinejoin="round"
        />
      </svg>
    ),
  },
};

function ArrowGlyph({ className }: { className?: string }) {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden className={className}>
      <path d="M19 12H5M12 5l-7 7 7 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function RowArrow({ highlighted }: { highlighted: boolean }) {
  return (
    <span
      className={cn(
        "grid h-8 w-8 shrink-0 place-items-center rounded-lg transition-all duration-200",
        highlighted
          ? "bg-brand-500/20 text-brand-200"
          : "text-stone-400 group-hover:bg-white/8 group-hover:text-white group-hover:-translate-x-0.5",
      )}
    >
      <ArrowGlyph />
    </span>
  );
}

export function SuggestionItem({
  suggestion,
  isHighlighted,
  onSelect,
  onHighlight,
  onClearHighlight,
}: {
  suggestion: SearchSuggestion;
  isHighlighted: boolean;
  onSelect: (suggestion: SearchSuggestion) => void;
  onHighlight: () => void;
  onClearHighlight: () => void;
}) {
  const meta = TYPE_META[suggestion.type];

  return (
    <button
      type="button"
      role="option"
      aria-selected={isHighlighted}
      onClick={() => onSelect(suggestion)}
      onMouseEnter={onHighlight}
      onMouseLeave={onClearHighlight}
      className={cn(
        "group flex w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-right transition-colors",
        isHighlighted ? "bg-brand-500/12 ring-1 ring-inset ring-brand-400/25" : "hover:bg-white/5",
      )}
    >
      <span className={cn("grid h-10 w-10 shrink-0 place-items-center rounded-xl ring-1 ring-inset", meta.tile)}>
        {meta.icon}
      </span>

      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-semibold text-white transition-colors group-hover:text-brand-200">
          {suggestion.label}
        </span>
        <span className="mt-0.5 flex items-center gap-2 text-[11px] text-stone-400">
          <span>{meta.label}</span>
          {suggestion.count ? (
            <span className="inline-flex items-center gap-1">
              <span aria-hidden className="h-1 w-1 rounded-full bg-stone-300" />
              {formatNumber(suggestion.count)} مورد
            </span>
          ) : null}
        </span>
      </span>

      <RowArrow highlighted={isHighlighted} />
    </button>
  );
}

export function RecentSearchItem({
  query,
  onSelect,
}: {
  query: string;
  onSelect: (query: string) => void;
}) {
  return (
    <button
      type="button"
      onClick={() => onSelect(query)}
      className="group flex w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-right transition-colors hover:bg-white/5"
    >
      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-white/5 text-stone-400 ring-1 ring-inset ring-white/10">
        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" aria-hidden>
          <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.6" />
          <path d="M12 7v5l3 2" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      </span>
      <span className="min-w-0 flex-1 truncate text-sm font-semibold text-stone-700 transition-colors group-hover:text-white">
        {query}
      </span>
      <RowArrow highlighted={false} />
    </button>
  );
}

export function TrendingSearchItem({
  query,
  count,
  onSelect,
}: {
  query: string;
  count: number;
  onSelect: (query: string) => void;
}) {
  return (
    <button
      type="button"
      onClick={() => onSelect(query)}
      className="group flex w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-right transition-colors hover:bg-white/5"
    >
      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-amber-500/12 text-amber-300 ring-1 ring-inset ring-amber-400/25">
        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" aria-hidden>
          <path
            d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2Z"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-semibold text-stone-700 transition-colors group-hover:text-white">
          {query}
        </span>
        <span className="mt-0.5 block text-[11px] text-stone-400">{formatNumber(count)} جستجو</span>
      </span>
      <RowArrow highlighted={false} />
    </button>
  );
}

export function SearchSectionHeader({
  title,
  icon,
  count,
  onClear,
}: {
  title: string;
  icon: ReactNode;
  count?: number;
  onClear?: () => void;
}) {
  return (
    <div className="flex items-center justify-between gap-3 px-2 pb-1.5 pt-3">
      <div className="flex items-center gap-2">
        <span className="text-brand-300">{icon}</span>
        <span className="text-[11px] font-bold tracking-wide text-stone-500">{title}</span>
        {count !== undefined ? (
          <span className="rounded-full bg-white/8 px-1.5 py-0.5 text-[10px] font-semibold text-stone-400">
            {formatNumber(count)}
          </span>
        ) : null}
      </div>
      {onClear ? (
        <button
          type="button"
          onClick={onClear}
          className="rounded-lg px-2 py-1 text-[11px] font-semibold text-stone-400 transition-colors hover:bg-white/8 hover:text-white"
        >
          پاک کردن
        </button>
      ) : null}
    </div>
  );
}

export function SearchLoadingSkeleton() {
  return (
    <div className="animate-pulse space-y-1 p-2" aria-hidden>
      {[...Array(4)].map((_, index) => (
        <div key={index} className="flex items-center gap-3 px-1 py-2.5">
          <div className="h-10 w-10 shrink-0 rounded-xl bg-white/8" />
          <div className="flex-1 space-y-2">
            <div className="h-3.5 w-2/3 rounded-full bg-white/8" />
            <div className="h-3 w-1/3 rounded-full bg-white/5" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function SearchEmptyState({ query }: { query?: string }) {
  return (
    <div className="flex flex-col items-center gap-3 px-6 py-8 text-center">
      <span className="grid h-14 w-14 place-items-center rounded-2xl bg-brand-500/12 text-brand-300 ring-1 ring-inset ring-brand-400/25">
        <svg width="26" height="26" viewBox="0 0 24 24" fill="none" aria-hidden>
          <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="1.8" />
          <path d="M16.5 16.5 21 21" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      </span>
      <div>
        <p className="text-sm font-bold text-white">پیشنهادی پیدا نشد</p>
        <p className="mt-1 text-xs leading-6 text-stone-400">
          {query ? `برای «${query}» پیشنهادی نداریم؛ کل نتایج را ببینید.` : "عبارت دیگری را امتحان کنید."}
        </p>
      </div>
    </div>
  );
}
