import type { Metadata } from "next";

import { CompareView } from "@/components/product/compare-view";
import { PageLayout } from "@/components/ui";

export const metadata: Metadata = {
  title: "مقایسه محصولات",
  description: "مقایسه دو محصول منتخب از نظر قیمت، برند، موجودی و مشخصات.",
  robots: { index: false, follow: false },
};

export default function ComparePage() {
  return (
    <PageLayout
      title="مقایسه محصولات"
      description="دو محصول انتخابی خود را در یک نگاه مقایسه کنید."
      breadcrumbs={[
        { label: "خانه", href: "/" },
        { label: "مقایسه محصولات" },
      ]}
    >
      <CompareView />
    </PageLayout>
  );
}