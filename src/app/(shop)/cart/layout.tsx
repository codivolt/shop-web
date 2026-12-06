import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "سبد خرید",
  description: "محصولات انتخاب‌شده برای خرید را در سبد خرید رولچی بررسی کنید.",
};

export default function CartLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
