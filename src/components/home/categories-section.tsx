import Link from "next/link";

import { SectionHeading } from "@/components/ui/section";
import { ProductImage } from "@/components/product/product-image";
import { SPLASH_TONES } from "@/lib/home-content";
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
      <div className="gap-3 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4">
        {categories.map((category, index) => (
          <Link
            key={category.id}
            href={`/products?category=${category.slug}`}
            className="glass-panel glass-sheen group relative flex flex-col rounded-2xl p-5 overflow-hidden transition hover:-translate-y-0.5 hover:border-brand-400/40"
          >
            <div className="relative h-20 w-full shrink-0 overflow-hidden rounded-xl bg-white/5 mb-3">
              {category.imageUrl ? (
                <ProductImage
                  src={category.imageUrl}
                  alt={category.name}
                  sizes="(max-width: 640px) 25vw, (max-width: 1024px) 20vw, 12vw"
                  className="object-cover group-hover:scale-105 transition duration-500"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center rounded-xl bg-white/5 text-white/30">
                  <span className={`text-xs font-black ring-1 ring-inset ${SPLASH_TONES[index % SPLASH_TONES.length]}`}>
                    {String(index + 1).padStart(2, "0")}
                  </span>
                </div>
              )}
            </div>
            <p className="font-bold text-white text-stroke-black-sm text-sm line-clamp-1">{category.name}</p>
            <p className="mt-1 min-h-[6rem] text-stone-400 text-stroke-black-sm text-xs line-clamp-4 leading-4">
              {category.description ?? "مشاهده محصولات این دسته"}
            </p>
            <span className="mt-auto inline-flex items-center gap-1 font-semibold text-[11px] text-brand-300">
              مشاهده
              <span aria-hidden className="transition group-hover:-translate-x-1">←</span>
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}
