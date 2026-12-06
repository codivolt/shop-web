import "server-only";

import type { Article, Paginated } from "../types";
import { ApiError, buildQuery, serverFetch } from "./server";

const EMPTY_PAGE: Paginated<never> = {
  data: [],
  total: 0,
  page: 1,
  limit: 0,
  totalPages: 0,
};

export interface ArticleListParams {
  page?: number;
  limit?: number;
  search?: string;
}

export async function getArticles(
  params: ArticleListParams = {},
): Promise<Paginated<Article>> {
  try {
    return await serverFetch<Paginated<Article>>(
      `/articles${buildQuery({
        page: params.page ?? 1,
        limit: params.limit ?? 9,
        search: params.search,
      })}`,
    );
  } catch {
    return { ...EMPTY_PAGE, limit: params.limit ?? 9 };
  }
}

export async function getArticleBySlug(slug: string): Promise<Article | null> {
  try {
    return await serverFetch<Article>(
      `/articles/slug/${encodeURIComponent(slug)}`,
    );
  } catch (error) {
    // فقط 404 یعنی مقاله وجود ندارد؛ خطای موقت سرور نباید 404 برگرداند.
    if (error instanceof ApiError && error.status === 404) return null;
    throw error;
  }
}