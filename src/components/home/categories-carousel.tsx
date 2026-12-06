"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";

import { ProductImage } from "@/components/product/product-image";
import { SPLASH_TONES } from "@/lib/home-content";
import { cn } from "@/lib/cn";
import type { Category } from "@/lib/types";

const AUTOPLAY_MS = 3800;

const ORBIT_RING =
  "bg-[conic-gradient(from_120deg,#ec1e79,#f47c20,#ffe100,#8cc63f,#00a0e3,#8a2be2,#ec1e79)]";

/**
 * کاروسل دایره‌ای دسته‌بندی‌ها، درست زیر نوار برند رولچی.
 * هر دسته یک مدال گِرد شیشه‌ای است، با پخش خودکار نرم و اسکرول لمسی.
 */
export function CategoriesCarousel({ categories }: { categories: Category[] }) {
  const trackRef = useRef<HTMLDivElement>(null);
  const sectionRef = useRef<HTMLElement>(null);
  const rafRef = useRef<number | null>(null);
  const [paused, setPaused] = useState(false);
  const [visible, setVisible] = useState(true);
  const [pageVisible, setPageVisible] = useState(true);
  const [active, setActive] = useState(0);

  const step = useCallback((direction: 1 | -1, smooth = true) => {
    const el = trackRef.current;
    if (!el) return;

    const rtl = getComputedStyle(el).direction === "rtl";
    const max = Math.abs(el.scrollWidth - el.clientWidth);
    if (max < 8) return;

    const first = el.firstElementChild as HTMLElement | null;
    const amount = (first?.offsetWidth ?? 160) + 20;
    const pos = Math.abs(el.scrollLeft);
    const behavior = smooth ? "smooth" : "auto";

    if (direction === 1 && pos >= max - 12) {
      el.scrollTo({ left: 0, behavior });
      return;
    }
    if (direction === -1 && pos <= 12) {
      el.scrollTo({ left: rtl ? -max : max, behavior });
      return;
    }

    el.scrollBy({ left: rtl ? -direction * amount : direction * amount, behavior });
  }, []);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => setVisible(entry.isIntersecting),
      { threshold: 0.1 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const update = () => setPageVisible(!document.hidden);
    document.addEventListener("visibilitychange", update);
    return () => document.removeEventListener("visibilitychange", update);
  }, []);

  useEffect(() => {
    if (paused || !visible || !pageVisible || categories.length < 2) return;
    const timer = window.setInterval(() => step(1, false), AUTOPLAY_MS);
    return () => window.clearInterval(timer);
  }, [paused, visible, pageVisible, step, categories.length]);

  const syncActive = useCallback(() => {
    if (rafRef.current !== null) return;
    rafRef.current = window.requestAnimationFrame(() => {
      rafRef.current = null;
      const el = trackRef.current;
      if (!el) return;
      const center = el.getBoundingClientRect().left + el.clientWidth / 2;
      let best = 0;
      let bestDistance = Number.POSITIVE_INFINITY;

      Array.from(el.children).forEach((child, index) => {
        const rect = (child as HTMLElement).getBoundingClientRect();
        const distance = Math.abs(rect.left + rect.width / 2 - center);
        if (distance < bestDistance) {
          bestDistance = distance;
          best = index;
        }
      });

      setActive(best);
    });
  }, []);

  useEffect(
    () => () => {
      if (rafRef.current !== null) window.cancelAnimationFrame(rafRef.current);
    },
    [],
  );

  if (categories.length === 0) return null;

  return (
    <section
      ref={sectionRef}
      aria-roledescription="carousel"
      aria-label="دسته‌بندی‌های رولچی"
      className="container-page relative mt-8 sm:mt-10"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
      onTouchStart={() => setPaused(true)}
    >
      <div className="glass-panel glass-sheen overflow-hidden rounded-[2rem] px-4 py-6 sm:px-7 sm:py-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="sticker">دسته‌بندی‌ها</span>
            <h2 className="mt-3 font-display text-3xl leading-[1.4] text-white sm:text-4xl">
              از کدوم <span className="text-acid">قفسه</span> شروع کنیم؟
            </h2>
            <span aria-hidden className="squiggle-rule mt-3 block w-28" />
            <p className="mt-2 max-w-lg text-xs leading-6 text-stone-400">
              توتون، کاغذ، فیلتر و لوازم رول؛ یکی از مدال‌ها را انتخاب کن.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/categories"
              className="hidden rounded-xl border border-white/12 bg-white/5 px-3.5 py-2 text-xs font-semibold text-stone-500 transition hover:border-acid-magenta/50 hover:text-white sm:inline-flex"
            >
              همه دسته‌ها
            </Link>
            <button
              type="button"
              onClick={() => step(-1)}
              aria-label="دسته‌بندی قبلی"
              className="glass-soft grid h-10 w-10 place-items-center rounded-full text-stone-400 transition hover:text-white"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden>
                <path d="M5 12h14M12 5l7 7-7 7" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
            <button
              type="button"
              onClick={() => step(1)}
              aria-label="دسته‌بندی بعدی"
              className="glass-soft grid h-10 w-10 place-items-center rounded-full text-stone-400 transition hover:text-white"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden>
                <path d="M19 12H5M12 5l-7 7 7 7" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          </div>
        </div>

        <div
          ref={trackRef}
          onScroll={syncActive}
          className="mt-7 flex snap-x snap-mandatory gap-5 overflow-x-auto pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {categories.map((category, index) => (
            <Link
              key={category.id}
              href={`/products?category=${category.slug}`}
              className="group flex w-32 shrink-0 snap-center flex-col items-center text-center sm:w-40"
            >
              <span className="relative block aspect-square w-full">
                <span
                  aria-hidden
                  className={cn(
                    "absolute inset-0 rounded-full opacity-75 transition duration-500 group-hover:opacity-100",
                    ORBIT_RING,
                    active === index && "ring-orbit",
                  )}
                />
                <span className="absolute inset-[3px] block overflow-hidden rounded-full bg-ink-950/80">
                  {category.imageUrl ? (
                    <ProductImage
                      src={category.imageUrl}
                      alt={`تصویر دسته‌بندی ${category.name}`}
                      sizes="(max-width: 640px) 128px, 160px"
                      className="transition duration-700 group-hover:scale-110"
                    />
                  ) : (
                    <span className="grid h-full w-full place-items-center bg-[radial-gradient(circle_at_30%_20%,rgba(236,30,121,0.45),transparent_62%),radial-gradient(circle_at_75%_80%,rgba(0,160,227,0.45),transparent_62%)]">
                      <span className="font-display text-4xl text-white/45">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                    </span>
                  )}
                  <span
                    aria-hidden
                    className="absolute inset-0 rounded-full bg-gradient-to-t from-ink-950/70 via-transparent to-white/10"
                  />
                </span>

                <span
                  className={cn(
                    "absolute end-0 top-0 grid h-8 w-8 place-items-center rounded-full text-[10px] font-black ring-1 ring-inset",
                    SPLASH_TONES[index % SPLASH_TONES.length],
                  )}
                >
                  {String(index + 1).padStart(2, "0")}
                </span>
              </span>

              <span className="mt-4 line-clamp-1 text-sm font-bold text-white transition group-hover:text-acid-yellow">
                {category.name}
              </span>
              <span className="mt-1 line-clamp-2 min-h-8 text-[11px] leading-5 text-stone-400">
                {category.description ?? "مشاهده محصولات این دسته"}
              </span>
            </Link>
          ))}
        </div>

        <div className="mt-5 flex items-center justify-center gap-1.5">
          {categories.map((category, index) => (
            <span
              key={category.id}
              aria-hidden
              className={cn(
                "h-1.5 rounded-full transition-all duration-300",
                active === index
                  ? "w-7 bg-gradient-to-l from-acid-yellow to-acid-magenta"
                  : "w-1.5 bg-white/25",
              )}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
