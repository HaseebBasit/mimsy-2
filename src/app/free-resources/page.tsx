"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Bookmark,
  CheckCircle2,
  ChevronRight,
  Download,
  FileText,
  Scissors,
  Search,
  Video,
  X,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { MediaPlaceholder } from "@/components/MediaPlaceholder";
import { StitchVideoModal } from "@/components/StitchVideoModal";
import {
  type StitchVideoLesson,
  YARN_CONVERSION_ROWS,
} from "@/data/freeResources";
import {
  fetchPublicResourcesApi,
  getStarterPdfDetailHref,
  getStarterPdfSizeLabel,
  resolveApiAssetUrl,
  trackResourceDownloadApi,
  type PublicStarterPdfRecord,
  type PublicStitchVideoRecord,
} from "@/lib/api";
import { resolvePatternCoverUrl } from "@/lib/patternMedia";

function mapStitchRecordToLesson(
  vid: PublicStitchVideoRecord,
  idx: number
): StitchVideoLesson {
  return {
    id: vid.id,
    numberLabel: `Lesson ${idx + 1}`,
    title: vid.title,
    durationBadge: `${vid.durationLabel} • ${vid.skillLevel}`,
    levelTone: vid.skillLevel.toLowerCase().includes("beginner")
      ? "beginner"
      : "intermediate",
    note: vid.description || "Close-up crochet demonstration by Mimsy.",
    thumbnailLabel: vid.title,
    abbreviations: [
      { code: "ch", meaning: "Chain Stitch" },
      { code: "sc", meaning: "Single Crochet" },
    ],
    quickTip: vid.description || "Keep hook tension relaxed and count every stitch.",
    src: undefined,
  };
}

export default function FreeResourcesPage() {
  const [starterPdfs, setStarterPdfs] = useState<PublicStarterPdfRecord[]>([]);
  const [stitchVideos, setStitchVideos] = useState<PublicStitchVideoRecord[]>(
    []
  );
  const [chartRows, setChartRows] = useState(YARN_CONVERSION_ROWS);
  const [isLoading, setIsLoading] = useState(true);

  const [chartFilter, setChartFilter] = useState("");
  const [activeVideoIndex, setActiveVideoIndex] = useState<number | null>(null);
  const [downloadToastFile, setDownloadToastFile] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetchPublicResourcesApi().then((res) => {
      if (!active) return;
      setStarterPdfs(res.starterPdfs);
      setStitchVideos(res.stitchVideos);
      if (res.conversionChart.length > 0) {
        setChartRows(
          res.conversionChart.map((r) => ({
            cycCategory: r.cycCategory,
            metricHook: r.metricHook,
            usHook: r.usHook,
            bestUsedFor: r.recommendedProjects,
          }))
        );
      }
      setIsLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  const mappedModalLessons = useMemo(
    () => stitchVideos.map(mapStitchRecordToLesson),
    [stitchVideos]
  );

  const filteredRows = useMemo(() => {
    const query = chartFilter.trim().toLowerCase();
    if (!query) return chartRows;
    return chartRows.filter((row) =>
      `${row.cycCategory} ${row.metricHook} ${row.usHook} ${row.bestUsedFor}`
        .toLowerCase()
        .includes(query)
    );
  }, [chartFilter, chartRows]);

  const getSafeDownloadHref = (rawPdfUrl?: string): string => {
    const cleanUrl = String(rawPdfUrl || "").trim();
    if (!cleanUrl) return "";
    if (
      cleanUrl.startsWith("https://") ||
      cleanUrl.startsWith("http://") ||
      cleanUrl.startsWith("/uploads/") ||
      cleanUrl.startsWith("/api/uploads/") ||
      cleanUrl.startsWith("/pdfs/")
    ) {
      return resolveApiAssetUrl(cleanUrl);
    }
    return "";
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF6F2] text-[#231915]">
      <Navbar />

      <main id="main-content" tabIndex={-1} className="flex-1 focus:outline-none">
        {/* A. Header & Breadcrumbs */}
        <section className="w-full bg-[#FAF6F2] border-b border-[#EFE4DD]">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-10 md:pt-10 md:pb-12">
            <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-sm">
              <Link
                href="/"
                className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] px-1 font-medium text-[#9E4427] hover:text-[#85381F] transition-colors"
              >
                Home
              </Link>
              <ChevronRight className="w-4 h-4 text-[#6E5E57]" aria-hidden="true" />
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

          {isLoading ? (
            <div
              className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch"
              aria-busy="true"
              aria-label="Loading free starter PDF patterns"
            >
              {[1, 2, 3].map((idx) => (
                <div
                  key={idx}
                  className="flex flex-col h-full min-h-[460px] bg-white border border-[#EFE4DD] rounded-2xl p-5 shadow-[0_4px_20px_rgba(35,25,21,0.04)] animate-pulse"
                >
                  <div className="aspect-[4/3] w-full rounded-xl bg-[#F4E7E0]" />
                  <div className="mt-4 h-6 w-36 rounded-full bg-[#DCE3D6]/70" />
                  <div className="mt-3 h-6 w-3/4 rounded-lg bg-[#EFE4DD]" />
                  <div className="mt-2 h-4 w-5/6 rounded-lg bg-[#F4E7E0]" />
                  <div className="mt-auto pt-4">
                    <div className="h-11 w-full rounded-xl bg-[#EFE4DD]" />
                  </div>
                </div>
              ))}
            </div>
          ) : starterPdfs.length === 0 ? (
            <div className="mt-8 bg-white border border-dashed border-[#D5C2B7] rounded-2xl p-10 text-center shadow-card">
              <FileText className="w-8 h-8 text-[#9E4427] mx-auto mb-2" aria-hidden="true" />
              <h3 className="font-serif font-bold text-xl text-[#231915]">
                No free PDF patterns published yet
              </h3>
              <p className="mt-1.5 text-sm text-[#5E504A] max-w-md mx-auto">
                Free starter crochet patterns published by Mimsy will appear right here for instant download.
              </p>
            </div>
          ) : (
            <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
              {starterPdfs.map((pattern) => {
                const downloadHref = getSafeDownloadHref(pattern.pdfUrl);
                const coverSrc = resolvePatternCoverUrl(
                  pattern.coverImage || pattern.thumbnailUrl,
                  ""
                );

                return (
                  <article
                    key={pattern.id}
                    className="flex flex-col h-full bg-white border border-[#EFE4DD] rounded-2xl p-5 shadow-[0_4px_20px_rgba(35,25,21,0.04)] transition-all duration-300 ease-out hover:-translate-y-1 hover:shadow-[0_10px_28px_rgba(200,100,66,0.10)]"
                  >
                    <div className="flex-1">
                      <MediaPlaceholder
                        type="pdf"
                        src={coverSrc || undefined}
                        aspectClassName="aspect-[4/3]"
                        label={pattern.title}
                        className="rounded-xl"
                      />

                      <span className="inline-block mt-4 px-2.5 py-1 rounded-full text-xs font-bold bg-[#DCE3D6] text-[#4D5E46]">
                        Free Starter • {getStarterPdfSizeLabel(pattern)}
                      </span>

                      <h3 className="mt-2.5 font-serif font-bold text-xl text-[#231915] leading-snug">
                        {pattern.title}
                      </h3>
                      <p className="mt-1.5 text-sm text-[#5E504A] leading-relaxed">
                        {pattern.subtitle}
                      </p>
                    </div>

                    <div className="mt-auto pt-4">
                      {downloadHref ? (
                        <a
                          href={downloadHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          download={pattern.pdfFileName || `${pattern.slug}.pdf`}
                          onClick={() => {
                            trackResourceDownloadApi(pattern.id);
                            setDownloadToastFile(pattern.pdfFileName || pattern.title);
                          }}
                          className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#4D5E46] hover:bg-[#3E4C38] text-white font-bold text-sm px-4 py-3 shadow-sm transition-all duration-200 active:scale-[0.98]"
                        >
                          <Download className="w-4 h-4" aria-hidden="true" />
                          Download Free PDF
                        </a>
                      ) : (
                        <Link
                          href={getStarterPdfDetailHref(pattern)}
                          className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#4D5E46] hover:bg-[#3E4C38] text-white font-bold text-sm px-4 py-3 shadow-sm transition-all duration-200 active:scale-[0.98]"
                        >
                          <Download className="w-4 h-4" aria-hidden="true" />
                          Open Free Guide
                        </Link>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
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

            {stitchVideos.length === 0 ? (
              <div className="mt-8 bg-white border border-dashed border-[#D5C2B7] rounded-2xl p-10 text-center shadow-card">
                <Video className="w-8 h-8 text-[#9E4427] mx-auto mb-2" aria-hidden="true" />
                <h3 className="font-serif font-bold text-xl text-[#231915]">
                  New stitch video guides are coming soon!
                </h3>
                <p className="mt-1.5 text-sm text-[#5E504A] max-w-md mx-auto">
                  Video tutorials uploaded by Mimsy will show up cleanly in this library.
                </p>
              </div>
            ) : (
              <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 items-stretch">
                {stitchVideos.map((lesson, index) => (
                  <div
                    key={lesson.id}
                    className="flex flex-col h-full bg-white border border-[#EFE4DD] rounded-2xl p-4 shadow-[0_4px_20px_rgba(35,25,21,0.04)] transition-all duration-300 ease-out hover:-translate-y-1 hover:shadow-[0_10px_28px_rgba(200,100,66,0.10)] group"
                  >
                    <div className="w-full flex-1">
                      <MediaPlaceholder
                        type="video"
                        youtubeId={lesson.youtubeId || undefined}
                        videoUrl={lesson.videoUrl || undefined}
                        aspectClassName="aspect-[16/10]"
                        showPlayButton
                        playButtonVariant="dark"
                        compact
                        label={lesson.title}
                        className="rounded-xl"
                      />

                      <span className="inline-block mt-3.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#DCE3D6] text-[#4D5E46]">
                        {lesson.durationLabel}
                      </span>

                      <h3 className="mt-2 font-serif font-bold text-base text-[#231915] group-hover:text-[#9E4427] leading-snug transition-colors">
                        {lesson.title}
                      </h3>

                      <p className="mt-1.5 text-xs text-[#5E504A] leading-relaxed">
                        {lesson.description}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => setActiveVideoIndex(index)}
                      className="mt-auto pt-4 min-h-[44px] text-left text-xs font-bold text-[#9E4427] hover:underline underline-offset-4"
                    >
                      Open Lesson Notes →
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* D. Section 3: Crochet Hook & Yarn Weight Conversion Chart */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16">
          <div className="bg-white border border-[#EFE4DD] rounded-2xl p-5 sm:p-6 md:p-8 shadow-sm">
            {/* Header Row */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5 pb-6 border-b border-[#EFE4DD]">
              <div className="flex items-start gap-4">
                <div
                  className="w-12 h-12 rounded-xl bg-[#F4E7E0] border border-[#EBD7CC] flex items-center justify-center text-[#9E4427] shrink-0"
                  aria-hidden="true"
                >
                  <Scissors className="w-5 h-5" />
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
                  className="w-full min-h-[44px] bg-[#FAF6F2] border border-[#E5D8D0] focus:border-[#9E4427] focus:bg-white rounded-lg pl-10 pr-4 py-2.5 text-sm text-[#231915] placeholder:text-[#6E5E57] transition-colors"
                />
              </div>
            </div>

            {/* Responsive Reference Table */}
            <div className="mt-6 overflow-x-auto rounded-xl border border-[#EFE4DD]">
              <table className="w-full text-left border-collapse">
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
                        No yarn weights match &ldquo;{chartFilter}&rdquo;.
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
                        <td className="px-4 py-3.5 font-semibold text-[#9E4427]">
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
          </div>
        </section>
      </main>

      <Footer />

      {/* Stitch Video Lightbox Modal */}
      {mappedModalLessons.length > 0 && (
        <StitchVideoModal
          lessons={mappedModalLessons}
          activeIndex={activeVideoIndex}
          onClose={() => setActiveVideoIndex(null)}
          onSelectIndex={(nextIndex) => setActiveVideoIndex(nextIndex)}
        />
      )}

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
                Opening {downloadToastFile} — No account required!
              </p>
              <p className="mt-1 text-xs text-[#5E504A] flex items-center gap-1.5 flex-wrap">
                <Bookmark className="w-3.5 h-3.5 text-[#9E4427] shrink-0" aria-hidden="true" />
                <span>Want to save free patterns for later?</span>
                <Link
                  href="/signup"
                  className="inline-flex items-center min-h-[44px] font-bold text-[#9E4427] hover:text-[#85381F] hover:underline underline-offset-2"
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
