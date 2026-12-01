import type { ReactNode } from "react";

import { AmbientBackground } from "@/components/layout/ambient-background";
import { BrandStrip } from "@/components/layout/brand-strip";
import { Footer } from "@/components/layout/footer";
import { Header } from "@/components/layout/header";
import { QuickMenu } from "@/components/layout/quick-menu";
import { CompareBar } from "@/components/product/compare-bar";
import { getBrands, getCategories } from "@/lib/api/catalog";

export default async function ShopLayout({ children }: { children: ReactNode }) {
  const [categories, brands] = await Promise.all([
    getCategories(24),
    getBrands(24),
  ]);

  return (
    <div className="relative min-h-screen overflow-x-clip">
      <AmbientBackground />
      <div className="relative z-10 flex min-h-screen flex-col">
        <Header />
        <BrandStrip />
        <main className="flex-1">{children}</main>
        <Footer />
      </div>
      <QuickMenu categories={categories} brands={brands} />
      <CompareBar />
    </div>
  );
}