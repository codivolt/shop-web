import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "سفارش‌های من",
  description: "وضعیت سفارش‌های رولچی را پیگیری کنید و جزئیات هر سفارش را ببینید.",
};

export default function OrdersLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
