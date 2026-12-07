import type { Metadata } from "next";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
  title: "تسویه حساب و ثبت سفارش",
  description:
    "روش ارسال، آدرس و روش پرداخت را بررسی کنید و سفارش سیگار و توتون خود را نهایی کنید.",
};

export default function CheckoutLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
