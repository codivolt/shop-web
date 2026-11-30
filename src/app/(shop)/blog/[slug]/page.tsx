import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { PageLayout } from "@/components/ui";
import { ProductImage } from "@/components/product/product-image";
import { getArticleBySlug, getArticles } from "@/lib/api/articles";
import { absoluteImage, formatDate } from "@/lib/format";
import { looksLikeRichText, sanitizeRichText } from "@/lib/rich-text";
import { SITE } from "@/lib/site";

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

export async function generateStaticParams() {
  const articles = await getArticles({ limit: 50 });
  return articles.data.map((article) => ({ slug: article.slug }));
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

  return {
    title: article.metaTitle ?? article.title,
    description,
    alternates: { canonical: `/blog/${article.slug}` },
    openGraph: {
      type: "article",
      title: article.metaTitle ?? article.title,
      description,
      url: `/blog/${article.slug}`,
      publishedTime: (article.publishedAt ?? article.createdAt).toString(),
      modifiedTime: article.updatedAt.toString(),
      ...(cover ? { images: [{ url: cover, alt: article.title }] } : {}),
    },
    twitter: {
      card: "summary_large_image",
      title: article.metaTitle ?? article.title,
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

  const articleJsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: article.title,
    description: article.excerpt ?? article.metaDescription ?? undefined,
    image: cover ? [cover] : undefined,
    datePublished: publishDate,
    dateModified: article.updatedAt.toString(),
    author: article.authorName
      ? { "@type": "Person", name: article.authorName }
      : { "@type": "Organization", name: SITE.name },
    publisher: { "@type": "Organization", name: SITE.name },
    mainEntityOfPage: articleUrl,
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
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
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
                alt={article.title}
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
      </PageLayout>
    </>
  );
}