"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";

import { cn } from "@/lib/cn";
import { SITE } from "@/lib/site";
import type { Brand, Category } from "@/lib/types";

const PRODUCT_LINKS = [
  { href: "/products", label: "همه محصولات" },
  { href: "/categories", label: "همه دسته‌بندی‌ها" },
  { href: "/cart", label: "سبد خرید" },
  { href: "/favorites", label: "علاقه‌مندی‌ها" },
];

const ACCOUNT_LINKS = [
  { href: "/account", label: "حساب من" },
  { href: "/orders", label: "سفارش‌های من" },
  { href: "/login", label: "ورود / ثبت‌نام" },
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

function MenuLink({
  href,
  label,
  dotClass,
}: {
  href: string;
  label: string;
  dotClass?: string;
}) {
  return (
    <Link
      href={href}
      className="flex items-center justify-between gap-3 rounded-xl px-2 py-2 text-xs font-semibold text-stone-500 transition hover:bg-white/10 hover:text-white"
    >
      <span className="flex min-w-0 items-center gap-2.5">
        {dotClass ? (
          <span aria-hidden className={cn("h-1.5 w-1.5 shrink-0 rounded-full", dotClass)} />
        ) : null}
        <span className="line-clamp-1">{label}</span>
      </span>
      <span aria-hidden className="shrink-0 text-stone-400">
        ←
      </span>
    </Link>
  );
}

export function MainMenu({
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
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="منوی اصلی"
        aria-controls="main-menu"
        aria-expanded={open}
        className="grid h-10 w-10 shrink-0 place-items-center rounded-full glass-strong text-white ring-1 ring-white/20 transition hover:bg-white/20 active:scale-95"
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden>
          <path
            d="M4 8h16M4 12h16M4 16h16"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
      </button>

      <div
        aria-hidden
        onClick={() => setOpen(false)}
        className={cn(
          "fixed inset-0 z-40 bg-ink-950/40 backdrop-blur-sm transition-opacity duration-300",
          open ? "opacity-100" : "pointer-events-none opacity-0",
        )}
      />

      <aside
        id="main-menu"
        aria-label="منوی اصلی"
        aria-hidden={!open}
        inert={!open}
        className={cn(
          "fixed inset-y-0 right-0 z-50 flex w-[min(22rem,92vw)] flex-col border-s border-white/12 glass-strong transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
          open ? "translate-x-0" : "translate-x-full",
        )}
      >
        <div className="flex items-center justify-between gap-3 border-b border-white/10 px-5 py-4">
          <div className="flex items-center gap-3">
            <span className="relative flex h-11 w-11 items-center justify-center overflow-hidden rounded-full ring-1 ring-white/20">
              <Image
                src="/rollchi-logo.webp"
                alt="لوگوی رولچی"
                width={88}
                height={88}
                className="h-full w-full object-cover"
              />
            </span>
            <div>
              <p className="font-display text-xl leading-none text-white">{SITE.name}</p>
              <p className="mt-1 text-[10px] tracking-[0.24em] text-stone-400">ROLL YOUR OWN</p>
            </div>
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
          className="flex-1 overflow-y-auto px-5 pb-8 custom-scrollbar"
          onClick={(event) => {
            if ((event.target as HTMLElement).closest("a")) setOpen(false);
          }}
        >
          <Group title="محصولات" count={PRODUCT_LINKS.length} open>
            {PRODUCT_LINKS.map((link) => (
              <MenuLink key={link.href} href={link.href} label={link.label} />
            ))}
          </Group>

          <Group title="دسته‌بندی محصولات" count={categories.length} open>
            {categories.length === 0 ? (
              <p className="px-2 text-xs text-stone-400">هنوز دسته‌بندی‌ای ثبت نشده است.</p>
            ) : (
              categories.map((category) => (
                <MenuLink
                  key={category.id}
                  href={`/products?category=${category.slug}`}
                  label={category.name}
                  dotClass="bg-acid-magenta"
                />
              ))
            )}
          </Group>

          <Group title="برندها" count={brands.length} open>
            {brands.length === 0 ? (
              <p className="px-2 text-xs text-stone-400">هنوز برندی ثبت نشده است.</p>
            ) : (
              brands.map((brand) => (
                <MenuLink
                  key={brand.id}
                  href={`/products?brand=${brand.slug}`}
                  label={brand.name}
                  dotClass="bg-acid-cyan"
                />
              ))
            )}
          </Group>

          <Group title="حساب کاربری" count={ACCOUNT_LINKS.length}>
            {ACCOUNT_LINKS.map((link) => (
              <MenuLink key={link.href} href={link.href} label={link.label} />
            ))}
          </Group>

          <Group title="تماس با ما">
            <a
              href={`tel:${SITE.phone}`}
              className="flex items-center justify-between gap-3 rounded-xl px-2 py-2 text-xs font-semibold text-stone-500 transition hover:bg-white/10 hover:text-white"
            >
              <span className="flex items-center gap-2.5">
                <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-acid-lime" />
                <span dir="ltr" className="tabular-nums">
                  {SITE.phone}
                </span>
              </span>
              <span aria-hidden className="text-stone-400">
                ☎
              </span>
            </a>
            <a
              href={`mailto:${SITE.email}`}
              className="flex items-center justify-between gap-3 rounded-xl px-2 py-2 text-xs font-semibold text-stone-500 transition hover:bg-white/10 hover:text-white"
            >
              <span className="flex items-center gap-2.5">
                <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-acid-yellow" />
                <span className="line-clamp-1" dir="ltr">
                  {SITE.email}
                </span>
              </span>
              <span aria-hidden className="text-stone-400">
                ✉
              </span>
            </a>
            <p className="flex items-center gap-2.5 px-2 py-2 text-xs font-semibold text-stone-500">
              <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-acid-orange" />
              {SITE.address}
            </p>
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
