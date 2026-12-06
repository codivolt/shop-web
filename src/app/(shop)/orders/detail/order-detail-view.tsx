"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import toast from "react-hot-toast";

import { RequireAuth } from "@/components/auth/require-auth";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import { useCancelOrder, useOrder } from "@/hooks/use-orders";
import { apiErrorMessage } from "@/lib/api/client";
import { cn } from "@/lib/cn";
import {
  ORDER_STATUS_META,
  PAYMENT_STATUS_META,
  formatDateTime,
  formatNumber,
  formatPrice,
} from "@/lib/format";
import { ORDER_PROGRESS_STEPS } from "@/lib/order-status";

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
  const cancelOrder = useCancelOrder();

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
  const currentStep = ORDER_PROGRESS_STEPS.findIndex((step) => step.status === data.status);
  const canCancel = data.status === "pending" && data.paymentStatus === "unpaid";

  const handleCancel = async () => {
    const confirmed = window.confirm(
      "سفارش لغو شود؟ موجودی محصولات آزاد می‌شود و این عمل قابل بازگشت نیست.",
    );
    if (!confirmed) return;

    try {
      await cancelOrder.mutateAsync(data.id);
      toast.success("سفارش لغو شد");
    } catch (error) {
      toast.error(apiErrorMessage(error));
    }
  };

  return (
    <div className="py-10 container-page">
      <div className="mb-6">
        <Link
          href="/orders"
          className="group inline-flex items-center gap-1.5 rounded-full border border-stone-200/80 bg-white px-3.5 py-1.5 text-xs font-semibold text-stone-500 shadow-sm transition hover:border-brand-200 hover:text-brand-800"
        >
          <span className="transition group-hover:-translate-x-0.5">→</span>
          بازگشت به سفارش‌ها
        </Link>
      </div>

      <div className="flex flex-wrap justify-between items-start gap-4">
        <div>
          <h1 className="font-black text-stone-900 text-2xl sm:text-3xl tracking-tight">
            سفارش #{data.id.slice(0, 8)}
          </h1>
          <p className="mt-2 text-stone-500 text-sm">
            ثبت‌شده در {formatDateTime(data.createdAt)}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <StatusBadge label={status.label} className={cn(status.className, "shadow-sm")} />
          <StatusBadge label={payment.label} className={cn(payment.className, "shadow-sm")} />
        </div>
      </div>

      {data.status === "cancelled" ? (
        <div className="bg-rose-500/10 mt-6 p-4 border border-rose-400/30 rounded-2xl font-semibold text-rose-300 text-sm">
          این سفارش لغو شده است. در صورت پرداخت، مبلغ طی فرآیند بازگشت وجه
          واریز می‌شود.
        </div>
      ) : (
        <div className="mt-8 rounded-3xl border border-stone-200/70 bg-white p-6 shadow-[0_1px_2px_rgba(28,25,23,0.04),0_16px_40px_-16px_rgba(28,25,23,0.10)] sm:p-7">
          <ol className="relative grid grid-cols-4 gap-2">
            <span
              aria-hidden
              className="absolute top-4 right-[12.5%] left-[12.5%] h-0.5 -translate-y-1/2 rounded-full bg-stone-100"
            />
            <span
              aria-hidden
              className="absolute top-4 right-[12.5%] h-0.5 -translate-y-1/2 rounded-full bg-gradient-to-l from-brand-400 to-brand-600 transition-all duration-500"
              style={{
                width: `${(Math.max(currentStep, 0) / (ORDER_PROGRESS_STEPS.length - 1)) * 75}%`,
              }}
            />
            {ORDER_PROGRESS_STEPS.map((step, index) => {
              const active = index <= currentStep;
              const isCurrent = index === currentStep;
              return (
                <li key={step.status} className="relative text-center">
                  <span
                    className={cn(
                      "mx-auto flex h-8 w-8 items-center justify-center rounded-full text-xs font-black ring-4 transition-all duration-300",
                      active
                        ? "bg-gradient-to-br from-brand-500 to-brand-700 text-white ring-brand-100 shadow-md shadow-brand-700/20"
                        : "bg-stone-100 text-stone-400 ring-white",
                      isCurrent && "scale-110",
                    )}
                  >
                    {index + 1}
                  </span>
                  <p
                    className={cn(
                      "mt-2.5 text-[11px] font-bold transition-colors",
                      active ? "text-stone-800" : "text-stone-400",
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
        <section className="overflow-hidden rounded-3xl border border-stone-200/70 bg-white shadow-[0_1px_2px_rgba(28,25,23,0.04),0_16px_40px_-16px_rgba(28,25,23,0.10)]">
          <div className="flex items-center gap-2.5 border-b border-stone-100 px-6 py-5">
            <span className="h-5 w-1 rounded-full bg-gradient-to-b from-brand-400 to-brand-600" />
            <h2 className="text-base font-black text-stone-900">اقلام سفارش</h2>
            <span className="mr-auto rounded-full bg-stone-100 px-2.5 py-0.5 text-[11px] font-bold text-stone-500">
              {formatNumber(data.items.length)} قلم
            </span>
          </div>
            <div className="overflow-x-auto px-2">
            <table className="w-full text-right text-sm">
              <thead>
                <tr className="text-[11px] text-stone-500">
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
                    className="border-t border-stone-100 transition-colors hover:bg-stone-50/60"
                  >
                    <td className="px-4 py-3.5 font-semibold text-stone-800">
                      {item.productNameSnapshot}
                    </td>
                    <td className="px-4 py-3.5 text-stone-600">
                      {formatPrice(item.unitPrice)}
                    </td>
                    <td className="px-4 py-3.5 text-stone-600">
                      {formatNumber(item.quantity)}
                    </td>
                    <td className="px-4 py-3.5 font-bold text-stone-900">
                      {formatPrice(item.totalPrice)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <aside className="overflow-hidden rounded-3xl border border-stone-200/70 bg-white shadow-[0_1px_2px_rgba(28,25,23,0.04),0_16px_40px_-16px_rgba(28,25,23,0.10)]">
          <div className="flex items-center gap-2.5 border-b border-stone-100 px-6 py-5">
            <span className="h-5 w-1 rounded-full bg-gradient-to-b from-brand-400 to-brand-600" />
            <h2 className="text-base font-black text-stone-900">خلاصه پرداخت</h2>
          </div>
          <div className="p-6">
            <dl className="space-y-3 text-sm">
              <div className="flex items-center justify-between">
                <dt className="text-stone-500">جمع کالاها</dt>
                <dd className="font-bold text-stone-800">
                  {formatPrice(data.totalAmount)}
                </dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-stone-500">هزینه ارسال</dt>
                <dd className="font-semibold text-emerald-600">رایگان</dd>
              </div>
              <div className="flex items-center justify-between rounded-2xl bg-gradient-to-br from-brand-50 to-brand-100/50 px-4 py-3.5 ring-1 ring-inset ring-brand-100">
                <dt className="font-bold text-brand-900">مبلغ کل</dt>
                <dd className="text-lg font-black text-brand-800">
                  {formatPrice(data.totalAmount)}
                </dd>
              </div>
            </dl>

            {canCancel && data.receiptDeadline ? (
              <p className="mt-5 rounded-xl bg-amber-500/10 px-4 py-3 text-[11px] leading-5 text-amber-200 ring-1 ring-inset ring-amber-400/30">
                مهلت واریز و بارگذاری رسید: {formatDateTime(data.receiptDeadline)}
                <br />
                در صورت عدم پرداخت تا این زمان، سفارش به‌صورت خودکار لغو می‌شود.
              </p>
            ) : null}

            {canCancel ? (
              <Button
                type="button"
                variant="outline"
                className="mt-3 w-full"
                loading={cancelOrder.isPending}
                onClick={handleCancel}
              >
                لغو سفارش
              </Button>
            ) : (
              <p className="mt-5 rounded-xl bg-stone-50 px-4 py-3 text-[11px] leading-5 text-stone-500 ring-1 ring-inset ring-stone-100">
                در صورت نیاز به تغییر یا لغو سفارش، از طریق پشتیبانی اقدام کنید.
              </p>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}