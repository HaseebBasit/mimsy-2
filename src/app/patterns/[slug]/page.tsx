import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { PatternDetailClient } from "@/components/PatternDetailClient";
import { getPatternBySlug, PATTERNS } from "@/data/patterns";

interface PatternPageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return PATTERNS.map((pattern) => ({
    slug: pattern.slug,
  }));
}

export async function generateMetadata({
  params,
}: PatternPageProps): Promise<Metadata> {
  const { slug } = await params;
  const pattern = getPatternBySlug(slug);

  if (!pattern) {
    return {
      title: "Pattern Not Found — MIMSY",
    };
  }

  return {
    title: `${pattern.title} — MIMSY Crochet Patterns`,
    description: pattern.shortDescription,
  };
}

export default async function PatternDetailPage({ params }: PatternPageProps) {
  const { slug } = await params;
  const pattern = getPatternBySlug(slug);

  if (!pattern) {
    notFound();
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF6F2] text-[#231915]">
      <Navbar />
      <PatternDetailClient pattern={pattern} />
      <Footer />
    </div>
  );
}
