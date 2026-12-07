import type { Metadata } from "next";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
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
