"use client";

import { use, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { PatternDetailClient } from "@/components/PatternDetailClient";
import type { PatternItem } from "@/data/patterns";
import { fetchPublicPatternBySlugApi } from "@/lib/api";
import { mapPublicPatternToPatternItem } from "@/lib/publicCatalog";

export default function PatternDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = use(params);
  const [pattern, setPattern] = useState<PatternItem | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;
    fetchPublicPatternBySlugApi(slug).then((record) => {
      if (!active) return;
      setPattern(record ? mapPublicPatternToPatternItem(record) : null);
      setIsLoading(false);
    });
    return () => {
      active = false;
    };
  }, [slug]);

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF6F2] text-[#231915]">
      <Navbar />

      {isLoading ? (
        <main className="flex-1 flex items-center justify-center p-8 text-sm text-[#5E504A]">
          Loading crochet pattern details...
        </main>
      ) : !pattern ? (
        <main className="flex-1 flex items-center justify-center px-4 py-16">
          <div className="max-w-md w-full bg-white border border-[#EFE4DD] rounded-2xl p-8 text-center shadow-card">
            <h1 className="font-serif font-bold text-2xl text-[#231915]">
              Pattern not found
            </h1>
            <p className="mt-2 text-sm text-[#5E504A]">
              This pattern may have been moved to draft or removed from the studio
              catalog.
            </p>
            <Link
              href="/patterns"
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#C86442] hover:bg-[#B25333] text-white font-bold text-sm px-5 py-2.5 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              Browse Patterns Catalog
            </Link>
          </div>
        </main>
      ) : (
        <PatternDetailClient pattern={pattern} />
      )}

      <Footer />
    </div>
  );
}
