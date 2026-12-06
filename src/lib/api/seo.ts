import "server-only";

import { SERVER_API_URL } from "../site";

export interface PageSeoRow {
  pageKey: string;
  title: string | null;
  description: string | null;
}

export interface PageSeoDefaults {
  title: string;
  description: string;
}

/** کلید صفحه‌ها؛ همان کلیدهایی که پنل ادمین ویرایش می‌کند. */
export type PageSeoKey =
  | "home"
  | "products"
  | "categories"
  | "blog"
  | "compare";

async function fetchPageSeo(): Promise<PageSeoRow[]> {
  try {
    const response = await fetch(`${SERVER_API_URL}/seo-pages`, {
      headers: { Accept: "application/json" },
      next: { revalidate: 300 },
    });

    if (!response.ok) return [];

    const rows = (await response.json()) as PageSeoRow[];
    return Array.isArray(rows) ? rows : [];
  } catch {
    return [];
  }
}

/**
 * اگر ادمین برای صفحه عنوان/توضیحی ثبت کرده باشد همان استفاده می‌شود،
 * وگرنه مقدار پیش‌فرض خود صفحه.
 */
export async function pageSeo(
  key: PageSeoKey,
  defaults: PageSeoDefaults,
): Promise<PageSeoDefaults> {
  const rows = await fetchPageSeo();
  const row = rows.find((item) => item.pageKey === key);

  return {
    title: row?.title?.trim() || defaults.title,
    description: row?.description?.trim() || defaults.description,
  };
}
