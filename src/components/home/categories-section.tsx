import Link from "next/link";

import { SectionHeading } from "@/components/ui/section";
import { ProductImage } from "@/components/product/product-image";
import { SPLASH_TONES } from "@/lib/home-content";
import { cn } from "@/lib/cn";
import type { Category } from "@/lib/types";

export function CategoriesSection({ categories }: { categories: Category[] }) {
  if (categories.length === 0) return null;

  return (
    <section className="mt-12 container-page">
      <SectionHeading
        eyebrow="دسته‌بندی رولچی"
        title="رولت رو از کجا شروع می‌کنی؟"
        description="توتون، کاغذ، فیلتر و لوازم رول‌کردن؛ دسته‌بندی‌ها را بگرد و سریع‌تر به انتخاب خودت برس."
        actionLabel="همه دسته‌بندی‌ها"
        actionHref="/categories"
      />
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
        {categories.map((category, index) => (
          <Link
            key={category.id}
            href={`/products?category=${category.slug}`}
            className="group relative flex flex-col overflow-hidden rounded-3xl border border-white/10 bg-ink-800/50 transition duration-300 hover:-translate-y-1 hover:border-brand-400/40 hover:shadow-[0_22px_45px_-22px_rgba(244,84,127,0.55)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400/70"
          >
            <div className="relative aspect-[4/3] w-full overflow-hidden bg-white/5">
              {category.imageUrl ? (
                <ProductImage
                  src={category.imageUrl}
                  alt={`تصویر دسته‌بندی ${category.name}`}
                  sizes="(max-width: 640px) 46vw, (max-width: 1024px) 30vw, 22vw"
                  className="object-cover transition duration-500 group-hover:scale-105"
                />
              ) : (
                <div className="grid h-full w-full place-items-center bg-[radial-gradient(circle_at_30%_20%,rgba(244,84,127,0.38),transparent_65%),radial-gradient(circle_at_75%_85%,rgba(253,186,116,0.30),transparent_60%)]">
                  <span className="font-display text-4xl text-white/40">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                </div>
              )}
              <div
                aria-hidden
                className="absolute inset-0 bg-gradient-to-t from-ink-900/85 via-ink-900/10 to-transparent"
              />
              <span
                className={cn(
                  "absolute start-3 top-3 grid h-7 min-w-7 place-items-center rounded-full px-1.5 text-[10px] font-black ring-1 ring-inset backdrop-blur",
                  SPLASH_TONES[index % SPLASH_TONES.length],
                )}
              >
                {String(index + 1).padStart(2, "0")}
              </span>
            </div>

            <div className="flex flex-1 flex-col p-4">
              <p className="line-clamp-1 text-sm font-bold text-white transition group-hover:text-brand-200">
                {category.name}
              </p>
              <p className="mt-1 line-clamp-2 text-[11px] leading-5 text-stone-400">
                {category.description ?? "مشاهده محصولات این دسته"}
              </p>
              <span className="mt-auto inline-flex items-center gap-1 pt-3 text-[11px] font-semibold text-brand-300">
                مشاهده محصولات
                <span aria-hidden className="transition group-hover:-translate-x-1">
                  ←
                </span>
              </span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
