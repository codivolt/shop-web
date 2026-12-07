"use client";

import { useEffect, useMemo, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { fetchSearchSuggestions } from "@/lib/api/search";
import {
  clearRecentSearches,
  getRecentSearches,
  getTrendingSearches,
  type RecentSearch,
  type TrendingSearch,
} from "@/lib/recent-searches";
import {
  RecentSearchItem,
  SearchEmptyState,
  SearchLoadingSkeleton,
  SearchSectionHeader,
  SuggestionItem,
  TrendingSearchItem,
  type SearchSuggestion,
} from "./search-result-items";

export function SearchAutocomplete({
  value,
  onChange,
  onSubmit,
  onClose,
  isOpen,
  inputRef,
}: {
  value: string;
  onChange: (value: string) => void;
  onSubmit: (query: string) => void;
  onClose: () => void;
  isOpen: boolean;
  inputRef: React.RefObject<HTMLInputElement | null>;
}) {
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  const [suggestions, setSuggestions] = useState<SearchSuggestion[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [trendingSearches] = useState<TrendingSearch[]>(getTrendingSearches);
  const [recentSearches, setRecentSearches] =
    useState<RecentSearch[]>(getRecentSearches);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const abortRef = useRef<AbortController | null>(null);

  const query = value.trim();
  const visibleSuggestions = useMemo(
    () => (query ? suggestions : []),
    [query, suggestions],
  );

  useEffect(() => {
    if (!isOpen || !query) {
      abortRef.current?.abort();
      setSuggestions([]);
      setIsLoading(false);
      return;
    }

    const timer = setTimeout(async () => {
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;
      setIsLoading(true);

      try {
        const results = await fetchSearchSuggestions(query, controller.signal);
        setSuggestions(
          results.map((result) => ({
            type: result.type,
            label: result.title,
            value: result.title,
            count: result.count,
          })),
        );
        setHighlightedIndex(-1);
      } catch {
        if (!controller.signal.aborted) setSuggestions([]);
      } finally {
        if (!controller.signal.aborted) setIsLoading(false);
      }
    }, 250);

    return () => clearTimeout(timer);
  }, [query, isOpen]);

  useEffect(() => () => abortRef.current?.abort(), []);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      const maxIndex = visibleSuggestions.length - 1;
      if (maxIndex < 0) return;

      // The input's own handler owns Enter; skip it here to avoid double submit.
      if (event.key === "Enter" && event.target === inputRef.current) return;

      switch (event.key) {
        case "ArrowDown":
          event.preventDefault();
          setHighlightedIndex((prev) => Math.min(prev + 1, maxIndex));
          break;
        case "ArrowUp":
          event.preventDefault();
          setHighlightedIndex((prev) => Math.max(prev - 1, -1));
          break;
        case "Enter":
          event.preventDefault();
          if (highlightedIndex >= 0 && visibleSuggestions[highlightedIndex]) {
            onSubmit(visibleSuggestions[highlightedIndex].value);
          } else if (query) {
            onSubmit(query);
          }
          break;
        case "Escape":
          onClose();
          inputRef.current?.blur();
          break;
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, visibleSuggestions, highlightedIndex, query, onSubmit, onClose, inputRef]);

  useEffect(() => {
    if (!isOpen) return;

    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node;
      const insideDropdown = dropdownRef.current?.contains(target);
      const insideInput = inputRef.current?.contains(target);
      if (!insideDropdown && !insideInput) onClose();
    };

    document.addEventListener("pointerdown", handleClickOutside);
    return () => document.removeEventListener("pointerdown", handleClickOutside);
  }, [isOpen, onClose, inputRef]);

  const selectQuery = (nextQuery: string) => {
    onChange(nextQuery);
    onSubmit(nextQuery);
  };

  const handleClearRecent = () => {
    clearRecentSearches();
    setRecentSearches([]);
  };

  const hasSuggestions = visibleSuggestions.length > 0;
  const hasRecent = recentSearches.length > 0;
  const hasTrending = trendingSearches.length > 0;
  const showEmpty = Boolean(query) && !isLoading && !hasSuggestions;
  const showLoading = Boolean(query) && isLoading && !hasSuggestions;
  const showIntro = !query && !hasRecent && !hasTrending;

  const renderList = () => {
    if (showLoading) return <SearchLoadingSkeleton />;

    if (query) {
      if (showEmpty) return <SearchEmptyState query={query} />;

      return (
        <div className="p-1.5">
          <SearchSectionHeader
            title="پیشنهادها"
            count={visibleSuggestions.length}
            icon={
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden>
                <path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M18.4 5.6l-2.1 2.1M7.7 16.3l-2.1 2.1" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
              </svg>
            }
          />
          <div className="space-y-0.5">
            {visibleSuggestions.map((suggestion, index) => (
              <SuggestionItem
                key={`${suggestion.type}-${suggestion.value}-${index}`}
                suggestion={suggestion}
                isHighlighted={index === highlightedIndex}
                onSelect={(item) => selectQuery(item.value)}
                onHighlight={() => setHighlightedIndex(index)}
                onClearHighlight={() => setHighlightedIndex(-1)}
              />
            ))}
          </div>
        </div>
      );
    }

    return (
      <div className="p-1.5">
        {hasTrending ? (
          <div>
            <SearchSectionHeader
              title="جستجوهای رایج"
              count={trendingSearches.length}
              icon={
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden>
                  <path d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
                </svg>
              }
            />
            <div className="space-y-0.5">
              {trendingSearches.slice(0, 6).map((trending) => (
                <TrendingSearchItem
                  key={trending.query}
                  query={trending.query}
                  count={trending.count}
                  onSelect={selectQuery}
                />
              ))}
            </div>
          </div>
        ) : null}

        {hasRecent ? (
          <div>
            <SearchSectionHeader
              title="جستجوهای اخیر"
              onClear={handleClearRecent}
              icon={
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden>
                  <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.6" />
                  <path d="M12 7v5l3 2" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
                </svg>
              }
            />
            <div className="space-y-0.5">
              {recentSearches.map((recent) => (
                <RecentSearchItem
                  key={recent.query}
                  query={recent.query}
                  onSelect={selectQuery}
                />
              ))}
            </div>
          </div>
        ) : null}

        {showIntro ? (
          <div className="flex flex-col items-center gap-2 px-6 py-8 text-center">
            <span className="grid h-12 w-12 place-items-center rounded-2xl bg-white/5 text-stone-400 ring-1 ring-inset ring-white/10">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden>
                <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="1.8" />
                <path d="M16.5 16.5 21 21" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
              </svg>
            </span>
            <p className="text-sm font-semibold text-stone-600">دنبال چی می‌گردی؟</p>
            <p className="text-xs text-stone-400">اسم محصول، دسته یا برند را تایپ کن.</p>
          </div>
        ) : null}
      </div>
    );
  };

  const preventBlur = (event: React.PointerEvent) => event.preventDefault();

  const panel = (
    <div
      ref={dropdownRef}
      className="search-pop fixed inset-x-3 top-[4.5rem] z-[70] sm:absolute sm:inset-x-0 sm:top-full sm:mt-2.5"
    >
      <div
        role="listbox"
        id="header-search-suggestions"
        aria-label="پیشنهادات جستجو"
        className="glass-strong overflow-hidden rounded-2xl bg-ink-900/85 shadow-[0_30px_70px_-24px_rgba(0,0,0,0.95)] sm:rounded-3xl"
      >
        <div className="custom-scrollbar max-h-[min(56vh,25rem)] overflow-y-auto overscroll-contain">
          <div onPointerDown={preventBlur}>{renderList()}</div>
        </div>

        {query ? (
          <div
            className="border-t border-white/8 bg-ink-950/40 p-2.5"
            onPointerDown={preventBlur}
          >
            <Button
              type="button"
              onClick={() => onSubmit(query)}
              className="h-11 w-full rounded-xl text-sm"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden>
                <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="1.9" />
                <path d="M16.5 16.5 21 21" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
              </svg>
              جستجوی «{query}»
            </Button>
          </div>
        ) : null}
      </div>
    </div>
  );

  if (!isOpen) return null;

  return panel;
}
