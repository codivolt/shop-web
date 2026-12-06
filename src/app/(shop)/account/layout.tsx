import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "حساب کاربری",
  description: "پروفایل، آدرس‌ها و تنظیمات حساب کاربری رولچی.",
};

export default function AccountLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
