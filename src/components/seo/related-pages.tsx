import Link from "next/link";

import { cn } from "@/lib/cn";

export interface RelatedPageLink {
  href: string;
  title: string;
  description: string;
}

/**
 * لینک‌های داخلی زمینه‌ای: هر آیتم با متنی می‌آید که می‌گوید صفحهٔ مقصد
 * دربارهٔ چیست، تا هم کاربر و هم گوگل رابطهٔ دو صفحه را بفهمند.
 */
export function RelatedPages({
  title = "صفحه‌های مرتبط",
  items,
  className,
}: {
  title?: string;
  items: RelatedPageLink[];
  className?: string;
}) {
  if (items.length === 0) return null;

  return (
    <section
      aria-label={title}
      className={cn(
        "rounded-2xl border border-stone-200/80 bg-stone-50/60 p-5 sm:p-6",
        className,
      )}
    >
      <h2 className="text-sm font-black text-stone-800">{title}</h2>
      <ul className="mt-4 grid gap-3 sm:grid-cols-2">
        {items.map((item) => (
          <li key={item.href}>
            <Link
              href={item.href}
              className="group flex h-full flex-col rounded-xl border border-stone-200/80 bg-white p-4 transition hover:border-brand-300 hover:bg-brand-50/40"
            >
              <span className="text-sm font-bold text-stone-800 group-hover:text-brand-800">
                {item.title}
              </span>
              <span className="mt-1.5 text-xs leading-6 text-stone-500">
                {item.description}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
