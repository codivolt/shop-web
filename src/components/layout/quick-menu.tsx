"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { cn } from "@/lib/cn";
import type { Brand, Category } from "@/lib/types";

const PAGES = [
  { href: "/products", label: "همه محصولات" },
  { href: "/categories", label: "همه دسته‌بندی‌ها" },
  { href: "/cart", label: "سبد خرید" },
  { href: "/favorites", label: "علاقه‌مندی‌ها" },
  { href: "/account", label: "حساب من" },
];

function Chevron() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden
      className="shrink-0 text-stone-400 transition-transform duration-300 group-open:rotate-180"
    >
      <path d="m6 9 6 6 6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function Group({
  title,
  count,
  children,
  open = false,
}: {
  title: string;
  count?: number;
  children: React.ReactNode;
  open?: boolean;
}) {
  return (
    <details open={open} className="group border-b border-white/10 last:border-b-0">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-3 py-3.5 text-sm font-bold text-white [&::-webkit-details-marker]:hidden">
        <span className="flex items-center gap-2">
          {title}
          {typeof count === "number" ? (
            <span className="rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-black text-stone-400">
              {count}
            </span>
          ) : null}
        </span>
        <Chevron />
      </summary>
      <div className="grid gap-1 pb-4">{children}</div>
    </details>
  );
}

export function QuickMenu({
  categories,
  brands,
}: {
  categories: Category[];
  brands: Brand[];
}) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  return (
    <>
      {/* دکمه‌ی سه‌نقطه در لبه‌ی راست */}
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="منوی دسترسی سریع"
        aria-expanded={open}
        className="glass-strong fixed right-2 top-1/2 z-40 flex -translate-y-1/2 flex-col items-center gap-1 rounded-full px-2 py-3 text-white shadow-2xl shadow-black/50 transition hover:bg-white/20 active:scale-95"
      >
        <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-acid-magenta" />
        <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-acid-yellow" />
        <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-acid-cyan" />
      </button>

      <div
        aria-hidden
        onClick={() => setOpen(false)}
        className={cn(
          "fixed inset-0 z-40 bg-ink-950/60 backdrop-blur-sm transition-opacity duration-300",
          open ? "opacity-100" : "pointer-events-none opacity-0",
        )}
      />

      <aside
        aria-label="منوی دسترسی سریع"
        aria-hidden={!open}
        inert={!open}
        className={cn(
          "fixed inset-y-0 right-0 z-50 flex w-[min(22rem,92vw)] flex-col border-s border-white/12 bg-ink-950/70 backdrop-blur-2xl transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
          open ? "translate-x-0" : "translate-x-full",
        )}
      >
        <div className="flex items-center justify-between gap-3 border-b border-white/10 px-5 py-4">
          <div>
            <p className="font-display text-xl leading-none text-white">رولچی</p>
            <p className="mt-1 text-[10px] tracking-[0.24em] text-stone-400">QUICK MENU</p>
          </div>
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="بستن منو"
            className="grid h-9 w-9 place-items-center rounded-full border border-white/12 bg-white/5 text-stone-400 transition hover:text-white"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden>
              <path d="M6 6l12 12M18 6 6 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </button>
        </div>

        <div
          className="flex-1 overflow-y-auto px-5 pb-8"
          onClick={(event) => {
            if ((event.target as HTMLElement).closest("a")) setOpen(false);
          }}
        >
          <Group title="دسته‌بندی‌ها" count={categories.length} open>
            {categories.length === 0 ? (
              <p className="text-xs text-stone-400">هنوز دسته‌بندی‌ای ثبت نشده است.</p>
            ) : (
              categories.map((category) => (
                <Link
                  key={category.id}
                  href={`/products?category=${category.slug}`}
                  className="flex items-center gap-3 rounded-xl px-2 py-2 text-xs font-semibold text-stone-500 transition hover:bg-white/10 hover:text-white"
                >
                  <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-acid-magenta" />
                  <span className="line-clamp-1">{category.name}</span>
                </Link>
              ))
            )}
          </Group>

          <Group title="برندها" count={brands.length}>
            {brands.length === 0 ? (
              <p className="text-xs text-stone-400">هنوز برندی ثبت نشده است.</p>
            ) : (
              brands.map((brand) => (
                <Link
                  key={brand.id}
                  href={`/products?brand=${brand.slug}`}
                  className="flex items-center gap-3 rounded-xl px-2 py-2 text-xs font-semibold text-stone-500 transition hover:bg-white/10 hover:text-white"
                >
                  <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-acid-cyan" />
                  <span className="line-clamp-1">{brand.name}</span>
                </Link>
              ))
            )}
          </Group>

          <Group title="همه‌چیز">
            {PAGES.map((page) => (
              <Link
                key={page.href}
                href={page.href}
                className="flex items-center justify-between gap-3 rounded-xl px-2 py-2.5 text-xs font-semibold text-stone-500 transition hover:bg-white/10 hover:text-white"
              >
                {page.label}
                <span aria-hidden className="text-stone-400">
                  ←
                </span>
              </Link>
            ))}
          </Group>
        </div>

        <div className="border-t border-white/10 px-5 py-4">
          <p className="text-[10px] leading-5 text-stone-400">
            بدون مواد نگهدارنده · از دل شهر تا خونه‌ی تو
          </p>
        </div>
      </aside>
    </>
  );
}
