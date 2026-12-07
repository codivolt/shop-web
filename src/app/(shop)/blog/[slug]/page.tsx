import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { PageLayout } from "@/components/ui";
import { ProductImage } from "@/components/product/product-image";
import { getArticleBySlug, getArticles } from "@/lib/api/articles";
import {
  RelatedPages,
  type RelatedPageLink,
} from "@/components/seo/related-pages";
import { absoluteImage, formatDate } from "@/lib/format";
import { looksLikeRichText, sanitizeRichText } from "@/lib/rich-text";
import { SITE } from "@/lib/site";
import { serializeJsonLd } from "@/lib/structured-data";

interface ArticlePageProps {
  params: Promise<{ slug: string }>;
}

function decodeSlug(value: string): string {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

export async function generateMetadata({
  params,
}: ArticlePageProps): Promise<Metadata> {
  const { slug } = await params;
  const article = await getArticleBySlug(decodeSlug(slug));

  if (!article) {
    return {
      title: "مقاله یافت نشد",
      robots: { index: false, follow: false },
    };
  }

  const description = (
    article.metaDescription ??
    article.excerpt ??
    article.content
  ).slice(0, 160);

  const cover = absoluteImage(article.coverImage);
  // عنوان جستجوپسند: اول متا‌تایتل نویسنده، بعد عنوان مقاله، بعد فالبک.
  const articleTitle =
    article.metaTitle?.trim() ||
    article.title?.trim() ||
    "مقاله سیگار، توتون و لوازم جانبی";

  return {
    title: articleTitle,
    description,
    alternates: { canonical: `/blog/${article.slug}` },
    openGraph: {
      type: "article",
      title: articleTitle,
      description,
      url: `/blog/${article.slug}`,
      publishedTime: (article.publishedAt ?? article.createdAt).toString(),
      modifiedTime: article.updatedAt.toString(),
      ...(cover ? { images: [{ url: cover, alt: article.title }] } : {}),
    },
    twitter: {
      card: "summary_large_image",
      title: articleTitle,
      description,
      ...(cover ? { images: [cover] } : {}),
    },
  };
}

export default async function ArticlePage({ params }: ArticlePageProps) {
  const { slug } = await params;
  const article = await getArticleBySlug(decodeSlug(slug));

  if (!article) notFound();

  const articleUrl = `${SITE.url}/blog/${article.slug}`;
  const cover = absoluteImage(article.coverImage);
  const publishDate = (article.publishedAt ?? article.createdAt).toString();

  const latestArticles = await getArticles({ limit: 4 });
  const relatedPages: RelatedPageLink[] = [
    ...latestArticles.data
      .filter((item) => item.slug !== article.slug)
      .slice(0, 3)
      .map((item) => ({
        href: `/blog/${item.slug}`,
        title: item.title,
        description: (
          item.excerpt ??
          item.metaDescription ??
          `مقالهٔ «${item.title}» در بلاگ رولچی`
        ).slice(0, 160),
      })),
    {
      href: "/products",
      title: "فروشگاه محصولات رولچی",
      description:
        "توتون، کاغذ رول، فیلتر و لوازم جانبی سیگار با قیمت و موجودی به‌روز.",
    },
    {
      href: "/categories",
      title: "دسته‌بندی محصولات رولچی",
      description:
        "دسته‌های توتون، سیگار برگ، کاغذ و فیلتر و لوازم جانبی را یک‌جا ببینید.",
    },
    {
      href: "/compare",
      title: "مقایسهٔ محصولات",
      description:
        "دو محصول را از نظر قیمت، برند، موجودی و مشخصات کنار هم بگذارید.",
    },
  ];
  const visibleRelatedPages = relatedPages.filter((item) => item.title);

  const articleJsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    "@id": `${articleUrl}#article`,
    headline: article.title,
    description: article.excerpt ?? article.metaDescription ?? undefined,
    image: cover ? [cover] : undefined,
    datePublished: publishDate,
    dateModified: article.updatedAt.toString(),
    inLanguage: "fa-IR",
    mainEntityOfPage: { "@type": "WebPage", "@id": articleUrl },
    author: article.authorName
      ? { "@type": "Person", name: article.authorName }
      : { "@type": "Organization", name: SITE.name },
    publisher: {
      "@type": "Organization",
      name: SITE.name,
      logo: { "@type": "ImageObject", url: `${SITE.url}/pwa-192x192.png` },
    },
    url: articleUrl,
  };

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "خانه", item: SITE.url },
      { "@type": "ListItem", position: 2, name: "بلاگ", item: `${SITE.url}/blog` },
      { "@type": "ListItem", position: 3, name: article.title, item: articleUrl },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(articleJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(breadcrumbJsonLd) }}
      />

      <PageLayout
        breadcrumbs={[
          { label: "خانه", href: "/" },
          { label: "بلاگ", href: "/blog" },
          { label: article.title },
        ]}
        className="py-6 sm:py-8"
      >
        <article className="mx-auto max-w-3xl">
          <header>
            <div className="flex flex-wrap items-center gap-2 text-[11px] text-stone-400">
              <span>{formatDate(publishDate)}</span>
              {article.authorName ? (
                <>
                  <span aria-hidden>·</span>
                  <span>{article.authorName}</span>
                </>
              ) : null}
            </div>
            <h1 className="mt-3 text-2xl font-black leading-9 tracking-tight text-stone-900 sm:text-3xl">
              {article.title}
            </h1>
            {article.excerpt ? (
              <p className="mt-3 text-sm leading-7 text-stone-500">
                {article.excerpt}
              </p>
            ) : null}
          </header>

          {cover ? (
            <div className="relative mt-6 aspect-video w-full overflow-hidden rounded-2xl border border-stone-200/80">
              <ProductImage
                src={article.coverImage}
                alt={`تصویر مقالهٔ «${article.title.trim()}»`}
                sizes="(min-width: 768px) 768px, 100vw"
                priority
              />
            </div>
          ) : null}

          {looksLikeRichText(article.content) ? (
            <div
              className="article-content mt-6 text-sm leading-8 text-stone-600"
              dangerouslySetInnerHTML={{
                __html: sanitizeRichText(article.content),
              }}
            />
          ) : (
            <div className="mt-6 whitespace-pre-line text-sm leading-8 text-stone-600">
              {article.content}
            </div>
          )}
        </article>

        <RelatedPages
          items={visibleRelatedPages}
          className="mx-auto mt-8 max-w-3xl"
        />
      </PageLayout>
    </>
  );
}