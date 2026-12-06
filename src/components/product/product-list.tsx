"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { ProductGrid, Pagination, buttonStyles } from "@/components/ui";
import { ProductGridSkeleton } from "@/components/ui/skeleton";
import {
  fetchProductsPage,
  type ProductQueryFilters,
} from "@/lib/api/catalog-client";
import { canonicalQuery } from "@/lib/search-params";
import type { Paginated, Product } from "@/lib/types";

const INFINITE_SCROLL_MAX_PAGES = 5;

function responsiveLimit(width: number): number {
  if (width >= 1280) return 8;
  if (width >= 1024) return 6;
  if (width >= 640) return 4;
  return 3;
}

export function ProductList({
  initialData,
  filters,
  pageSize,
  pageQueryBase,
}: {
  initialData: Paginated<Product>;
  filters: ProductQueryFilters;
  pageSize: number;
  pageQueryBase: string;
}) {
  const total = initialData.total;

  const [limit, setLimit] = useState(pageSize);
  const [items, setItems] = useState<Product[]>(initialData.data);
  const [page, setPage] = useState(initialData.page);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const sentinelRef = useRef<HTMLDivElement | null>(null);
  const loadingRef = useRef(false);
  const lastLimitRef = useRef(pageSize);
  const filtersRef = useRef(filters);

  useEffect(() => {
    filtersRef.current = filters;
  }, [filters]);

  const totalPages = Math.max(1, Math.ceil(total / limit));

  useEffect(() => {
    const update = () => {
      const next = responsiveLimit(window.innerWidth);
      setLimit((previous) => (previous === next ? previous : next));
    };

    // اولین رندر را با تعداد اولیه (SSR) نگه می‌داریم تا از جابه‌جایی چیدمان
    // (CLS) هنگام hydrate جلوگیری شود؛ فقط در تغییر اندازهٔ صفحه تنظیم می‌شود.
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  useEffect(() => {
    if (lastLimitRef.current === limit) return;
    lastLimitRef.current = limit;

    let cancelled = false;
    setIsLoading(true);
    setError(null);

    fetchProductsPage(filtersRef.current, 1, limit)
      .then((response) => {
        if (cancelled) return;
        setItems(response.data);
        setPage(response.page);
      })
      .catch(() => {
        if (!cancelled) setError("بارگذاری محصولات با خطا مواجه شد. دوباره تلاش کنید.");
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [limit]);

  const loadMore = useCallback(async () => {
    if (loadingRef.current || page >= totalPages) return;

    loadingRef.current = true;
    setIsLoading(true);
    setError(null);

    try {
      const next = await fetchProductsPage(filtersRef.current, page + 1, limit);
      setItems((previous) => [...previous, ...next.data]);
      setPage(next.page);
    } catch {
      setError("بارگذاری محصولات با خطا مواجه شد. دوباره تلاش کنید.");
    } finally {
      loadingRef.current = false;
      setIsLoading(false);
    }
  }, [limit, page, totalPages]);

  useEffect(() => {
    const element = sentinelRef.current;
    if (!element) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) void loadMore();
      },
      { rootMargin: "300px" },
    );

    observer.observe(element);
    return () => observer.disconnect();
  }, [loadMore]);

  const hasMore = page < totalPages;
  const showPagination =
    totalPages > INFINITE_SCROLL_MAX_PAGES && (!hasMore || Boolean(error));

  const makeHref = (nextPage: number) => {
    const params = new URLSearchParams(pageQueryBase);
    if (nextPage > 1) params.set("page", String(nextPage));
    else params.delete("page");

    const query = canonicalQuery(params);
    return query ? `/products?${query}` : "/products";
  };

  return (
    <>
      <ProductGrid products={items} />

      <div
        ref={sentinelRef}
        className="mt-6 flex flex-col items-center gap-4"
        aria-live="polite"
      >
        {isLoading ? <ProductGridSkeleton count={Math.min(limit, 8)} /> : null}

        {error ? <p className="text-sm text-rose-500">{error}</p> : null}

        {!isLoading && !hasMore ? (
          <p className="text-sm text-stone-400">همه محصولات نمایش داده شد</p>
        ) : null}

        {!isLoading && hasMore ? (
          <button
            type="button"
            onClick={() => void loadMore()}
            className={buttonStyles({ size: "sm" })}
          >
            مشاهده محصولات بیشتر
          </button>
        ) : null}
      </div>

      {showPagination ? (
        <Pagination
          page={page}
          totalPages={totalPages}
          makeHref={makeHref}
          className="mt-6"
        />
      ) : null}
    </>
  );
}