import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { ProductGrid, PageLayout, SectionCard, Badge } from "@/components/ui";
import { ProductGallery } from "@/components/product/product-gallery";
import { ProductPurchasePanel } from "@/components/product/product-purchase-panel";
import { FavoriteButton } from "@/components/product/favorite-button";
import {
  getProductAttributeValues,
  getProductBySlug,
  getProductImages,
  getProducts,
  getRelatedProducts,
} from "@/lib/api/catalog";
import { absoluteImage, formatDate, formatNumber, formatPrice } from "@/lib/format";
import { SITE } from "@/lib/site";

interface ProductPageProps {
  params: Promise<{ slug: string }>;
}

function decodeSlug(value: string): string {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

export async function generateStaticParams() {
  const products = await getProducts({ limit: 50 });

  return products.data.map((product) => ({ slug: product.slug }));
}

export async function generateMetadata({
  params,
}: ProductPageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(decodeSlug(slug));

  if (!product) {
    return {
      title: "محصول یافت نشد",
      robots: { index: false, follow: false },
    };
  }

  const description = (
    product.description ??
    `خرید آنلاین ${product.name} با ضمانت اصالت کالا و ارسال سریع از ${SITE.name}.`
  ).slice(0, 160);

  const productImages = await getProductImages(product.id);
  const imageUrls = [
    ...(product.imageUrl ? [absoluteImage(product.imageUrl)] : []),
    ...productImages
      .filter((image) => image.imageUrl !== product.imageUrl)
      .map((image) => absoluteImage(image.imageUrl)),
  ].filter((url): url is string => Boolean(url));

  return {
    title: product.name,
    description,
    alternates: { canonical: `/products/${product.slug}` },
    openGraph: {
      type: "website",
      title: product.name,
      description,
      url: `/products/${product.slug}`,
      ...(imageUrls.length > 0
        ? { images: imageUrls.map((url) => ({ url, alt: product.name })) }
        : {}),
    },
    twitter: {
      card: "summary_large_image",
      title: product.name,
      description,
      ...(imageUrls.length > 0 ? { images: imageUrls } : {}),
    },
  };
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { slug } = await params;
  const product = await getProductBySlug(decodeSlug(slug));

  if (!product) notFound();

  const [images, attributes, related] = await Promise.all([
    getProductImages(product.id),
    getProductAttributeValues(product.id),
    getRelatedProducts(product.categoryId, product.id, 4),
  ]);

  const sortedGallery = [...images].sort(
    (a, b) => Number(b.isPrimary) - Number(a.isPrimary) || a.sortOrder - b.sortOrder,
  );

  const galleryImages = [
    ...(product.imageUrl &&
    !sortedGallery.some((image) => image.imageUrl === product.imageUrl)
      ? [{ id: product.id, imageUrl: product.imageUrl }]
      : []),
    ...sortedGallery.map((image) => ({ id: image.id, imageUrl: image.imageUrl })),
  ];

  const inStock = product.stock > 0;
  const productUrl = `${SITE.url}/products/${product.slug}`;

  const productJsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description ?? product.name,
    sku: product.sku ?? undefined,
    image: galleryImages
      .map((image) => absoluteImage(image.imageUrl))
      .filter((url): url is string => Boolean(url)),
    brand: product.brand ? { "@type": "Brand", name: product.brand.name } : undefined,
    category: product.category?.name,
    url: productUrl,
    offers: {
      "@type": "Offer",
      url: productUrl,
      priceCurrency: "IRR",
      price: Math.round(product.price * 10),
      availability: inStock
        ? "https://schema.org/InStock"
        : "https://schema.org/OutOfStock",
      seller: { "@type": "Organization", name: SITE.name },
    },
  };

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "خانه", item: SITE.url },
      {
        "@type": "ListItem",
        position: 2,
        name: "فروشگاه",
        item: `${SITE.url}/products`,
      },
      { "@type": "ListItem", position: 3, name: product.name, item: productUrl },
    ],
  };

  const breadcrumbItems = [
    { label: "خانه", href: "/" },
    { label: "فروشگاه", href: "/products" },
    ...(product.category
      ? [
          {
            label: product.category.name,
            href: `/products?category=${product.category.slug}`,
          },
        ]
      : []),
    { label: product.name },
  ];

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />

      <PageLayout
        title={product.name}
        description={product.description ?? undefined}
        breadcrumbs={breadcrumbItems}
        className="py-6 sm:py-8"
      >
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_420px]">
          <ProductGallery name={product.name} images={galleryImages} />

          <div className="space-y-6">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                {product.brand && <Badge tone="brand">{product.brand.name}</Badge>}
                {product.category && (
                  <Link
                    href={`/products?category=${product.category.slug}`}
                    className="rounded-full glass-soft px-2.5 py-1 text-[11px] font-semibold text-white text-stroke-black-sm transition hover:border-brand-400/50 hover:text-brand-300"
                  >
                    {product.category.name}
                  </Link>
                )}
                {inStock ? <Badge tone="success">موجود در انبار</Badge> : <Badge tone="danger">ناموجود</Badge>}
              </div>

              <h1 className="mt-4 text-2xl font-black leading-9 tracking-tight text-white text-stroke-black sm:text-3xl">
                {product.name}
              </h1>

              {product.sku && <p className="mt-2 text-xs text-stone-400">کد محصول: {product.sku}</p>}
            </div>

             <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl glass-panel p-4">
              <div>
                <p className="text-sm font-bold text-white text-stroke-black-sm">ذخیره در علاقه‌مندی‌ها</p>
                <p className="mt-1 text-[11px] text-stone-400 text-stroke-black-sm">این محصول را بعداً در صفحه علاقه‌مندی‌ها پیدا کنید.</p>
              </div>
              <FavoriteButton productId={product.id} withLabel />
            </div>

            <SectionCard title="قیمت و خرید" className="space-y-5">
              <div className="flex items-end justify-between gap-4">
                <div>
                  <p className="text-[11px] text-stone-500 text-stroke-black-sm">قیمت</p>
                  <p className="text-2xl font-black text-white text-stroke-black">{formatPrice(product.price)}</p>
                </div>
                <p className="text-[11px] text-stone-400 text-stroke-black-sm">
                  {inStock ? `${formatNumber(product.stock)} عدد موجود` : "به‌زودی شارژ می‌شود"}
                </p>
              </div>
              <div className="mt-5">
                <ProductPurchasePanel
                  product={{
                    id: product.id,
                    name: product.name,
                    slug: product.slug,
                    price: product.price,
                    imageUrl: product.imageUrl,
                    stock: product.stock,
                  }}
                />
              </div>
            </SectionCard>

            <div className="grid grid-cols-3 gap-2 text-center">
              {[
                { title: "ارسال سریع", text: "۲۴ تا ۷۲ ساعت" },
                { title: "ضمانت اصالت", text: "کالای اورجینال" },
                { title: "پشتیبانی", text: "پاسخ‌گویی سریع" },
              ].map((item) => (
                <div key={item.title} className="rounded-xl glass-panel px-2 py-3">
                  <p className="text-[11px] font-bold text-white text-stroke-black-sm">{item.title}</p>
                  <p className="mt-0.5 text-[10px] text-stone-400 text-stroke-black-sm">{item.text}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </PageLayout>

      <section className="container-page grid gap-4 pb-6 lg:grid-cols-[minmax(0,1fr)_420px]">
        <SectionCard title="توضیحات محصول" className="sm:p-8">
          {product.description ? (
            <p className="mt-4 whitespace-pre-line text-sm leading-8 text-stone-600 text-stroke-black-sm">{product.description}</p>
          ) : (
            <p className="mt-4 text-sm leading-7 text-stone-400 text-stroke-black-sm">توضیحات تکمیلی برای این محصول ثبت نشده است.</p>
          )}

          <div className="mt-6 grid gap-3 text-xs text-stone-500 text-stroke-black-sm sm:grid-cols-2">
            <div className="rounded-xl glass-soft px-4 py-3">
              تاریخ افزودن: {formatDate(product.createdAt)}
            </div>
            <div className="rounded-xl glass-soft px-4 py-3">
              شناسه محصول: <span dir="ltr">{product.id.slice(0, 8)}</span>
            </div>
          </div>
        </SectionCard>

        <SectionCard title="مشخصات">
          {attributes.length > 0 ? (
            <dl className="mt-4 divide-y divide-white/10">
              {attributes.map((attribute) => (
                <div key={attribute.id} className="flex items-center justify-between gap-4 py-2.5">
                  <dt className="text-xs text-stone-500 text-stroke-black-sm">{attribute.attribute?.name ?? "ویژگی"}</dt>
                  <dd className="text-xs font-bold text-white text-stroke-black-sm">{attribute.value}</dd>
                </div>
              ))}
              {product.brand && (
                <div className="flex items-center justify-between gap-4 py-2.5">
                  <dt className="text-xs text-stone-500 text-stroke-black-sm">برند</dt>
                  <dd className="text-xs font-bold text-white text-stroke-black-sm">{product.brand.name}</dd>
                </div>
              )}
            </dl>
          ) : (
            <p className="mt-4 text-xs leading-6 text-stone-400 text-stroke-black-sm">مشخصات فنی برای این محصول ثبت نشده است.</p>
          )}
        </SectionCard>
      </section>

      {related.length > 0 ? (
        <PageLayout
          title="محصولات مرتبط"
          eyebrow="پیشنهاد رولچی"
          actionLabel="مشاهده همه"
          actionHref={product.category ? `/products?category=${product.category.slug}` : "/products"}
          className="pb-10"
        >
          <ProductGrid products={related} />
        </PageLayout>
      ) : null}
    </>
  );
}