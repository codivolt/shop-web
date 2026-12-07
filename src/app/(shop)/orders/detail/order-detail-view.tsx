"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";

import { RequireAuth } from "@/components/auth/require-auth";
import { StatusBadge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import { useOrder } from "@/hooks/use-orders";
import { apiErrorMessage } from "@/lib/api/client";
import { cn } from "@/lib/cn";
import {
  ORDER_STATUS_META,
  PAYMENT_STATUS_META,
  formatDateTime,
  formatPrice,
} from "@/lib/format";
import type { OrderStatus } from "@/lib/types";

const PROGRESS_STEPS: { status: OrderStatus; label: string }[] = [
  { status: "pending", label: "ثبت شد" },
  { status: "processing", label: "پردازش" },
  { status: "shipped", label: "ارسال" },
  { status: "delivered", label: "تحویل" },
];

export function OrderDetailView() {
  return (
    <RequireAuth>
      <OrderDetailContent />
    </RequireAuth>
  );
}

function OrderDetailContent() {
  const searchParams = useSearchParams();
  const id = searchParams.get("id") ?? "";
  const order = useOrder(id);

  if (order.isLoading) {
    return (
      <div className="space-y-4 py-10 container-page">
        <Skeleton className="rounded-xl w-48 h-9" />
        <Skeleton className="rounded-3xl w-full h-40" />
        <Skeleton className="rounded-3xl w-full h-64" />
      </div>
    );
  }

  if (order.isError || !order.data) {
    return (
      <div className="py-16 container-page">
        <EmptyState
          title="سفارش یافت نشد"
          description={
            order.isError
              ? apiErrorMessage(order.error)
              : "این سفارش در دسترس نیست."
          }
          actionLabel="بازگشت به سفارش‌ها"
          actionHref="/orders"
        />
      </div>
    );
  }

  const data = order.data;
  const status = ORDER_STATUS_META[data.status];
  const payment = PAYMENT_STATUS_META[data.paymentStatus];
  const currentStep = PROGRESS_STEPS.findIndex((step) => step.status === data.status);

  return (
    <div className="py-10 container-page">
      <div className="mb-6">
        <Link
          href="/orders"
          className="group inline-flex items-center gap-1.5 rounded-full border border-white/10 glass-soft px-3.5 py-1.5 text-xs font-semibold text-stone-500 text-stroke-black-sm transition hover:border-white/20 hover:glass-panel hover:text-white"
        >
          <span className="transition group-hover:-translate-x-0.5">→</span>
          بازگشت به سفارش‌ها
        </Link>
      </div>

      <div className="flex flex-wrap justify-between items-start gap-4">
        <div>
          <h1 className="font-black text-white text-stroke-black text-2xl sm:text-3xl tracking-tight">
            سفارش #{data.id.slice(0, 8)}
          </h1>
          <p className="mt-2 text-stone-500 text-stroke-black-sm text-sm">
            ثبت‌شده در {formatDateTime(data.createdAt)}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <StatusBadge label={status.label} className={cn(status.className, "shadow-sm")} />
          <StatusBadge label={payment.label} className={cn(payment.className, "shadow-sm")} />
        </div>
      </div>

      {data.status === "cancelled" ? (
        <div className="bg-rose-500/10 mt-6 p-4 border border-rose-400/30 rounded-2xl font-semibold text-rose-300 text-sm text-stroke-black-sm">
          این سفارش لغو شده است. در صورت پرداخت، مبلغ طی فرآیند بازگشت وجه
          واریز می‌شود.
        </div>
      ) : (
        <div className="mt-8 rounded-3xl glass-panel p-6 shadow-[0_1px_2px_rgba(28,25,23,0.04),0_16px_40px_-16px_rgba(28,25,23,0.10)] sm:p-7">
          <ol className="relative grid grid-cols-4 gap-2">
            <span
              aria-hidden
              className="absolute top-4 right-[12.5%] left-[12.5%] h-0.5 -translate-y-1/2 rounded-full bg-stone-100/30"
            />
            <span
              aria-hidden
              className="absolute top-4 right-[12.5%] h-0.5 -translate-y-1/2 rounded-full bg-gradient-to-l from-brand-400 to-brand-600 transition-all duration-500"
              style={{
                width: `${(Math.max(currentStep, 0) / (PROGRESS_STEPS.length - 1)) * 75}%`,
              }}
            />
            {PROGRESS_STEPS.map((step, index) => {
              const active = index <= currentStep;
              const isCurrent = index === currentStep;
              return (
                <li key={step.status} className="relative text-center">
                  <span
                    className={cn(
                      "mx-auto flex h-8 w-8 items-center justify-center rounded-full text-xs font-black ring-4 transition-all duration-300",
                      active
                        ? "bg-gradient-to-br from-brand-500 to-brand-700 text-white ring-brand-100 shadow-md shadow-brand-700/20"
                        : "glass-soft text-stone-400 ring-white/20",
                      isCurrent && "scale-110",
                    )}
                  >
                    {index + 1}
                  </span>
                  <p
                    className={cn(
                      "mt-2.5 text-[11px] font-bold transition-colors text-stroke-black-sm",
                      active ? "text-white" : "text-stone-400",
                    )}
                  >
                    {step.label}
                  </p>
                </li>
              );
            })}
          </ol>
        </div>
      )}

      <div className="items-start gap-6 grid lg:grid-cols-[1fr_340px] mt-6">
        <section className="overflow-hidden rounded-3xl glass-panel shadow-[0_1px_2px_rgba(28,25,23,0.04),0_16px_40px_-16px_rgba(28,25,23,0.10)]">
          <div className="flex items-center gap-2.5 border-b border-white/10 px-6 py-5">
            <span className="h-5 w-1 rounded-full bg-gradient-to-b from-brand-400 to-brand-600" />
            <h2 className="text-base font-black text-white text-stroke-black">اقلام سفارش</h2>
            <span className="mr-auto rounded-full glass-soft px-2.5 py-0.5 text-[11px] font-bold text-stone-500 text-stroke-black-sm">
              {data.items.length.toLocaleString("fa-IR")} قلم
            </span>
          </div>
            <div className="overflow-x-auto px-2">
            <table className="w-full text-right text-sm">
              <thead>
                <tr className="text-[11px] text-stone-500 text-stroke-black-sm">
                  <th className="px-4 py-3 font-semibold">محصول</th>
                  <th className="px-4 py-3 font-semibold">قیمت واحد</th>
                  <th className="px-4 py-3 font-semibold">تعداد</th>
                  <th className="px-4 py-3 font-semibold">جمع</th>
                </tr>
              </thead>
              <tbody>
                {data.items.map((item) => (
                  <tr
                    key={item.id}
                    className="border-t border-white/10 transition-colors hover:bg-white/5"
                  >
                    <td className="px-4 py-3.5 font-semibold text-white text-stroke-black-sm">
                      {item.productNameSnapshot}
                    </td>
                    <td className="px-4 py-3.5 text-stone-400 text-stroke-black-sm">
                      {formatPrice(item.unitPrice)}
                    </td>
                    <td className="px-4 py-3.5 text-stone-400 text-stroke-black-sm">
                      {item.quantity.toLocaleString("fa-IR")}
                    </td>
                    <td className="px-4 py-3.5 font-bold text-white text-stroke-black-sm">
                      {formatPrice(item.totalPrice)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <aside className="overflow-hidden rounded-3xl glass-panel shadow-[0_1px_2px_rgba(28,25,23,0.04),0_16px_40px_-16px_rgba(28,25,23,0.10)]">
          <div className="flex items-center gap-2.5 border-b border-white/10 px-6 py-5">
            <span className="h-5 w-1 rounded-full bg-gradient-to-b from-brand-400 to-brand-600" />
            <h2 className="text-base font-black text-white text-stroke-black">خلاصه پرداخت</h2>
          </div>
          <div className="p-6">
            <dl className="space-y-3 text-sm">
              <div className="flex items-center justify-between">
                <dt className="text-stone-500 text-stroke-black-sm">جمع کالاها</dt>
                <dd className="font-bold text-white text-stroke-black-sm">
                  {formatPrice(data.totalAmount)}
                </dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-stone-500 text-stroke-black-sm">هزینه ارسال</dt>
                <dd className="font-semibold text-emerald-400">رایگان</dd>
              </div>
              <div className="flex items-center justify-between rounded-2xl glass-strong px-4 py-3.5">
                <dt className="font-bold text-brand-300 text-stroke-black">مبلغ کل</dt>
                <dd className="text-lg font-black text-brand-300 text-stroke-black">
                  {formatPrice(data.totalAmount)}
                </dd>
              </div>
            </dl>

            <p className="mt-5 rounded-xl glass-soft px-4 py-3 text-[11px] leading-5 text-stone-500 text-stroke-black-sm ring-1 ring-inset ring-white/10">
              در صورت نیاز به تغییر یا لغو سفارش، از طریق پشتیبانی اقدام کنید.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}