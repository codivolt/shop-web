import type { Metadata } from "next";

import { CompareView } from "@/components/product/compare-view";
import {
  RelatedPages,
  type RelatedPageLink,
} from "@/components/seo/related-pages";
import { PageLayout, ProductGrid } from "@/components/ui";
import { getProducts } from "@/lib/api/catalog";
import { pageSeo } from "@/lib/api/seo";

export const revalidate = 60;

export async function generateMetadata(): Promise<Metadata> {
  const seo = await pageSeo("compare", {
    title: "مقایسه سیگار، توتون و لوازم جانبی",
    description:
      "دو محصول را از نظر قیمت، برند، موجودی و مشخصات کنار هم بگذارید و راحت‌تر انتخاب کنید.",
  });

  return {
    title: seo.title,
    description: seo.description,
    alternates: { canonical: "/compare" },
    openGraph: {
      type: "website",
      title: seo.title,
      description: seo.description,
      url: "/compare",
    },
  };
}

const RELATED_PAGES: RelatedPageLink[] = [
  {
    href: "/products",
    title: "همهٔ محصولات فروشگاه رولچی",
    description:
      "فهرست کامل توتون، سیگار برگ، کاغذ رول، فیلتر و لوازم جانبی با قیمت و موجودی.",
  },
  {
    href: "/categories",
    title: "دسته‌بندی محصولات رولچی",
    description:
      "دسته‌های توتون، سیگار برگ، کاغذ و فیلتر و لوازم جانبی را یک‌جا ببینید.",
  },
  {
    href: "/blog",
    title: "راهنمای خرید در بلاگ رولچی",
    description:
      "مقاله‌های آموزشی برای انتخاب توتون، کاغذ و فیلتر و نگهداری آن‌ها.",
  },
];

export default async function ComparePage() {
  const products = await getProducts({ limit: 8 });

  return (
    <PageLayout
      title="مقایسه محصولات"
      description="دو محصول انتخابی خود را در یک نگاه مقایسه کنید."
      breadcrumbs={[
        { label: "خانه", href: "/" },
        { label: "مقایسه محصولات" },
      ]}
    >
      <section className="mb-6 rounded-3xl border border-stone-200/80 bg-white p-5 sm:p-6">
        <h2 className="text-base font-black text-stone-900">
          مقایسه محصولات چگونه کار می‌کند؟
        </h2>
        <p className="mt-2 text-sm leading-7 text-stone-500">
          در صفحه هر محصول دکمه «مقایسه» را بزنید و حداکثر دو محصول را انتخاب
          کنید. سپس در این صفحه تصویر، نام، برند، دسته‌بندی، قیمت و توضیحات آن دو
          محصول را کنار هم می‌بینید تا انتخاب راحت‌تری داشته باشید. لیست مقایسه در
          همین مرورگر ذخیره می‌شود و با بستن سایت پاک نمی‌شود.
        </p>
      </section>

      <RelatedPages items={RELATED_PAGES} className="mb-6" />

      <CompareView />

      {products.data.length > 0 ? (
        <section className="mt-10">
          <h2 className="text-xl font-black tracking-tight text-stone-900">
            پیشنهاد برای شروع مقایسه
          </h2>
          <p className="mt-2 text-sm text-stone-500">
            یکی از محصولات زیر را باز کنید و با دکمه «مقایسه» به لیست اضافه کنید.
          </p>
          <ProductGrid products={products.data} className="mt-4" />
        </section>
      ) : null}
    </PageLayout>
  );
}
