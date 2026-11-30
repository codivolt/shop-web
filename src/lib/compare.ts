import type { Product } from "./types";

export interface CompareItem {
  id: string;
  name: string;
  slug: string;
  price: number;
  imageUrl: string | null;
  brandName: string | null;
  categoryName: string | null;
  stock: number;
  description: string | null;
}

const STORAGE_KEY = "rollchi_compare";
export const MAX_COMPARE = 2;
export const COMPARE_EVENT = "rollchi-compare-change";

export function getCompare(): CompareItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as CompareItem[]) : [];
  } catch {
    return [];
  }
}

function save(items: CompareItem[]): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  window.dispatchEvent(new Event(COMPARE_EVENT));
}

export function isComparing(id: string): boolean {
  return getCompare().some((item) => item.id === id);
}

export function toggleCompare(item: CompareItem): boolean {
  const items = getCompare();
  if (items.some((existing) => existing.id === item.id)) {
    save(items.filter((existing) => existing.id !== item.id));
    return false;
  }

  const next = [...items, item];
  while (next.length > MAX_COMPARE) next.shift();
  save(next);
  return true;
}

export function removeCompare(id: string): void {
  save(getCompare().filter((item) => item.id !== id));
}

export function toCompareItem(product: Product): CompareItem {
  return {
    id: product.id,
    name: product.name,
    slug: product.slug,
    price: product.price,
    imageUrl: product.imageUrl,
    brandName: product.brand?.name ?? null,
    categoryName: product.category?.name ?? null,
    stock: product.stock,
    description: product.description,
  };
}

export function clearCompare(): void {
  save([]);
}