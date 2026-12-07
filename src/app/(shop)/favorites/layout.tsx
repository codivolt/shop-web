import type { Metadata } from "next";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
  title: "علاقه‌مندی‌ها",
  description: "محصولات ذخیره‌شده شما برای خرید بعدی در فروشگاه رولچی.",
};

export default function FavoritesLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
