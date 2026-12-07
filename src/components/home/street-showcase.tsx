import Image from "next/image";
import Link from "next/link";

/**
 * دو تصویر خیابونی: رول‌کردن سیگار + اسکیت و گرافیتی.
 */
export function StreetShowcase() {
  return (
    <section className="container-page mt-12">
      <div className="grid gap-4 md:grid-cols-2">
        <Link
          href="/products?category=rolling-papers"
          className="group relative block overflow-hidden rounded-[1.75rem] border border-white/15 glass-panel"
        >
          <Image
            src="/images/street-roll-collage.jpg"
            alt="رول کردن سیگار روی تخته اسکیت با گرافیتی خیابانی"
            width={1248}
            height={832}
            sizes="(max-width: 768px) 100vw, 50vw"
            className="h-64 w-full object-cover transition duration-[900ms] group-hover:scale-105 sm:h-80"
          />
          <span
            aria-hidden
            className="absolute inset-0 bg-gradient-to-t from-ink-950 via-ink-950/40 to-transparent"
          />
            <span className="absolute inset-x-4 bottom-4 flex items-end justify-between gap-3">
              <span>
                <span className="sticker">HAND ROLLED</span>
                <span className="mt-2 block font-display text-2xl text-white text-stroke-black sm:text-3xl">
                  رول خودت رو بپیچ
                </span>
                <span className="mt-1 block text-[11px] text-stone-400 text-stroke-black-sm">
                  کاغذ، فیلتر و چرخ رول برای رولی که اندازه‌ی دست خودت باشه
                </span>
              </span>
            <span
              aria-hidden
              className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-white/25 bg-white/10 text-white backdrop-blur transition group-hover:bg-white group-hover:text-ink-950"
            >
              ←
            </span>
          </span>
        </Link>

        <Link
          href="/products"
          className="group relative block overflow-hidden rounded-[1.75rem] border border-white/15 glass-panel"
        >
          <Image
            src="/images/street-skate-graffiti.jpg"
            alt="اسکیت‌باز در هوا با دیوار گرافیتی و برگ‌های توتون"
            width={1248}
            height={832}
            sizes="(max-width: 768px) 100vw, 50vw"
            className="h-64 w-full object-cover transition duration-[900ms] group-hover:scale-105 sm:h-80"
          />
          <span
            aria-hidden
            className="absolute inset-0 bg-gradient-to-t from-ink-950 via-ink-950/40 to-transparent"
          />
            <span className="absolute inset-x-4 bottom-4 flex items-end justify-between gap-3">
              <span>
                <span className="sticker sticker-magenta">STREET LEVEL</span>
                <span className="mt-2 block font-display text-2xl text-white text-stroke-black sm:text-3xl">
                  طعم خیابون
                </span>
                <span className="mt-1 block text-[11px] text-stone-400 text-stroke-black-sm">
                  از گرافیتی دیوار تا جیب تو؛ همون حس شهر
                </span>
              </span>
            <span
              aria-hidden
              className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-white/25 bg-white/10 text-white backdrop-blur transition group-hover:bg-white group-hover:text-ink-950"
            >
              ←
            </span>
          </span>
        </Link>
      </div>
    </section>
  );
}
