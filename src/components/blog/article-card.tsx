import Link from "next/link";

import { ProductImage } from "@/components/product/product-image";
import { formatDate } from "@/lib/format";
import type { Article } from "@/lib/types";

export function ArticleCard({ article }: { article: Article }) {
  return (
    <Link
      href={`/blog/${article.slug}`}
      className="group flex flex-col overflow-hidden rounded-2xl border border-stone-200/80 bg-white transition hover:border-brand-300/60 hover:shadow-lg hover:shadow-brand-500/5"
    >
      <div className="relative aspect-video w-full overflow-hidden">
        <ProductImage
          src={article.coverImage}
          alt={`تصویر مقالهٔ «${article.title.trim()}»`}
          sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
          className="transition duration-500 group-hover:scale-105"
        />
      </div>
      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-center gap-2 text-[11px] text-stone-400">
          <span>{formatDate(article.publishedAt ?? article.createdAt)}</span>
          {article.authorName ? (
            <>
              <span aria-hidden>·</span>
              <span>{article.authorName}</span>
            </>
          ) : null}
        </div>
        <h2 className="mt-2 line-clamp-2 text-base font-black leading-7 text-stone-900 transition group-hover:text-brand-700">
          {article.title}
        </h2>
        {article.excerpt ? (
          <p className="mt-2 line-clamp-3 flex-1 text-xs leading-6 text-stone-500">
            {article.excerpt}
          </p>
        ) : null}
        <span className="mt-3 inline-flex items-center gap-1 text-[11px] font-bold text-brand-700">
          ادامه مطلب
          <span className="transition group-hover:-translate-x-1">←</span>
        </span>
      </div>
    </Link>
  );
}