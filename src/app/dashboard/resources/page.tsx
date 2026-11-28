"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Bookmark,
  CheckCircle2,
  Clock,
  Download,
  FileText,
  NotebookPen,
  Play,
  Plus,
  Search,
  Sparkles,
  Star,
  X,
} from "lucide-react";
import { MediaPlaceholder } from "@/components/MediaPlaceholder";
import {
  FALLBACK_CONVERSION_CHART,
  FALLBACK_STITCH_NOTES,
  FALLBACK_STUDENT_RESOURCES,
  type ConversionChartRow,
  type SavedStitchNote,
  type StudentResourceItem,
} from "@/data/studentResources";
import {
  fetchStudentResourceLibrary,
  saveStitchNoteApi,
  toggleResourceBookmarkApi,
} from "@/lib/api";

type ResourceTab = "all" | "pdfs" | "videos" | "chart" | "notes";

const LOCAL_RESOURCES_KEY = "mimsy_student_resources_v1";
const LOCAL_NOTES_KEY = "mimsy_stitch_notes_v1";

function loadStoredResources(): StudentResourceItem[] {
  if (typeof window === "undefined") return FALLBACK_STUDENT_RESOURCES;
  try {
    const raw = window.localStorage.getItem(LOCAL_RESOURCES_KEY);
    if (!raw) return FALLBACK_STUDENT_RESOURCES;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) return parsed;
  } catch {
    // Ignore malformed cache
  }
  return FALLBACK_STUDENT_RESOURCES;
}

function saveStoredResources(items: StudentResourceItem[]) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(LOCAL_RESOURCES_KEY, JSON.stringify(items));
  } catch {
    // Ignore storage limits
  }
}

function loadStoredNotes(): SavedStitchNote[] {
  if (typeof window === "undefined") return FALLBACK_STITCH_NOTES;
  try {
    const raw = window.localStorage.getItem(LOCAL_NOTES_KEY);
    if (!raw) return FALLBACK_STITCH_NOTES;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) return parsed;
  } catch {
    // Ignore malformed cache
  }
  return FALLBACK_STITCH_NOTES;
}

function saveStoredNotes(notes: SavedStitchNote[]) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(LOCAL_NOTES_KEY, JSON.stringify(notes));
  } catch {
    // Ignore storage limits
  }
}

export default function DashboardResourcesPage() {
  const [resources, setResources] = useState<StudentResourceItem[]>(
    FALLBACK_STUDENT_RESOURCES
  );
  const [conversionChart, setConversionChart] = useState<ConversionChartRow[]>(
    FALLBACK_CONVERSION_CHART
  );
  const [stitchNotes, setStitchNotes] = useState<SavedStitchNote[]>(
    FALLBACK_STITCH_NOTES
  );

  const [activeTab, setActiveTab] = useState<ResourceTab>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [chartFilter, setChartFilter] = useState("");
  const [activeVideoGuide, setActiveVideoGuide] =
    useState<StudentResourceItem | null>(null);
  const [activeTimestampIdx, setActiveTimestampIdx] = useState(0);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // New note form
  const [noteTopic, setNoteTopic] = useState("");
  const [noteBody, setNoteBody] = useState("");
  const [isSavingNote, setIsSavingNote] = useState(false);

  useEffect(() => {
    let active = true;
    setResources(loadStoredResources());
    setStitchNotes(loadStoredNotes());

    fetchStudentResourceLibrary().then((res) => {
      if (!active) return;
      if (res.source === "api") {
        setResources(res.resources);
        saveStoredResources(res.resources);
        if (res.conversionChart.length > 0) {
          setConversionChart(res.conversionChart);
        }
        if (res.savedStitchNotes.length > 0) {
          setStitchNotes(res.savedStitchNotes);
          saveStoredNotes(res.savedStitchNotes);
        }
      }
    });

    return () => {
      active = false;
    };
  }, []);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((curr) => (curr === msg ? null : curr));
    }, 2800);
  };

  const filteredVideos = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return resources.filter((item) => {
      if (item.type !== "stitch_video") return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q)
      );
    });
  }, [resources, searchQuery]);

  const filteredPdfs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return resources.filter((item) => {
      if (item.type !== "free_pdf") return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q)
      );
    });
  }, [resources, searchQuery]);

  const filteredChartRows = useMemo(() => {
    const q = (chartFilter || searchQuery).trim().toLowerCase();
    if (!q) return conversionChart;
    return conversionChart.filter(
      (row) =>
        row.cycCategory.toLowerCase().includes(q) ||
        row.metricHook.toLowerCase().includes(q) ||
        row.usHook.toLowerCase().includes(q) ||
        row.recommendedProjects.toLowerCase().includes(q)
    );
  }, [conversionChart, chartFilter, searchQuery]);

  const handleToggleBookmark = async (item: StudentResourceItem) => {
    const nextState = !item.isBookmarked;
    const updated = resources.map((r) =>
      r.id === item.id || r.slug === item.slug
        ? { ...r, isBookmarked: nextState }
        : r
    );
    setResources(updated);
    saveStoredResources(updated);
    showToast(
      nextState
        ? `Bookmarked "${item.title}" in your library.`
        : `Removed "${item.title}" bookmark.`
    );

    await toggleResourceBookmarkApi(item.id || item.slug);
  };

  const handleDownloadPdf = (item: StudentResourceItem) => {
    const guideText = [
      `MIMSY CROCHET — PRINTABLE FREE STARTER PATTERN`,
      `Title: ${item.title}`,
      `Category: ${item.category} | Level: ${item.level} | ${item.durationOrPages}`,
      ``,
      `OVERVIEW`,
      item.summary,
      ``,
      `HOOK & YARN REMINDERS`,
      `• Recommended Hook: 3.5mm – 4.0mm ergonomic hook`,
      `• Suggested Yarn: 100% Cotton DK for crisp stitch definition`,
      `• Tip: Count stitches at the end of every round and place a marker in stitch 1.`,
    ].join("\n");

    const blob = new Blob([guideText], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${item.slug}.txt`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showToast(`Downloaded "${item.title}" starter guide!`);
  };

  const handleDownloadChartPdf = () => {
    const chartText = [
      `MIMSY CROCHET — HOOK & YARN WEIGHT CONVERSION CHART`,
      `Updated: Nov 2026`,
      ``,
      ...conversionChart.map(
        (row) =>
          `${row.cycCategory} | Metric: ${row.metricHook} | US: ${row.usHook} | Projects: ${row.recommendedProjects}`
      ),
    ].join("\n");

    const blob = new Blob([chartText], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "mimsy-crochet-hook-yarn-chart.txt";
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showToast("Downloaded printable Crochet Hook & Yarn Weight Chart!");
  };

  const handleSaveStitchNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteTopic.trim() || !noteBody.trim()) {
      showToast("Please add both a topic title and your stitch note.");
      return;
    }
    setIsSavingNote(true);

    const apiRes = await saveStitchNoteApi({
      topicTitle: noteTopic.trim(),
      questionOrNote: noteBody.trim(),
    });

    if (apiRes.source === "api") {
      setStitchNotes(apiRes.savedStitchNotes);
      saveStoredNotes(apiRes.savedStitchNotes);
    } else {
      const localNote: SavedStitchNote = {
        id: `local-note-${Date.now()}`,
        topicTitle: noteTopic.trim(),
        questionOrNote: noteBody.trim(),
        instructorReply:
          "Saved in your stitch notebook — bring this reminder to your next 1-on-1 call if you would like Mimsy to demonstrate it live.",
        createdAt: new Date().toISOString(),
      };
      const nextNotes = [localNote, ...stitchNotes];
      setStitchNotes(nextNotes);
      saveStoredNotes(nextNotes);
    }

    setNoteTopic("");
    setNoteBody("");
    setIsSavingNote(false);
    showToast("Saved stitch note to your notebook!");
  };

  const showVideosSection = activeTab === "all" || activeTab === "videos";
  const showPdfsSection = activeTab === "all" || activeTab === "pdfs";
  const showChartSection = activeTab === "all" || activeTab === "chart";
  const showNotesSection = activeTab === "notes";

  return (
    <div className="space-y-7">
      {/* 1. Header, Breadcrumb, Filter Tabs & Live Search */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#7D6C63]">
          <div className="flex items-center gap-1.5 font-medium">
            <Link href="/dashboard" className="hover:text-[#C86442]">
              Dashboard
            </Link>
            <span>/</span>
            <span className="text-[#231915]">
              Resource Library &amp; Saved Guides
            </span>
          </div>
          <Link
            href="/free-resources"
            className="text-xs font-semibold text-[#C86442] hover:underline"
          >
            Public Resource Library →
          </Link>
        </div>

        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div>
            <h1 className="font-serif font-bold text-2xl sm:text-3xl text-[#231915]">
              Student Resource Library &amp; Reference Tools
            </h1>
            <p className="mt-1 text-sm text-[#5E504A] max-w-2xl">
              Access your bookmarked stitch guides, saved downloadable PDF
              resources, and conversion charts.
            </p>
          </div>

          <div className="relative w-full lg:w-72 shrink-0">
            <Search className="w-4 h-4 text-[#7D6C63] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search resources..."
              className="w-full rounded-full border border-[#E6D6CC] bg-white pl-10 pr-4 py-2.5 text-sm text-[#231915] placeholder:text-[#9C8B82] focus:border-[#C86442] focus:outline-none"
            />
          </div>
        </div>

        {/* Interactive Tab Switcher */}
        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              { id: "all", label: "All Resources" },
              {
                id: "pdfs",
                label: `Saved Free PDFs (${filteredPdfs.length})`,
              },
              {
                id: "videos",
                label: `Bookmarked Stitch Videos (${filteredVideos.length})`,
              },
              { id: "chart", label: "Yarn & Hook Chart" },
              {
                id: "notes",
                label: `My Stitch Notes & Q&A (${stitchNotes.length})`,
              },
            ] as { id: ResourceTab; label: string }[]
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`rounded-full px-4 py-2 text-xs sm:text-sm font-medium transition-colors ${
                activeTab === tab.id
                  ? "bg-[#C86442] text-white"
                  : "bg-[#F4E7E0] text-[#5E504A] hover:bg-[#EBD7CC] hover:text-[#231915]"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* 2. Top Section: Bookmarked Stitch Videos & Guides (3-Column Grid) */}
      {showVideosSection && (
        <section className="space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-serif text-xl font-bold text-[#231915] flex items-center gap-2">
              <Bookmark className="w-4 h-4 text-[#C86442]" />
              Bookmarked Stitch Videos &amp; Guides
            </h2>
            <span className="text-xs font-medium text-[#7D6C63]">
              {filteredVideos.filter((v) => v.isBookmarked).length} bookmarked
            </span>
          </div>

          {filteredVideos.length === 0 ? (
            <div className="rounded-2xl bg-white border border-[#EFE4DD] p-8 text-center text-sm text-[#5E504A]">
              No stitch video guides match your search.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
              {filteredVideos.map((video) => (
                <article
                  key={video.id}
                  className="flex flex-col h-full bg-white border border-[#EFE4DD] rounded-2xl overflow-hidden shadow-xs hover:shadow-md transition-shadow"
                >
                  <div className="relative aspect-video w-full shrink-0 overflow-hidden bg-[#EFE4DD]">
                    <MediaPlaceholder
                      type="video"
                      showPlayButton
                      playButtonVariant="terracotta"
                      aspectClassName="h-full w-full"
                      durationBadge={video.durationOrPages}
                      label="Close-Up Stitch Tutorial Video"
                    />
                    <button
                      type="button"
                      onClick={() => handleToggleBookmark(video)}
                      aria-label={
                        video.isBookmarked
                          ? `Remove bookmark from ${video.title}`
                          : `Bookmark ${video.title}`
                      }
                      className={`absolute top-3 right-3 h-9 w-9 rounded-full flex items-center justify-center border shadow-xs transition-colors ${
                        video.isBookmarked
                          ? "bg-[#C86442] border-[#C86442] text-white"
                          : "bg-white/95 border-[#E6D6CC] text-[#7D6C63] hover:text-[#C86442]"
                      }`}
                    >
                      <Star
                        className={`w-4 h-4 ${
                          video.isBookmarked ? "fill-current" : ""
                        }`}
                      />
                    </button>
                  </div>

                  <div className="flex flex-col flex-1 p-5">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span
                        className={`rounded-full px-2.5 py-0.5 font-semibold ${
                          video.level === "Beginner"
                            ? "bg-[#DCE3D6] text-[#4D5E46]"
                            : "bg-[#F4E7E0] text-[#9A4B30]"
                        }`}
                      >
                        {video.durationOrPages} • {video.level}
                      </span>
                      <span className="text-[#7D6C63] font-medium">
                        {video.category}
                      </span>
                    </div>

                    <h3 className="font-serif font-bold text-lg text-[#231915] mt-2.5">
                      {video.title}
                    </h3>

                    <p className="text-xs sm:text-sm text-[#5E504A] mt-2 leading-relaxed">
                      {video.summary}
                    </p>

                    <div className="mt-auto pt-4">
                      <button
                        type="button"
                        onClick={() => {
                          setActiveVideoGuide(video);
                          setActiveTimestampIdx(0);
                        }}
                        className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#C86442] hover:bg-[#B25434] text-white font-semibold text-sm py-2.5 transition-colors"
                      >
                        <Play className="w-4 h-4 fill-current" />
                        Watch Guide
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      )}

      {/* 3. Saved Free Starter PDFs Row (3-Column Grid) */}
      {showPdfsSection && (
        <section className="space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-serif text-xl font-bold text-[#231915] flex items-center gap-2">
              <FileText className="w-4 h-4 text-[#4D5E46]" />
              Saved Free Starter PDFs
            </h2>
            <span className="text-xs font-medium text-[#7D6C63]">
              Printable pattern downloads
            </span>
          </div>

          {filteredPdfs.length === 0 ? (
            <div className="rounded-2xl bg-white border border-[#EFE4DD] p-8 text-center text-sm text-[#5E504A]">
              No free starter PDFs match your search.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
              {filteredPdfs.map((pdf) => (
                <article
                  key={pdf.id}
                  className="flex flex-col h-full bg-white border border-[#EFE4DD] rounded-2xl overflow-hidden shadow-xs hover:shadow-md transition-shadow"
                >
                  <div className="relative aspect-[4/3] w-full shrink-0 overflow-hidden bg-[#F4E7E0]">
                    <MediaPlaceholder
                      type="pdf"
                      aspectClassName="h-full w-full"
                      label={pdf.title}
                    />
                    <button
                      type="button"
                      onClick={() => handleToggleBookmark(pdf)}
                      aria-label={
                        pdf.isBookmarked
                          ? `Remove bookmark from ${pdf.title}`
                          : `Bookmark ${pdf.title}`
                      }
                      className={`absolute top-3 right-3 h-9 w-9 rounded-full flex items-center justify-center border shadow-xs transition-colors ${
                        pdf.isBookmarked
                          ? "bg-[#C86442] border-[#C86442] text-white"
                          : "bg-white/95 border-[#E6D6CC] text-[#7D6C63] hover:text-[#C86442]"
                      }`}
                    >
                      <Star
                        className={`w-4 h-4 ${
                          pdf.isBookmarked ? "fill-current" : ""
                        }`}
                      />
                    </button>
                  </div>

                  <div className="flex flex-col flex-1 p-5">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="rounded-full bg-[#DCE3D6] px-2.5 py-0.5 font-semibold text-[#4D5E46]">
                        {pdf.durationOrPages}
                      </span>
                      <span className="text-[#7D6C63] font-medium">
                        {pdf.level}
                      </span>
                    </div>

                    <h3 className="font-serif font-bold text-lg text-[#231915] mt-2.5">
                      {pdf.title}
                    </h3>

                    <p className="text-xs sm:text-sm text-[#5E504A] mt-2 leading-relaxed">
                      {pdf.summary}
                    </p>

                    <div className="mt-auto pt-4">
                      <button
                        type="button"
                        onClick={() => handleDownloadPdf(pdf)}
                        className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#4D5E46] hover:bg-[#3F4E39] text-white font-semibold text-sm py-2.5 transition-colors"
                      >
                        <Download className="w-4 h-4" />
                        ↓ Download Free PDF
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      )}

      {/* 4. Bottom Card: Interactive Crochet Hook & Yarn Weight Conversion Chart */}
      {showChartSection && (
        <section className="bg-white border border-[#EFE4DD] rounded-2xl p-6 shadow-sm space-y-5">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex items-start gap-3.5">
              <div className="h-10 w-10 rounded-xl bg-[#F4E7E0] border border-[#E6D6CC] flex items-center justify-center text-[#C86442] shrink-0">
                <Sparkles className="w-5 h-5" />
              </div>
              <div>
                <h2 className="font-serif font-bold text-xl text-[#231915]">
                  Crochet Hook &amp; Yarn Weight Conversion Chart
                </h2>
                <p className="text-xs sm:text-sm text-[#5E504A] mt-0.5">
                  Quick reference guide matching US, UK, and Metric hook sizes
                  to standard yarn weight categories.
                </p>
              </div>
            </div>

            <div className="relative w-full lg:w-72 shrink-0">
              <Search className="w-4 h-4 text-[#7D6C63] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={chartFilter}
                onChange={(e) => setChartFilter(e.target.value)}
                placeholder="Filter by yarn weight or project..."
                className="w-full rounded-full border border-[#E6D6CC] bg-[#FAF6F2] pl-10 pr-4 py-2 text-xs sm:text-sm text-[#231915] placeholder:text-[#9C8B82] focus:border-[#C86442] focus:outline-none"
              />
            </div>
          </div>

          <div className="overflow-x-auto rounded-xl border border-[#EFE4DD]">
            <table className="w-full text-left border-collapse min-w-[600px]">
              <thead>
                <tr className="bg-[#F4E7E0] text-[#231915] text-xs font-bold uppercase tracking-wider">
                  <th className="px-4 py-3">Yarn Weight Category</th>
                  <th className="px-4 py-3">Metric Hook Size</th>
                  <th className="px-4 py-3">US Hook Letter</th>
                  <th className="px-4 py-3">Recommended Projects</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFE4DD] text-sm">
                {filteredChartRows.length === 0 ? (
                  <tr>
                    <td
                      colSpan={4}
                      className="px-4 py-6 text-center text-xs text-[#7D6C63]"
                    >
                      No yarn categories match &quot;{chartFilter}&quot;.
                    </td>
                  </tr>
                ) : (
                  filteredChartRows.map((row) => (
                    <tr
                      key={row.cycCategory}
                      className="hover:bg-[#FAF6F2]/75 transition-colors"
                    >
                      <td className="px-4 py-3 font-semibold text-[#231915]">
                        {row.cycCategory}
                      </td>
                      <td className="px-4 py-3 font-semibold text-[#C86442]">
                        {row.metricHook}
                      </td>
                      <td className="px-4 py-3 text-[#231915]">{row.usHook}</td>
                      <td className="px-4 py-3 text-[#5E504A]">
                        {row.recommendedProjects}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <div className="pt-2 border-t border-[#F4E7E0] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <span className="text-xs font-medium text-[#7D6C63]">
              Last Updated: Nov 2026 • Printable Format
            </span>
            <button
              type="button"
              onClick={handleDownloadChartPdf}
              className="inline-flex items-center justify-center gap-2 rounded-full bg-[#C86442] hover:bg-[#B25434] text-white font-semibold text-xs sm:text-sm px-5 py-2.5 transition-colors self-start sm:self-auto"
            >
              <Download className="w-4 h-4" />
              ↓ Download Printable Chart (PDF)
            </button>
          </div>
        </section>
      )}

      {/* 5. My Stitch Notes & Saved Q&A Tab (also accessible via tab switcher) */}
      {showNotesSection && (
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Add Note Form */}
          <form
            onSubmit={handleSaveStitchNote}
            className="lg:col-span-5 bg-white border border-[#EFE4DD] rounded-2xl p-6 shadow-xs space-y-4"
          >
            <div className="flex items-center gap-2.5">
              <div className="h-9 w-9 rounded-xl bg-[#F4E7E0] flex items-center justify-center text-[#C86442]">
                <NotebookPen className="w-4 h-4" />
              </div>
              <div>
                <h2 className="font-serif text-lg font-bold text-[#231915]">
                  Add Stitch Note or Question
                </h2>
                <p className="text-xs text-[#5E504A]">
                  Keep hook sizes, yarn pairings, and Q&amp;A notes handy.
                </p>
              </div>
            </div>

            <div>
              <label
                htmlFor="stitch-note-topic"
                className="block text-xs font-semibold uppercase tracking-wide text-[#5E504A] mb-1.5"
              >
                Topic Title
              </label>
              <input
                id="stitch-note-topic"
                type="text"
                value={noteTopic}
                onChange={(e) => setNoteTopic(e.target.value)}
                placeholder="e.g., Bunny Plushie Tension & Hook Size"
                className="w-full rounded-xl border border-[#E6D6CC] bg-[#FAF6F2] px-3.5 py-2.5 text-sm text-[#231915] placeholder:text-[#9C8B82] focus:border-[#C86442] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="stitch-note-body"
                className="block text-xs font-semibold uppercase tracking-wide text-[#5E504A] mb-1.5"
              >
                Your Reminder or Question
              </label>
              <textarea
                id="stitch-note-body"
                rows={4}
                value={noteBody}
                onChange={(e) => setNoteBody(e.target.value)}
                placeholder="Use 3.5mm hook with Cotton DK yarn for tighter amigurumi stitches..."
                className="w-full rounded-xl border border-[#E6D6CC] bg-[#FAF6F2] p-3.5 text-sm text-[#231915] placeholder:text-[#9C8B82] focus:border-[#C86442] focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={isSavingNote}
              className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#C86442] hover:bg-[#B25434] disabled:opacity-60 text-white font-semibold text-sm py-2.5 transition-colors"
            >
              <Plus className="w-4 h-4" />
              {isSavingNote ? "Saving Note..." : "Save Stitch Note"}
            </button>
          </form>

          {/* Saved Notes List */}
          <div className="lg:col-span-7 space-y-3">
            {stitchNotes.map((note) => (
              <article
                key={note.id}
                className="bg-white border border-[#EFE4DD] rounded-2xl p-5 shadow-xs space-y-2.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-serif text-lg font-bold text-[#231915]">
                    {note.topicTitle}
                  </h3>
                  <span className="text-xs text-[#7D6C63]">
                    {new Date(note.createdAt).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    })}
                  </span>
                </div>

                <p className="text-sm text-[#231915] leading-relaxed">
                  {note.questionOrNote}
                </p>

                {note.instructorReply && (
                  <div className="rounded-xl bg-[#F4E7E0]/75 border border-[#E6D6CC] px-3.5 py-2.5 text-xs text-[#5E504A]">
                    <strong className="text-[#9A4B30]">Note Status:</strong>{" "}
                    {note.instructorReply}
                  </div>
                )}
              </article>
            ))}
          </div>
        </section>
      )}

      {/* Stitch Guide Lightbox Modal */}
      {activeVideoGuide && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#231915]/60 backdrop-blur-xs p-4 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-labelledby="stitch-lightbox-title"
        >
          <div className="w-full max-w-3xl rounded-3xl bg-[#FAF6F2] border border-[#E6D6CC] shadow-2xl overflow-hidden my-auto">
            <div className="flex items-start justify-between gap-4 px-6 py-4 bg-[#F4E7E0] border-b border-[#E6D6CC]">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#9A4B30]">
                  {activeVideoGuide.category} • {activeVideoGuide.level} •{" "}
                  {activeVideoGuide.durationOrPages}
                </p>
                <h2
                  id="stitch-lightbox-title"
                  className="font-serif text-xl sm:text-2xl font-bold text-[#231915] mt-0.5"
                >
                  {activeVideoGuide.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setActiveVideoGuide(null)}
                aria-label="Close stitch video guide"
                className="p-2 rounded-full text-[#5E504A] hover:bg-[#E6D6CC]/60 hover:text-[#231915] transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-5 max-h-[82vh] overflow-y-auto">
              <MediaPlaceholder
                type="video"
                youtubeId={activeVideoGuide.youtubeId}
                playButtonVariant="terracotta"
                aspectClassName="aspect-video w-full rounded-2xl"
                label={`${activeVideoGuide.title} — Close-Up Stitch Guide`}
              />

              <p className="text-sm text-[#5E504A] leading-relaxed">
                {activeVideoGuide.summary}
              </p>

              {activeVideoGuide.timestamps.length > 0 && (
                <div className="space-y-2.5">
                  <h3 className="font-serif text-base font-bold text-[#231915] flex items-center gap-1.5">
                    <Clock className="w-4 h-4 text-[#C86442]" />
                    Clickable Chapter Timestamps
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {activeVideoGuide.timestamps.map((ts, idx) => (
                      <button
                        key={ts.time}
                        type="button"
                        onClick={() => setActiveTimestampIdx(idx)}
                        className={`rounded-xl px-3.5 py-2.5 border text-left flex items-center gap-3 transition-all ${
                          activeTimestampIdx === idx
                            ? "border-[#C86442] bg-white shadow-xs"
                            : "border-[#E6D6CC] bg-white/60 hover:border-[#C86442]/45"
                        }`}
                      >
                        <span className="font-mono text-xs font-bold text-[#C86442] bg-[#F4E7E0] px-2 py-0.5 rounded-md">
                          {ts.time}
                        </span>
                        <span className="text-xs sm:text-sm font-medium text-[#231915]">
                          {ts.label}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Feedback Toast */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 bg-white border border-[#DCE3D6] rounded-2xl px-4 py-3 shadow-xl flex items-center gap-3 max-w-sm"
        >
          <CheckCircle2
            className="w-5 h-5 text-[#4D5E46] shrink-0"
            aria-hidden="true"
          />
          <p className="text-xs sm:text-sm font-semibold text-[#231915]">
            {toastMessage}
          </p>
          <button
            type="button"
            onClick={() => setToastMessage(null)}
            aria-label="Close notification"
            className="p-1 text-[#5E504A] hover:text-[#231915]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
}
