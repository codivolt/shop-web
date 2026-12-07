import type { Metadata } from "next";
import Link from "next/link";

import { PageLayout, EmptyState } from "@/components/ui";
import { getCategories } from "@/lib/api/catalog";
import type { Category } from "@/lib/types";

export const metadata: Metadata = {
  title: "دسته‌بندی محصولات",
  description:
    "مرور دسته‌بندی‌های فروشگاه؛ سیگار، توتون، پیپ و لوازم جانبی با امکان مشاهده سریع محصولات هر گروه.",
  alternates: { canonical: "/categories" },
};

export default async function CategoriesPage() {
  const categories = await getCategories(100);
  const roots = categories.filter((category) => !category.parentId);
  const childrenOf = (id: string) =>
    categories.filter((category) => category.parentId === id);

  return (
    <PageLayout
      title="دسته‌بندی‌های رولچی"
      description="برای دیدن محصولات هر گروه، روی دسته‌بندی موردنظر کلیک کنید."
      eyebrow="کاتالوگ رولچی"
      breadcrumbs={[{ label: "خانه", href: "/" }, { label: "دسته‌بندی‌ها" }]}
    >
      {roots.length > 0 ? (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {roots.map((category: Category, index) => {
            const children = childrenOf(category.id);

            return (
              <Link
                key={category.id}
                href={`/products?category=${category.slug}`}
                className="group flex flex-col rounded-3xl glass-panel p-6 transition hover:border-brand-400/40 hover:shadow-lg"
              >
                <div className="flex items-start justify-between">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl glass-soft text-sm font-black text-brand-300">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className="rounded-full glass-soft px-3 py-1.5 text-[11px] font-bold text-stone-600 text-stroke-black-sm transition group-hover:glass-panel group-hover:text-white">
                    مشاهده محصولات
                  </span>
                </div>

                <p className="mt-5 text-lg font-black text-white text-stroke-black transition hover:text-brand-300">
                  {category.name}
                </p>
                <p className="mt-2 min-h-10 text-xs leading-5 text-stone-500 text-stroke-black-sm">
                  {category.description ?? "محصولات این دسته‌بندی را ببینید."}
                </p>

                {children.length > 0 ? (
                  <div className="mt-4 flex flex-wrap gap-2">
                    {children.map((child) => (
                      <Link
                        key={child.id}
                        href={`/products?category=${child.slug}`}
                        className="rounded-full border border-white/10 glass-soft px-3 py-1.5 text-[11px] font-semibold text-stone-600 text-stroke-black-sm transition hover:border-white/20 hover:glass-panel hover:text-white"
                      >
                        {child.name}
                      </Link>
                    ))}
                  </div>
                ) : null}
              </Link>
            );
          })}
        </div>
      ) : (
        <EmptyState
          title="دسته‌بندی‌ای ثبت نشده است"
          description="پس از ایجاد دسته‌بندی در پنل مدیریت، این صفحه به‌صورت خودکار تکمیل می‌شود."
          actionLabel="مشاهده همه محصولات"
          actionHref="/products"
        />
      )}
    </PageLayout>
  );
}