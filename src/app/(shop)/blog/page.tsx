import type { Metadata } from "next";
import { Suspense } from "react";

export const revalidate = 60;

import { EmptyState, PageLayout, Pagination, Skeleton } from "@/components/ui";
import { ArticleCard } from "@/components/blog/article-card";
import { getArticles } from "@/lib/api/articles";

export const metadata: Metadata = {
  title: "بلاگ",
  description:
    "مقالات و راهنماهای تخصصی رولچی درباره توتون، کاغذ و فیلتر رول و لوازم جانبی.",
  alternates: { canonical: "/blog" },
  openGraph: {
    type: "website",
    title: "بلاگ رولچی",
    description:
      "مقالات و راهنماهای تخصصی رولچی درباره توتون، کاغذ و فیلتر رول و لوازم جانبی.",
    url: "/blog",
  },
};

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

const PAGE_SIZE = 9;

function first(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

export default function BlogPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  return (
    <PageLayout
      title="بلاگ"
      description="تازه‌ترین مقالات و راهنماهای دنیای رول‌کردن"
      breadcrumbs={[{ label: "خانه", href: "/" }, { label: "بلاگ" }]}
    >
      <Suspense fallback={<BlogSkeleton />}>
        <BlogList searchParams={searchParams} />
      </Suspense>
    </PageLayout>
  );
}

function BlogSkeleton() {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: 6 }).map((_, index) => (
        <div
          key={index}
          className="overflow-hidden rounded-2xl border border-stone-200/80 bg-white p-3"
        >
          <Skeleton className="aspect-video w-full rounded-xl" />
          <div className="mt-4 space-y-3">
            <Skeleton className="h-3 w-1/3" />
            <Skeleton className="h-4 w-4/5" />
            <Skeleton className="h-3 w-1/2" />
          </div>
        </div>
      ))}
    </div>
  );
}

async function BlogList({ searchParams }: { searchParams: SearchParams }) {
  const sp = await searchParams;
  const page = Math.max(1, Number(first(sp.page) ?? 1) || 1);

  const articles = await getArticles({ page, limit: PAGE_SIZE });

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