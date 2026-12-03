import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { PatternDetailClient } from "@/components/PatternDetailClient";
import { fetchPublicPatternBySlugApi } from "@/lib/api";
import { mapPublicPatternToPatternItem } from "@/lib/publicCatalog";
import { buildPageMetadata } from "@/lib/seo";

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
    title: pattern.title,
    description: pattern.fullDescription || pattern.shortDescription,
    path: `/patterns/${pattern.slug}`,
    imageUrl: pattern.src || "/images/hero-crochet.jpg",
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

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF6F2] text-[#231915]">
      <Navbar />
      <PatternDetailClient pattern={pattern} />
      <Footer />
    </div>
  );
}
