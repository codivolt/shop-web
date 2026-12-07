import type { Metadata } from "next";
import { notFound } from "next/navigation";

export const revalidate = 60;

import { EmptyState, PageLayout, Pagination } from "@/components/ui";
import { ArticleCard } from "@/components/blog/article-card";
import { getArticles } from "@/lib/api/articles";
import { pageSeo } from "@/lib/api/seo";
import { firstQueryValue } from "@/lib/search-params";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export async function generateMetadata({
  searchParams,
}: {
  searchParams: SearchParams;
}): Promise<Metadata> {
  const sp = await searchParams;
  const page = Math.max(1, Number(firstQueryValue(sp.page) ?? 1) || 1);
  const canonical = page > 1 ? `/blog?page=${page}` : "/blog";

  const seo = await pageSeo("blog", {
    title: "بلاگ سیگار و توتون؛ راهنمای خرید و نگهداری",
    description:
      "مقالات و راهنمای خرید درباره توتون، کاغذ سیگار، فیلتر و لوازم رول کردن؛ نکات نگهداری و انتخاب.",
  });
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

const PAGE_SIZE = 9;

export default async function BlogPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const sp = await searchParams;
  const page = Math.max(1, Number(firstQueryValue(sp.page) ?? 1) || 1);

  const articles = await getArticles({ page, limit: PAGE_SIZE });

  // صفحه‌ای که فراتر از صفحات موجود است وجود ندارد.
  if (page > 1 && articles.totalPages > 0 && page > articles.totalPages) {
    notFound();
  }

  return (
    <PageLayout
      title="بلاگ"
      description="تازه‌ترین مقالات و راهنمایهای دنیای رول‌کردن"
      breadcrumbs={[{ label: "خانه", href: "/" }, { label: "بلاگ" }]}
    >
      <BlogList articles={articles} />
    </PageLayout>
  );
}

function BlogList({
  articles,
}: {
  articles: Awaited<ReturnType<typeof getArticles>>;
}) {
  const makeHref = (nextPage: number) =>
    nextPage > 1 ? `/blog?page=${nextPage}` : "/blog";

  if (articles.data.length === 0) {
    return (
      <EmptyState
        title="مقاله‌ای پیدا نشد"
        description="به‌زودی مقالات جدیدی در این بخش منتشر می‌شود."
      />
    );
  }

  return (
    <>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {articles.data.map((article) => (
          <ArticleCard key={article.id} article={article} />
        ))}
      </div>
      <Pagination
        page={articles.page}
        totalPages={articles.totalPages}
        makeHref={makeHref}
        className="mt-6"
      />
    </>
  );
}