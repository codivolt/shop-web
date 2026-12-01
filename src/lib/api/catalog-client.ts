import type { Paginated, Product } from "../types";

export interface ProductQueryFilters {
  search?: string;
  categoryId?: string;
  brandId?: string;
  minPrice?: number;
  maxPrice?: number;
  attributes?: Record<string, string[]>;
}

export function buildProductsQuery(
  filters: ProductQueryFilters,
  page: number,
  limit: number,
): string {
  const params = new URLSearchParams();
  params.set("page", String(page));
  params.set("limit", String(limit));
  params.set("isActive", "true");

  if (filters.search) params.set("search", filters.search);
  if (filters.categoryId) params.set("categoryId", filters.categoryId);
  if (filters.brandId) params.set("brandId", filters.brandId);
  if (filters.minPrice) params.set("minPrice", String(filters.minPrice));
  if (filters.maxPrice) params.set("maxPrice", String(filters.maxPrice));
  if (filters.attributes && Object.keys(filters.attributes).length > 0) {
    params.set("attributes", JSON.stringify(filters.attributes));
  }

  return params.toString();
}

export async function fetchProductsPage(
  filters: ProductQueryFilters,
  page: number,
  limit: number,
): Promise<Paginated<Product>> {
  const baseUrl = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3000";
  const response = await fetch(
    `${baseUrl}/products?${buildProductsQuery(filters, page, limit)}`,
    { headers: { Accept: "application/json" } },
  );

  if (!response.ok) {
    throw new Error(`فروشگاه پاسخ نداد (${response.status})`);
  }

  return (await response.json()) as Paginated<Product>;
}