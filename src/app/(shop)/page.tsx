import type { Metadata } from "next";

import { BrandsSection } from "@/components/home/brands-section";
import { CategoriesCarousel } from "@/components/home/categories-carousel";
import { CategoriesSection } from "@/components/home/categories-section";
import { ExplosionBanner } from "@/components/home/explosion-banner";
import { FeaturesStrip } from "@/components/home/features-strip";
import { HeroSection } from "@/components/home/hero-section";
import { JoinSection } from "@/components/home/join-section";
import { NewArrivalsSection } from "@/components/home/new-arrivals-section";
import { StreetShowcase } from "@/components/home/street-showcase";
import { WhySection } from "@/components/home/why-section";
import { getBrands, getCategories, getProducts } from "@/lib/api/catalog";
import { pageSeo } from "@/lib/api/seo";
import { SITE } from "@/lib/site";

export async function generateMetadata(): Promise<Metadata> {
  const seo = await pageSeo("home", {
    title: "خرید سیگار، توتون و لوازم جانبی سیگار",
    description:
      "خرید آنلاین سیگار، توتون، کاغذ رول، فیلتر و لوازم جانبی سیگار با ضمانت اصالت و ارسال سریع به سراسر ایران.",
  });

  return {
    title: { absolute: `${seo.title} | ${SITE.name}` },
    description: seo.description,
    alternates: { canonical: "/" },
  };
}

export default async function HomePage() {
  const [products, categories, brands] = await Promise.all([
    getProducts({ limit: 8 }),
    getCategories(8),
    getBrands(10),
  ]);

  const featured = products.data[0];

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        name: SITE.name,
        url: SITE.url,
        inLanguage: "fa-IR",
        potentialAction: {
          "@type": "SearchAction",
          target: `${SITE.url}/products?q={search_term_string}`,
          "query-input": "required name=search_term_string",
        },
      },
      {
        "@type": "Store",
        "@id": `${SITE.url}#organization`,
        name: SITE.name,
        url: SITE.url,
        description: SITE.description,
        telephone: SITE.phone,
        address: {
          "@type": "PostalAddress",
          addressCountry: "IR",
          streetAddress: SITE.address,
        },
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <div className="home-sections">
        <CategoriesCarousel categories={categories} />

      <StreetShowcase />

      <ExplosionBanner />

      <HeroSection
        productCount={products.total}
        categoryCount={categories.length}
        featured={featured}
        related={products.data.slice(1, 3)}
      />

      <FeaturesStrip />

      <CategoriesSection categories={categories} />

      <NewArrivalsSection products={products.data} />

      <WhySection />

      <BrandsSection brands={brands} />

        <JoinSection />
      </div>
    </>
  );
}