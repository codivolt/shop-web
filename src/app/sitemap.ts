import type { MetadataRoute } from "next";

import { getCategories, getProducts } from "@/lib/api/catalog";
import { getArticles } from "@/lib/api/articles";
import { SITE } from "@/lib/site";

const PAGE_SIZE = 100;
// Safety cap so a broken `totalPages` cannot hammer the API forever.
const MAX_PRODUCT_PAGES = 50;

async function fetchAllProducts() {
  const firstPage = await getProducts({ page: 1, limit: PAGE_SIZE });
  const items = [...firstPage.data];
  const pages = Math.min(firstPage.totalPages, MAX_PRODUCT_PAGES);

  for (let page = 2; page <= pages; page += 1) {
    const next = await getProducts({ page, limit: PAGE_SIZE });
    if (next.data.length === 0) break;
    items.push(...next.data);
  }

  return items;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [products, categories, articles] = await Promise.all([
    fetchAllProducts(),
    getCategories(100),
    getArticles({ limit: 100 }),
  ]);

  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: SITE.url, lastModified: now, changeFrequency: "daily", priority: 1 },
    {
      url: `${SITE.url}/products`,
      lastModified: now,
      changeFrequency: "daily",
      priority: 0.9,
    },
    {
      url: `${SITE.url}/categories`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.7,
    },
    {
      url: `${SITE.url}/blog`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: `${SITE.url}/compare`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.5,
    },
  ];

  const productRoutes: MetadataRoute.Sitemap = products.map((product) => ({
    url: `${SITE.url}/products/${product.slug}`,
    lastModified: new Date(product.updatedAt),
    changeFrequency: "weekly",
    priority: 0.8,
  }));

  // Categories have no real modification timestamp; claiming "changed now" on
  // every sitemap request trains crawlers to ignore it.
  const categoryRoutes: MetadataRoute.Sitemap = categories.map((category) => ({
    url: `${SITE.url}/products?category=${category.slug}`,
    changeFrequency: "weekly",
    priority: 0.6,
  }));

  const articleRoutes: MetadataRoute.Sitemap = articles.data.map((article) => ({
    url: `${SITE.url}/blog/${article.slug}`,
    lastModified: new Date(article.updatedAt),
    changeFrequency: "monthly",
    priority: 0.7,
  }));

  return [
    ...staticRoutes,
    ...categoryRoutes,
    ...productRoutes,
    ...articleRoutes,
  ];
}
