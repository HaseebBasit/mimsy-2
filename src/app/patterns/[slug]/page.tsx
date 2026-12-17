import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { PatternDetailClient } from "@/components/PatternDetailClient";
import { fetchPublicPatternBySlugApi, fetchPublicPatternsApi } from "@/lib/api";
import { MoreToMake } from "@/components/MoreToMake";
import { Scallop } from "@/components/Scallop";
import { mapPublicPatternToPatternItem } from "@/lib/publicCatalog";
import { buildPageMetadata, safeJsonLd, SITE_URL } from "@/lib/seo";

export const revalidate = 300;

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
  const morePatterns = (await fetchPublicPatternsApi().catch(() => []))
    .filter((r) => r.slug !== pattern.slug)
    .slice(0, 4)
    .map((r, i) => mapPublicPatternToPatternItem(r, i));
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
    <div className="min-h-screen flex flex-col bg-white text-[#261A17]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(productSchema) }}
      />
      <Navbar />
      <PatternDetailClient pattern={pattern} />
      {morePatterns.length > 0 ? (
        <>
          <Scallop top="#3A241D" bottom="#FFFFFF" />
          <MoreToMake patterns={morePatterns} />
          <Footer />
        </>
      ) : (
        <Footer above="#3A241D" />
      )}
    </div>
  );
}
