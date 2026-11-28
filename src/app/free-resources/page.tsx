"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  ChevronRight,
  Download,
  Search,
  Sparkles,
  X,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { MediaPlaceholder } from "@/components/MediaPlaceholder";
import { StitchVideoModal } from "@/components/StitchVideoModal";
import {
  STARTER_PDF_PATTERNS,
  STITCH_VIDEO_LESSONS,
  YARN_CONVERSION_ROWS,
} from "@/data/freeResources";

export default function FreeResourcesPage() {
  const [chartFilter, setChartFilter] = useState("");
  const [activeVideoIndex, setActiveVideoIndex] = useState<number | null>(null);
  const [downloadToastFile, setDownloadToastFile] = useState<string | null>(null);

  const filteredRows = useMemo(() => {
    const query = chartFilter.trim().toLowerCase();
    if (!query) return YARN_CONVERSION_ROWS;
    return YARN_CONVERSION_ROWS.filter((row) =>
      `${row.cycCategory} ${row.metricHook} ${row.usHook} ${row.bestUsedFor}`
        .toLowerCase()
        .includes(query)
    );
  }, [chartFilter]);

  const triggerDownloadFeedback = (fileName: string) => {
    setDownloadToastFile(fileName);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF6F2] text-[#231915]">
      <Navbar />

      <main className="flex-1">
        {/* A. Header & Breadcrumbs */}
        <section className="w-full bg-[#FAF6F2] border-b border-[#EFE4DD]">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-10 md:pt-10 md:pb-12">
            <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-sm">
              <Link
                href="/"
                className="font-medium text-[#C86442] hover:text-[#B25333] transition-colors"
              >
                Home
              </Link>
              <ChevronRight className="w-4 h-4 text-[#8A7B74]" aria-hidden="true" />
              <span className="text-[#5E504A] font-medium">
                Free Resources &amp; Tutorials
              </span>
            </nav>

            <h1 className="mt-4 font-serif font-bold text-3xl sm:text-4xl md:text-5xl text-[#231915] leading-tight max-w-4xl">
              Free Crochet Resources, Stitch Library &amp; Beginner Guides
            </h1>
            <p className="mt-3 text-base md:text-lg text-[#5E504A] leading-relaxed max-w-2xl">
              Grab free printable PDF patterns, short step-by-step video lessons, and handy yarn
              charts to start your first project with confidence.
            </p>
          </div>
        </section>

        {/* B. Section 1: Downloadable Starter PDF Patterns (3-Column Grid) */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16">
          <div className="max-w-2xl">
            <h2 className="font-serif font-bold text-2xl sm:text-3xl text-[#231915]">
              Downloadable Starter PDF Patterns
            </h2>
            <p className="mt-2 text-sm sm:text-base text-[#5E504A]">
              Printable step-by-step pattern guides with clear stitch counts and photo
              walkthroughs.
            </p>
          </div>

          <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
            {STARTER_PDF_PATTERNS.map((pattern) => (
              <article
                key={pattern.id}
                className="flex flex-col h-full bg-white border border-[#EFE4DD] rounded-2xl p-5 shadow-[0_4px_20px_rgba(35,25,21,0.04)] transition-all duration-300 ease-out hover:-translate-y-1 hover:shadow-[0_10px_28px_rgba(200,100,66,0.10)]"
              >
                <div className="flex-1">
                  <MediaPlaceholder
                    type="pdf"
                    src={pattern.src}
                    aspectClassName="aspect-[4/3]"
                    label={pattern.imageLabel}
                    className="rounded-xl"
                  />

                  <span className="inline-block mt-4 px-2.5 py-1 rounded-full text-xs font-bold bg-[#DCE3D6] text-[#4D5E46]">
                    Free Starter • {pattern.pagesCount} Pages
                  </span>

                  <h3 className="mt-2.5 font-serif font-bold text-xl text-[#231915] leading-snug">
                    {pattern.title}
                  </h3>
                  <p className="mt-1.5 text-sm text-[#5E504A] leading-relaxed">
                    {pattern.subtitle}
                  </p>
                </div>

                <div className="mt-auto pt-4">
                  <button
                    type="button"
                    onClick={() => triggerDownloadFeedback(pattern.fileName)}
                    className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#6B8063] hover:bg-[#586B51] text-white font-bold text-sm px-4 py-3 shadow-sm transition-all duration-200 active:scale-[0.98]"
                  >
                    <Download className="w-4 h-4" aria-hidden="true" />
                    Free PDF Download
                  </button>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* C. Section 2: Essential Stitch Video Library (4-Column Grid) */}
        <section className="w-full bg-[#F4E7E0]/55 border-y border-[#EBD7CC]">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16">
            <div className="max-w-2xl">
              <h2 className="font-serif font-bold text-2xl sm:text-3xl text-[#231915]">
                Essential Stitch Video Library
              </h2>
              <p className="mt-2 text-sm sm:text-base text-[#5E504A]">
                Watch close-up, bite-sized video lessons covering foundation stitches and
                amigurumi basics.
              </p>
            </div>

            <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 items-stretch">
              {STITCH_VIDEO_LESSONS.map((lesson, index) => (
                <button
                  key={lesson.id}
                  type="button"
                  onClick={() => setActiveVideoIndex(index)}
                  className="text-left flex flex-col h-full bg-white border border-[#EFE4DD] rounded-2xl p-4 shadow-[0_4px_20px_rgba(35,25,21,0.04)] transition-all duration-300 ease-out hover:-translate-y-1 hover:shadow-[0_10px_28px_rgba(200,100,66,0.10)] group"
                >
                  <div className="w-full flex-1">
                    <MediaPlaceholder
                      type="video"
                      src={lesson.src}
                      aspectClassName="aspect-[16/10]"
                      showPlayButton
                      playButtonVariant="dark"
                      compact
                      label={lesson.thumbnailLabel}
                      className="rounded-xl"
                    />

                    <span
                      className={`inline-block mt-3.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                        lesson.levelTone === "beginner"
                          ? "bg-[#DCE3D6] text-[#4D5E46]"
                          : "bg-[#F7E3DC] text-[#9E472A]"
                      }`}
                    >
                      {lesson.durationBadge}
                    </span>

                    <h3 className="mt-2 font-serif font-bold text-base text-[#231915] group-hover:text-[#C86442] leading-snug transition-colors">
                      {lesson.title}
                    </h3>

                    <p className="mt-1.5 text-xs text-[#5E504A] leading-relaxed">
                      {lesson.note}
                    </p>
                  </div>

                  <span className="mt-auto pt-4 text-xs font-bold text-[#C86442] group-hover:underline underline-offset-4">
                    Watch Free Lesson →
                  </span>
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* D. Section 3: Crochet Hook & Yarn Weight Conversion Chart */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16">
          <div className="bg-white border border-[#EFE4DD] rounded-2xl p-5 sm:p-6 md:p-8 shadow-sm">
            {/* Header Row */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5 pb-6 border-b border-[#EFE4DD]">
              <div className="flex items-start gap-4">
                {/* Terracotta Yarn Icon Badge */}
                <div
                  className="w-12 h-12 rounded-xl bg-[#F4E7E0] border border-[#EBD7CC] flex items-center justify-center text-[#C86442] shrink-0"
                  aria-hidden="true"
                >
                  <svg
                    width="24"
                    height="24"
                    viewBox="0 0 24 24"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <circle cx="11.5" cy="12.5" r="7.5" stroke="currentColor" strokeWidth="1.9" />
                    <path
                      d="M5.5 9.5C8.5 8.5 13.5 9.2 17.5 12.5"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                    />
                    <path
                      d="M9 5.5C8 9 8.5 14 11 19"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                    />
                    <path
                      d="M17 18C18.8 19.2 20.5 18.8 21.8 17.6"
                      stroke="currentColor"
                      strokeWidth="1.6"
                      strokeLinecap="round"
                    />
                  </svg>
                </div>

                <div>
                  <h2 className="font-serif font-bold text-xl sm:text-2xl text-[#231915]">
                    Crochet Hook &amp; Yarn Weight Conversion Chart
                  </h2>
                  <p className="mt-1 text-sm text-[#5E504A]">
                    Quick reference guide for matching standard CYC yarn weights with metric and
                    US hook sizes.
                  </p>
                </div>
              </div>

              {/* Filter Input */}
              <div className="relative w-full lg:w-72 shrink-0">
                <Search
                  className="w-4 h-4 text-[#5E504A] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={chartFilter}
                  onChange={(e) => setChartFilter(e.target.value)}
                  placeholder="Filter by yarn weight or project..."
                  aria-label="Filter by yarn weight or project"
                  className="w-full bg-[#FAF6F2] border border-[#E5D8D0] focus:border-[#C86442] focus:bg-white focus:outline-none rounded-lg pl-10 pr-4 py-2.5 text-sm text-[#231915] placeholder:text-[#8A7B74] transition-colors"
                />
              </div>
            </div>

            {/* Responsive Reference Table */}
            <div className="mt-6 overflow-x-auto rounded-xl border border-[#EFE4DD]">
              <table className="w-full text-left border-collapse min-w-[640px]">
                <thead>
                  <tr className="bg-[#F4E7E0] text-[#231915] text-xs font-bold uppercase tracking-wider">
                    <th scope="col" className="px-4 py-3.5">
                      CYC Weight Category
                    </th>
                    <th scope="col" className="px-4 py-3.5">
                      Metric Hook Size
                    </th>
                    <th scope="col" className="px-4 py-3.5">
                      US Hook Letter
                    </th>
                    <th scope="col" className="px-4 py-3.5">
                      Best Used For
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EFE4DD] text-sm">
                  {filteredRows.length === 0 ? (
                    <tr>
                      <td
                        colSpan={4}
                        className="px-4 py-8 text-center text-[#5E504A]"
                      >
                        No yarn weights match &ldquo;{chartFilter}&rdquo;. Try searching for
                        &ldquo;DK&rdquo;, &ldquo;amigurumi&rdquo;, or &ldquo;4.5 mm&rdquo;.
                      </td>
                    </tr>
                  ) : (
                    filteredRows.map((row) => (
                      <tr
                        key={row.cycCategory}
                        className="hover:bg-[#FAF6F2]/80 transition-colors"
                      >
                        <td className="px-4 py-3.5 font-bold text-[#231915]">
                          {row.cycCategory}
                        </td>
                        <td className="px-4 py-3.5 font-medium text-[#C86442]">
                          {row.metricHook}
                        </td>
                        <td className="px-4 py-3.5 text-[#231915]">
                          {row.usHook}
                        </td>
                        <td className="px-4 py-3.5 text-[#5E504A]">
                          {row.bestUsedFor}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {/* Card Footer */}
            <div className="mt-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
              <p className="text-xs text-[#5E504A]">
                Tip: Always make a small 4&quot; swatch if your project sizing matters, such as
                sweaters or fitted hats.
              </p>
              <button
                type="button"
                onClick={() =>
                  triggerDownloadFeedback("Mimsy Hook & Yarn Conversion Chart.pdf")
                }
                className="inline-flex items-center gap-1.5 text-sm font-bold text-[#C86442] hover:text-[#B25333] hover:underline underline-offset-4 transition-colors shrink-0"
              >
                ↓ Download Printable Reference Card (PDF)
              </button>
            </div>
          </div>
        </section>
      </main>

      <Footer />

      {/* Stitch Video Lightbox Modal */}
      <StitchVideoModal
        lessons={STITCH_VIDEO_LESSONS}
        activeIndex={activeVideoIndex}
        onClose={() => setActiveVideoIndex(null)}
        onSelectIndex={(nextIndex) => setActiveVideoIndex(nextIndex)}
      />

      {/* Download Feedback Toast */}
      {downloadToastFile && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 w-[calc(100%-2.5rem)] max-w-md bg-white border border-[#DCE3D6] rounded-2xl p-4 shadow-xl"
        >
          <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-full bg-[#DCE3D6] text-[#4D5E46] flex items-center justify-center shrink-0">
              <CheckCircle2 className="w-5 h-5" aria-hidden="true" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-bold text-[#231915]">
                Downloading {downloadToastFile} — No account required!
              </p>
              <p className="mt-1 text-xs text-[#5E504A] flex items-center gap-1.5 flex-wrap">
                <Sparkles className="w-3.5 h-3.5 text-[#C86442] shrink-0" aria-hidden="true" />
                <span>Want to save free patterns for later?</span>
                <Link
                  href="/signup"
                  className="font-bold text-[#C86442] hover:underline underline-offset-2"
                >
                  Create a free account
                </Link>
              </p>
            </div>
            <button
              type="button"
              onClick={() => setDownloadToastFile(null)}
              aria-label="Dismiss download message"
              className="p-1 rounded-lg text-[#5E504A] hover:text-[#231915] hover:bg-[#FAF6F2]"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
