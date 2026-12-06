"use client";

import Link from "next/link";
import { useEffect } from "react";

import { Button, buttonStyles } from "@/components/ui/button";

export default function RouteError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // خطا برای پایش در کنسول ثبت می‌شود تا در محیط توسعه قابل بررسی باشد.
    console.error(error);
  }, [error]);

  return (
    <div className="flex min-h-[70vh] items-center justify-center px-4 py-16">
      <div className="relative w-full max-w-md overflow-hidden rounded-3xl border border-white/10 bg-ink-800 p-10 text-center shadow-xl shadow-black/60">
        <div className="splash-field absolute inset-0 opacity-70" />
        <div className="relative">
          <span className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-500/15 text-2xl font-black text-rose-300 ring-1 ring-inset ring-rose-400/30">
            !
          </span>
          <h1 className="font-display mt-5 text-2xl text-white">
            مشکلی پیش آمد
          </h1>
          <p className="mt-2 text-sm leading-6 text-stone-500">
            بارگذاری این صفحه با خطا مواجه شد. می‌توانید دوباره تلاش کنید یا به
            صفحه اصلی برگردید.
          </p>
          {error.digest ? (
            <p className="mt-2 text-[11px] text-stone-600" dir="ltr">
              {error.digest}
            </p>
          ) : null}
          <div className="mt-7 flex flex-col justify-center gap-2 sm:flex-row">
            <Button onClick={reset} size="md">
              تلاش دوباره
            </Button>
            <Link
              href="/"
              className={buttonStyles({ variant: "outline", size: "md" })}
            >
              بازگشت به خانه
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
