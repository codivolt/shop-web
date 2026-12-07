import Image from "next/image";
import Link from "next/link";

import { buttonStyles } from "@/components/ui/button";

/**
 * بنر ثابت انفجار رنگ: بمب رنگ‌های لوگو با توتون سوخته.
 */
export function ExplosionBanner() {
  return (
    <section className="container-page mt-12">
      <div className="glass-panel relative overflow-hidden rounded-[2rem]">
        <Image
          src="/images/color-bomb.jpg"
          alt="انفجار رنگ‌های رولچی با توتون سوخته و برگ‌های تنباکو"
          width={1392}
          height={752}
          sizes="100vw"
          className="h-72 w-full object-cover mix-blend-screen sm:h-96"
        />
        <span
          aria-hidden
          className="absolute inset-0 bg-gradient-to-t from-ink-950/80 via-ink-950/15 to-transparent"
        />

        <div className="absolute inset-x-4 bottom-4 flex flex-wrap items-end justify-between gap-4 sm:inset-x-7 sm:bottom-7">
          <div className="max-w-lg">
            <span className="sticker">BOOM · انفجار طعم</span>
            <h2 className="mt-3 font-display text-3xl leading-[1.4] text-white text-stroke-black sm:text-4xl">
              رنگ‌ها منفجر می‌شن،
              <span className="text-acid"> توتون می‌سوزه</span>
            </h2>
            <p className="mt-2 text-[11px] leading-6 text-stone-400 text-stroke-black-sm sm:text-xs">
              توتون‌های تازه، کاغذ و فیلتر رول؛ همه‌چیز برای رولی که خودت می‌پیچی.
            </p>
          </div>

          <Link href="/products" className={buttonStyles({ size: "lg", className: "shrink-0" })}>
            خرید کن
            <span aria-hidden>←</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
