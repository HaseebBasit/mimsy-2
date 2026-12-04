import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { PatternDetailClient } from "@/components/PatternDetailClient";
import { fetchPublicPatternBySlugApi } from "@/lib/api";
import { mapPublicPatternToPatternItem } from "@/lib/publicCatalog";
import { buildPageMetadata, safeJsonLd, SITE_URL } from "@/lib/seo";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const record = await fetchPublicPatternBySlugApi(slug);

  if (!record) {
    return {
      title: "Pattern Not Found",
      robots: { index: false, follow: false },
    };
  }

  const pattern = mapPublicPatternToPatternItem(record);
  return buildPageMetadata({
    title: `${pattern.title} | MIMSY Crochet`,
    description: pattern.fullDescription || pattern.shortDescription,
    path: `/patterns/${pattern.slug}`,
    imageUrl: pattern.src || "/images/hero-crochet.jpg",
    absoluteTitle: true,
  });
}

export default async function PatternDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const record = await fetchPublicPatternBySlugApi(slug);

  if (!record) {
    notFound();
  }

  const pattern = mapPublicPatternToPatternItem(record);
  const productSchema = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: pattern.title,
    description: pattern.fullDescription || pattern.shortDescription,
    image: pattern.src || `${SITE_URL}/images/hero-crochet.jpg`,
    brand: {
      "@type": "Brand",
      name: "MIMSY Crochet",
    },
    offers: {
      "@type": "Offer",
      url: `${SITE_URL}/patterns/${pattern.slug}`,
      priceCurrency: "USD",
      price: pattern.priceUsd,
      availability: "https://schema.org/InStock",
    },
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF6F2] text-[#231915]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(productSchema) }}
      />
      <Navbar />
      <PatternDetailClient pattern={pattern} />
      <Footer />
    </div>
  );
}
