"use client";
/* eslint-disable @next/next/no-img-element */

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Bookmark, CheckCircle2, Download, FileText, Play, Scissors, Search, Video, X } from "lucide-react";
import { Scallop } from "@/components/Scallop";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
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

  const FALLBACK = ["/design/coasters.jpg", "/design/hooks.jpg", "/design/doily.jpg", "/design/shell.jpg"];
  const VID = ["/design/hands.jpg", "/design/doily.jpg", "/design/shell.jpg"];

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#261A17]">
      <Navbar />
      <main id="main-content" tabIndex={-1} className="flex-1 focus:outline-none">
        <section className="relative overflow-hidden bg-[#F8CDB5]">
          <img src="/design/doily-dark.svg" alt="" aria-hidden="true" className="m-spin absolute max-w-none pointer-events-none w-[900px] left-[-420px] top-[-300px] opacity-10" />
          <div className="m-wrap relative pt-16 pb-20 flex flex-wrap items-center gap-x-16 gap-y-12">
            <div className="m-reveal flex flex-col gap-6 flex-[1_1_460px] min-w-0">
              <h1 className="m-h1">Take these. Print them. Use them up.</h1>
              <p className="m-lead max-w-[520px]">Free patterns, stitch videos and the size chart you will look up every single time.</p>
              <div className="flex flex-wrap gap-x-6 gap-y-3 text-[15px] font-semibold">
                <span className="inline-flex items-center gap-2"><FileText className="w-[18px] h-[18px] text-[#B54E30]" aria-hidden="true" />{starterPdfs.length > 0 ? `${starterPdfs.length} free ${starterPdfs.length === 1 ? "PDF" : "PDFs"}` : "Free PDFs"}</span>
                <span className="inline-flex items-center gap-2"><Video className="w-[18px] h-[18px] text-[#B54E30]" aria-hidden="true" />Stitch video library</span>
                <span className="inline-flex items-center gap-2"><Scissors className="w-[18px] h-[18px] text-[#B54E30]" aria-hidden="true" />Hook and yarn chart</span>
              </div>
            </div>
            <div className="flex-[1_1_400px] min-w-0">
              <img src="/design/hooks.jpg" alt="Crochet hooks" className="block w-full aspect-[4/3] object-cover rounded-[10px] border-8 border-white" />
            </div>
          </div>
        </section>
        <Scallop top="#F8CDB5" bottom="#FFFFFF" />

        <section className="m-wrap pt-14 pb-20">
          <h2 className="m-h2 mb-8">Free PDF patterns</h2>
          {isLoading ? (
            <div className="grid gap-5" style={{ gridTemplateColumns: "repeat(auto-fill,minmax(min(100%,260px),1fr))" }} aria-busy="true">
              {[1, 2, 3, 4].map((n) => (<div key={n} className="h-[320px] rounded-lg bg-[#FBF4EE] animate-pulse" />))}
            </div>
          ) : starterPdfs.length === 0 ? (
            <div className="bg-[#FBF4EE] rounded-[10px] p-12 text-center">
              <h3 className="m-h3">No free PDFs yet</h3>
              <p className="mt-3 mb-0 text-[17px] text-[#6E5B53]">Free patterns Mimsy publishes will appear here for instant download.</p>
            </div>
          ) : (
            <div className="grid gap-5" style={{ gridTemplateColumns: "repeat(auto-fill,minmax(min(100%,260px),1fr))" }}>
              {starterPdfs.map((pdf, i) => {
                const href = getSafeDownloadHref(pdf.pdfUrl);
                const cover = resolvePatternCoverUrl(pdf.coverImage || pdf.thumbnailUrl, "") || FALLBACK[i % FALLBACK.length];
                return (
                  <article key={pdf.id} className="m-lift flex flex-col bg-[#FBF4EE] rounded-lg overflow-hidden">
                    <img src={cover} alt="" className="block w-full aspect-[4/3] object-cover" />
                    <div className="flex flex-col gap-2 p-5 flex-1">
                      <h3 className="m-serif m-0 text-[22px] leading-[1.25]">{pdf.title}</h3>
                      <p className="m-0 text-[15px] text-[#6E5B53]">{pdf.subtitle || getStarterPdfSizeLabel(pdf)}</p>
                      <div className="mt-auto pt-3">
                        {href ? (
                          <a href={href} target="_blank" rel="noopener noreferrer" download={pdf.pdfFileName || `${pdf.slug}.pdf`}
                            onClick={() => { trackResourceDownloadApi(pdf.id); setDownloadToastFile(pdf.pdfFileName || pdf.title); }}
                            className="m-btn m-btn-peach w-full"><Download className="w-4 h-4" aria-hidden="true" />Download PDF</a>
                        ) : (
                          <Link href={getStarterPdfDetailHref(pdf)} className="m-btn m-btn-peach w-full"><Download className="w-4 h-4" aria-hidden="true" />Open free guide</Link>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        <Scallop top="#FFFFFF" bottom="#3A241D" />
        <section id="conversion-chart" className="bg-[#3A241D]">
          <div className="m-wrap pt-16 pb-20">
            <div className="flex flex-wrap items-end justify-between gap-6 mb-8">
              <div className="flex flex-col gap-3">
                <h2 className="m-h2 !text-white">Hook and yarn conversion</h2>
                <p className="m-lead text-[#EADCD2]">US, metric and Craft Yarn Council weights</p>
              </div>
              <label className="relative flex-[0_1_320px]">
                <span className="sr-only">Filter the chart</span>
                <Search className="w-5 h-5 text-[#6E5B53] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
                <input type="search" value={chartFilter} onChange={(e) => setChartFilter(e.target.value)} placeholder="Try 5 mm or bulky" className="w-full min-h-[52px] rounded bg-white pl-12 pr-4 text-base focus-visible:outline-none" />
              </label>
            </div>
            <div className="overflow-x-auto rounded-[10px]">
              <table className="w-full min-w-[640px] border-collapse text-left text-[16px]">
                <thead>
                  <tr className="bg-[#FBF4EE] text-[#261A17]">
                    {["Metric", "US hook", "Yarn weight (CYC)", "Good for"].map((h) => (<th key={h} scope="col" className="px-5 py-4 font-semibold">{h}</th>))}
                  </tr>
                </thead>
                <tbody className="text-white">
                  {filteredRows.map((r) => (
                    <tr key={`${r.metricHook}-${r.usHook}`} className="border-b border-dashed border-white/20">
                      <td className="px-5 py-4 font-semibold text-[#F8CDB5]">{r.metricHook}</td>
                      <td className="px-5 py-4">{r.usHook}</td>
                      <td className="px-5 py-4">{r.cycCategory}</td>
                      <td className="px-5 py-4 text-[#EADCD2]">{r.bestUsedFor}</td>
                    </tr>
                  ))}
                  {filteredRows.length === 0 && (<tr><td colSpan={4} className="px-5 py-6 text-[#EADCD2]">No sizes match that search.</td></tr>)}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        <Scallop top="#3A241D" bottom="#FBF4EE" />
        <section className="bg-[#FBF4EE]">
          <div className="m-wrap pt-14 pb-20">
            <div className="flex flex-wrap items-end justify-between gap-6 mb-8">
              <h2 className="m-h2">Stitch video library</h2>
              <Link href="/tutorials" className="m-btn m-btn-outline bg-white">See all tutorials</Link>
            </div>
            {stitchVideos.length === 0 ? (
              <p className="m-0 text-[17px] text-[#6E5B53]">{isLoading ? "Loading lessons..." : "New stitch videos are being filmed."}</p>
            ) : (
              <div className="grid gap-6 m-car" style={{ gridTemplateColumns: "repeat(auto-fill,minmax(min(100%,300px),1fr))" }}>
                {stitchVideos.slice(0, 3).map((v, i) => (
                  <button key={v.id} type="button" onClick={() => setActiveVideoIndex(i)} className="m-lift text-left flex flex-col bg-white rounded-lg overflow-hidden border border-[#EADCD2]">
                    <span className="relative block">
                      <img src={v.youtubeId ? `https://img.youtube.com/vi/${v.youtubeId}/hqdefault.jpg` : VID[i % VID.length]} alt="" className="block w-full aspect-video object-cover" />
                      <span className="absolute inset-0 m-auto w-16 h-16 rounded-full bg-white/90 flex items-center justify-center"><Play className="w-6 h-6 text-[#B54E30] ml-1" aria-hidden="true" /></span>
                      {v.durationLabel && <span className="m-tag bg-white absolute left-3 bottom-3">{v.durationLabel}</span>}
                    </span>
                    <span className="p-5 flex flex-col gap-1">
                      <span className="m-serif text-[22px] leading-[1.25]">{v.title}</span>
                      <span className="text-[15px] text-[#6E5B53]">{v.skillLevel}</span>
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </section>

        <section className="relative overflow-hidden">
          <img src="/design/shell.jpg" alt="" aria-hidden="true" className="absolute inset-0 w-full h-full object-cover" />
          <div className="absolute inset-0 bg-[#261A17]/55" aria-hidden="true" />
          <div className="m-wrap relative py-24 flex flex-col items-center text-center gap-5">
            <h2 className="m-h2 !text-white">Keep them all in one place</h2>
            <p className="m-lead text-white max-w-[520px]">A free account saves your PDFs, bookmarks and notes.</p>
            <Link href="/signup" className="m-btn m-btn-clay m-btn-lg">Create a free account</Link>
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
          className="fixed bottom-5 right-5 z-50 w-[calc(100%-2.5rem)] max-w-md bg-white border border-[#EADCD2] rounded-[10px] p-4 shadow-[0_20px_40px_rgba(58,36,29,.2)] m-reveal"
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
