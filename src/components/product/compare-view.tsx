"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { ProductImage } from "@/components/product/product-image";
import { EmptyState } from "@/components/ui/empty-state";
import { COMPARE_EVENT, type CompareItem, clearCompare, getCompare } from "@/lib/compare";
import { formatPrice } from "@/lib/format";

type Row = {
  label: string;
  render: (item: CompareItem) => React.ReactNode;
};

const ROWS: Row[] = [
  {
    label: "تصویر",
    render: (item) => (
      <div className="relative mx-auto aspect-square w-full max-w-40 overflow-hidden rounded-xl bg-ink-900">
        <ProductImage src={item.imageUrl} alt={`تصویر ${item.name}`} sizes="160px" />
      </div>
    ),
  },
  {
    label: "نام محصول",
    render: (item) => (
      <Link
        href={`/products/${item.slug}`}
        className="font-bold text-stone-100 transition hover:text-brand-300"
      >
        {item.name}
      </Link>
    ),
  },
  { label: "برند", render: (item) => item.brandName ?? "—" },
  { label: "دسته‌بندی", render: (item) => item.categoryName ?? "—" },
  {
    label: "قیمت",
    render: (item) => <span className="font-black text-brand-300">{formatPrice(item.price)}</span>,
  },
  {
    label: "توضیحات",
    render: (item) => (
      <span className="line-clamp-4 text-xs leading-6 text-stone-400">
        {item.description ?? "—"}
      </span>
    ),
  },
];

export function CompareView() {
  const [items, setItems] = useState<CompareItem[] | null>(null);

  useEffect(() => {
    const sync = () => setItems(getCompare());
    sync();
    window.addEventListener(COMPARE_EVENT, sync);
    return () => window.removeEventListener(COMPARE_EVENT, sync);
  }, []);

  if (items === null) {
    return (
      <div className="rounded-3xl border border-white/10 bg-ink-800 p-10 text-center text-sm text-stone-500">
        در حال بارگذاری…
      </div>
    );
  }

  if (items.length < 2) {
    return (
      <EmptyState
        title="محصولی برای مقایسه انتخاب نشده است"
        description="حداقل دو محصول را از فروشگاه به لیست مقایسه اضافه کنید."
        actionLabel="مشاهده محصولات"
        actionHref="/products"
      />
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <button
          type="button"
          onClick={clearCompare}
          className="rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-semibold text-stone-400 transition hover:text-rose-300"
        >
          پاک کردن لیست
        </button>
      </div>

      <div className="overflow-x-auto rounded-3xl border border-white/10 bg-ink-800">
        <table className="w-full min-w-[28rem] border-collapse text-sm">
          <thead>
            <tr>
              <th className="w-28 border-b border-white/10 bg-ink-900/60 p-3 text-start text-xs font-bold text-stone-500">
                ویژگی
              </th>
              {items.map((item) => (
                <th
                  key={item.id}
                  className="border-b border-white/10 p-3 text-center text-sm font-black text-white"
                >
                  {item.name}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {ROWS.map((row, index) => (
              <tr key={row.label} className={index % 2 === 1 ? "bg-white/[0.02]" : undefined}>
                <th className="border-b border-white/5 p-3 text-start align-top text-xs font-semibold text-stone-500">
                  {row.label}
                </th>
                {items.map((item) => (
                  <td
                    key={item.id}
                    className="border-b border-white/5 p-3 text-center align-top text-stone-200"
                  >
                    {row.render(item)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}