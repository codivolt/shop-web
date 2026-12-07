import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";

export const revalidate = 60;

import {
  EmptyState,
  PageLayout,
  SectionCard,
  buttonStyles,
  cn,
} from "@/components/ui";
import { ProductList } from "@/components/product/product-list";
import {
  getBrands,
  getCategories,
  getCategoryAttributes,
  getProducts,
} from "@/lib/api/catalog";
import type { CategoryAttribute } from "@/lib/types";
import { formatNumber } from "@/lib/format";
import { pageSeo } from "@/lib/api/seo";
import { canonicalQuery, firstQueryValue } from "@/lib/search-params";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

// metadata و خود صفحه هر دو دسته‌ها را لازم دارند؛ cache درخواست را یکی می‌کند.
const loadCategories = cache(getCategories);

export async function generateMetadata({
  searchParams,
}: {
  searchParams: SearchParams;
}): Promise<Metadata> {
  const sp = await searchParams;
  const page = Math.max(1, Number(firstQueryValue(sp.page) ?? 1) || 1);
  const categorySlug = firstQueryValue(sp.category);
  const category = categorySlug
    ? (await loadCategories(100)).find((item) => item.slug === categorySlug)
    : undefined;

  // Category views are real landing pages (they are listed in the sitemap), so
  // they keep their own canonical; other filters collapse into the base URL.
  const base = categorySlug
    ? `/products?category=${encodeURIComponent(categorySlug)}`
    : "/products";
  const canonical =
    page > 1 ? `${base}${categorySlug ? "&" : "?"}page=${page}` : base;

  const defaults = category
    ? {
        title: `خرید ${category.name}`,
        description: `خرید ${category.name} با قیمت به‌روز، ضمانت اصالت و ارسال سریع به سراسر ایران.`,
      }
    : {
        title: "خرید سیگار، توتون، کاغذ رول و فیلتر",
        description:
          "خرید سیگار، توتون، کاغذ سیگار، فیلتر و لوازم جانبی با قیمت به‌روز، ضمانت اصالت و ارسال سریع به سراسر ایران.",
      };

  // صفحهٔ دسته عنوان اختصاصی خودش را دارد؛ تنظیم ادمین برای صفحهٔ پایه است.
  const seo = categorySlug ? defaults : await pageSeo("products", defaults);
  const title = page > 1 ? `${seo.title} — صفحه ${page}` : seo.title;

  return {
    title,
    description: seo.description,
    alternates: { canonical },
    openGraph: {
      type: "website",
      title,
      description: seo.description,
      url: canonical,
    },
  };
}

const PAGE_SIZE = 8;

function toNumber(value: string | undefined): number | undefined {
  if (!value) return undefined;
  const parsed = Number(value.replace(/[^\d]/g, ""));
  return Number.isFinite(parsed) && parsed > 0 ? parsed : undefined;
}

function parseAttributes(
  value: string | string[] | undefined,
): Record<string, string[]> {
  const raw = firstQueryValue(value);
  if (!raw) return {};

  try {
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return {};
    }

    const result: Record<string, string[]> = {};
    for (const [key, val] of Object.entries(parsed as Record<string, unknown>)) {
      if (Array.isArray(val)) {
        const values = val.filter((item): item is string => typeof item === "string");
        if (values.length > 0) result[key] = values;
      } else if (typeof val === "string" && val) {
        result[key] = [val];
      }
    }
    return result;
  } catch {
    return {};
  }
}

function parseOptions(options: string | null): string[] {
  if (!options) return [];
  try {
    const parsed: unknown = JSON.parse(options);
    if (Array.isArray(parsed)) {
      return parsed.filter((item): item is string => typeof item === "string");
    }
    return [];
  } catch {
    return [];
  }
}

function attributeFilterValues(
  attribute: CategoryAttribute,
): string[] {
  if (attribute.type === "select") return parseOptions(attribute.options);
  if (attribute.type === "boolean") return ["true", "false"];
  return [];
}

function ChevronIcon({ open }: { open?: boolean }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 20 20"
      fill="none"
      className={cn(
        "h-4 w-4 shrink-0 transition-transform",
        open ? "rotate-180" : "rotate-0",
      )}
    >
      <path
        d="M5 7.5 10 12.5 15 7.5"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const sp = await searchParams;
  const data = await loadCatalog(sp);

  return (
    <PageLayout
      breadcrumbs={[{ label: "خانه", href: "/" }, { label: "فروشگاه" }]}
    >
      <Catalog data={data} />
    </PageLayout>
  );
}

async function loadCatalog(sp: Record<string, string | string[] | undefined>) {
  const search = firstQueryValue(sp.q)?.trim();
  const categorySlug = firstQueryValue(sp.category);
  const brandSlug = firstQueryValue(sp.brand);
  const minPrice = toNumber(firstQueryValue(sp.min));
  const maxPrice = toNumber(firstQueryValue(sp.max));
  const page = Math.max(1, Number(firstQueryValue(sp.page) ?? 1) || 1);
  const selectedAttributes = parseAttributes(sp.attributes);

  const [categories, brands] = await Promise.all([
    loadCategories(100),
    getBrands(100),
  ]);

  const category = categorySlug
    ? categories.find((item) => item.slug === categorySlug)
    : undefined;
  const brand = brandSlug
    ? brands.find((item) => item.slug === brandSlug)
    : undefined;

  // اسلاگ دسته یا برندی که وجود ندارد، صفحه‌ای ناموجود است.
  if ((categorySlug && !category) || (brandSlug && !brand)) notFound();

  const categoryAttributes = category
    ? await getCategoryAttributes(category.id)
    : [];

  const products = await getProducts({
    page,
    limit: PAGE_SIZE,
    search,
    categoryId: category?.id,
    brandId: brand?.id,
    minPrice,
    maxPrice,
    attributes: selectedAttributes,
  });

  // شماره صفحه‌ای که فراتر از صفحات موجود است صفحه‌ای ناموجود است.
  if (page > 1 && products.total > 0 && products.data.length === 0) notFound();

  return {
    search,
    categorySlug,
    brandSlug,
    minPrice,
    maxPrice,
    page,
    selectedAttributes,
    categories,
    brands,
    category,
    brand,
    categoryAttributes,
    products,
  };
}

function Catalog({ data }: { data: Awaited<ReturnType<typeof loadCatalog>> }) {
  const {
    search,
    categorySlug,
    brandSlug,
    minPrice,
    maxPrice,
    page,
    selectedAttributes,
    categories,
    brands,
    category,
    brand,
    categoryAttributes,
    products,
  } = data;

  const buildHref = (
    overrides: Record<
      string,
      string | number | Record<string, string[]> | undefined
    >,
  ) => {
    const params = new URLSearchParams();

    if (search) params.set("q", search);
    if (categorySlug) params.set("category", categorySlug);
    if (brandSlug) params.set("brand", brandSlug);
    if (minPrice) params.set("min", String(minPrice));
    if (maxPrice) params.set("max", String(maxPrice));
    if (page > 1) params.set("page", String(page));

    const attrs =
      "attributes" in overrides
        ? (overrides.attributes as Record<string, string[]> | undefined)
        : selectedAttributes;
    if (attrs && Object.keys(attrs).length > 0) {
      params.set("attributes", JSON.stringify(attrs));
    } else {
      params.delete("attributes");
    }

    for (const [key, value] of Object.entries(overrides)) {
      if (key === "attributes") continue;
      if (value === undefined) params.delete(key);
      else params.set(key, String(value));
    }

    const query = canonicalQuery(params);
    return query ? `/products?${query}` : "/products";
  };

  const toggleAttribute = (attributeId: string, value: string) => {
    const current = selectedAttributes[attributeId] ?? [];
    const nextValues = current.includes(value)
      ? current.filter((item) => item !== value)
      : [...current, value];

    const next = { ...selectedAttributes };
    if (nextValues.length > 0) next[attributeId] = nextValues;
    else delete next[attributeId];

    return buildHref({
      attributes: Object.keys(next).length > 0 ? next : undefined,
      page: undefined,
    });
  };

  const title = category?.name ?? brand?.name ?? (search ? `نتیجه جستجوی «${search}»` : "همه محصولات");
  const hasFilters = Boolean(
    search ||
      categorySlug ||
      brandSlug ||
      minPrice ||
      maxPrice ||
      Object.keys(selectedAttributes).length > 0,
  );

  const pageParams = new URLSearchParams();
  if (search) pageParams.set("q", search);
  if (categorySlug) pageParams.set("category", categorySlug);
  if (brandSlug) pageParams.set("brand", brandSlug);
  if (minPrice) pageParams.set("min", String(minPrice));
  if (maxPrice) pageParams.set("max", String(maxPrice));
  if (Object.keys(selectedAttributes).length > 0) {
    pageParams.set("attributes", JSON.stringify(selectedAttributes));
  }
  const pageQueryBase = canonicalQuery(pageParams);

  const productFilters = {
    search,
    categoryId: category?.id,
    brandId: brand?.id,
    minPrice,
    maxPrice,
    attributes: selectedAttributes,
  };

  const filterPanel = (
    <SectionCard title="فیلترها" className="space-y-5">
      <div className="rounded-2xl border border-stone-200/80 bg-white p-5">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-black text-stone-800">دسته‌بندی</h2>
          {categorySlug ? (
            <Link
              href={buildHref({
                category: undefined,
                attributes: undefined,
                page: undefined,
              })}
              className="text-[11px] font-semibold text-brand-700 hover:underline"
            >
              حذف
            </Link>
          ) : null}
        </div>
        <ul className="mt-4 space-y-1">
          <li>
            <Link
              href={buildHref({
                category: undefined,
                attributes: undefined,
                page: undefined,
              })}
              className={cn(
                "flex items-center justify-between rounded-xl px-3 py-2.5 text-xs font-semibold transition",
                !categorySlug
                  ? "bg-gradient-to-l from-brand-300/40 via-brand-300/20 to-brand-300/5 text-brand-700"
                  : "text-stone-600 hover:bg-stone-50",
              )}
            >
              <span>همه دسته‌ها</span>
              {!categorySlug ? <ChevronIcon open /> : null}
            </Link>
          </li>
          {categories.map((item) => {
            const isActive = categorySlug === item.slug;
            const hasAttributes =
              isActive && categoryAttributes.length > 0;
            return (
              <li key={item.id}>
                <Link
                  href={buildHref({
                    category: item.slug,
                    attributes: undefined,
                    page: undefined,
                  })}
                  className={cn(
                    "flex items-center justify-between rounded-xl px-3 py-2.5 text-xs font-semibold transition",
                    isActive
                      ? "bg-gradient-to-l from-brand-300/40 via-brand-300/20 to-brand-300/5 text-brand-700"
                      : "text-stone-600 hover:bg-stone-50",
                  )}
                >
                  <span>{item.name}</span>
                  {hasAttributes ? <ChevronIcon open /> : null}
                </Link>
                {hasAttributes ? (
                  <div className="mt-2 mr-3 space-y-3.5 rounded-xl border border-white/10 bg-gradient-to-br from-brand-200/55 via-brand-100/40 to-brand-50/30 p-4 shadow-lg shadow-brand-900/20">
                    {categoryAttributes.map((attribute) => {
                      const values = attributeFilterValues(attribute);
                      if (values.length === 0) return null;
                      const selected = selectedAttributes[attribute.id] ?? [];
                      return (
                        <div key={attribute.id}>
                          <p className="mb-2 flex items-center gap-1.5 text-[11px] font-bold text-brand-300/80">
                            <span className="h-1.5 w-1.5 rounded-full bg-brand-400" />
                            {attribute.name}
                          </p>
                          <div className="flex flex-wrap gap-1.5">
                            {values.map((value) => {
                              const isSelected = selected.includes(value);
                              return (
                                <Link
                                  key={value}
                                  href={toggleAttribute(attribute.id, value)}
                                  className={cn(
                                    "rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition",
                                    isSelected
                                      ? "border-transparent bg-gradient-to-br from-brand-400 to-brand-500 text-white shadow-sm shadow-black/20"
                                      : "border-white/10 bg-white/5 text-brand-300/80 hover:border-white/20 hover:bg-white/10 hover:text-white",
                                  )}
                                >
                                  {attribute.type === "boolean"
                                    ? value === "true"
                                      ? "بله"
                                      : "خیر"
                                    : value}
                                </Link>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : null}
              </li>
            );
          })}
        </ul>
      </div>

      {brands.length > 0 ? (
        <div className="rounded-2xl border border-stone-200/80 bg-white p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-black text-stone-800">برند</h2>
            {brandSlug ? (
              <Link
                href={buildHref({ brand: undefined, page: undefined })}
                className="text-[11px] font-semibold text-brand-700 hover:underline"
              >
                حذف
              </Link>
            ) : null}
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            {brands.map((item) => (
              <Link
                key={item.id}
                href={buildHref({ brand: item.slug, page: undefined })}
                className={cn(
                  "rounded-full border px-3 py-1.5 text-[11px] font-semibold transition",
                  brandSlug === item.slug
                    ? "border-brand-200 bg-brand-50 text-brand-800"
                    : "border-stone-200 text-stone-600 hover:border-stone-300",
                )}
              >
                {item.name}
              </Link>
            ))}
          </div>
        </div>
      ) : null}

      <div className="rounded-2xl border border-stone-200/80 bg-white p-5">
        <h2 className="text-sm font-black text-stone-800">بازه قیمت</h2>
        <form action="/products" className="mt-4 space-y-3">
          {search ? <input type="hidden" name="q" value={search} /> : null}
          {categorySlug ? <input type="hidden" name="category" value={categorySlug} /> : null}
          {brandSlug ? <input type="hidden" name="brand" value={brandSlug} /> : null}
          {Object.keys(selectedAttributes).length > 0 ? (
            <input
              type="hidden"
              name="attributes"
              value={JSON.stringify(selectedAttributes)}
            />
          ) : null}
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label htmlFor="min" className="mb-1 block text-[11px] text-stone-500">
                از (تومان)
              </label>
              <input
                id="min"
                name="min"
                inputMode="numeric"
                defaultValue={minPrice ? String(minPrice) : ""}
                placeholder="۰"
                className="h-10 w-full rounded-xl border border-stone-200 bg-stone-50 px-3 text-xs focus:border-brand-500 focus:bg-white focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="max" className="mb-1 block text-[11px] text-stone-500">
                تا (تومان)
              </label>
              <input
                id="max"
                name="max"
                inputMode="numeric"
                defaultValue={maxPrice ? String(maxPrice) : ""}
                placeholder="بدون محدودیت"
                className="h-10 w-full rounded-xl border border-stone-200 bg-stone-50 px-3 text-xs focus:border-brand-500 focus:bg-white focus:outline-none"
              />
            </div>
          </div>
          <button type="submit" className={buttonStyles({ size: "sm", className: "w-full" })}>
            اعمال فیلتر
          </button>
          {hasFilters ? (
            <Link
              href="/products"
              className="block text-center text-[11px] font-semibold text-stone-500 hover:text-brand-800"
            >
              حذف همه فیلترها
            </Link>
          ) : null}
        </form>
      </div>
    </SectionCard>
  );

  return (
    <>
      <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-stone-900 sm:text-3xl">
            {title}
          </h1>
          <p className="mt-2 text-sm text-stone-500">
            {products.total > 0
              ? `${formatNumber(products.total)} محصول یافت شد`
              : "محصولی با این مشخصات یافت نشد"}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {search ? (
            <span className="rounded-full bg-stone-100 px-3 py-1.5 text-[11px] font-semibold text-stone-600">
              جستجو: {search}
            </span>
          ) : null}
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-[260px_1fr]">
        <div className="hidden lg:block lg:sticky lg:top-28 lg:self-start lg:max-h-[calc(100vh-7rem)] lg:overflow-y-auto lg:overscroll-contain lg:pe-1">
          {filterPanel}
        </div>

        <div>
          <details className="mb-4 rounded-2xl border border-stone-200/80 bg-white p-4 lg:hidden">
            <summary className="cursor-pointer text-sm font-bold text-stone-700">
              فیلترهای جستجو
            </summary>
            <div className="mt-4">{filterPanel}</div>
          </details>

          {products.data.length > 0 ? (
            <ProductList
              key={`${pageQueryBase}-${page}`}
              initialData={products}
              filters={productFilters}
              pageSize={PAGE_SIZE}
              pageQueryBase={pageQueryBase}
            />
          ) : (
            <EmptyState
              title="محصولی پیدا نشد"
              description="فیلترها را تغییر دهید یا همه محصولات را ببینید."
              actionLabel="مشاهده همه محصولات"
              actionHref="/products"
            />
          )}
        </div>
      </div>
    </>
  );
}