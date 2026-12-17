"use client";
/* eslint-disable @next/next/no-img-element */

import React, { useEffect, useMemo, useState } from "react";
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
  X,
} from "lucide-react";
import { MediaPlaceholder } from "@/components/MediaPlaceholder";
import {
  FALLBACK_CONVERSION_CHART,
  type ConversionChartRow,
  type SavedStitchNote,
  type StudentResourceItem,
} from "@/data/studentResources";
import {
  fetchStudentResourceLibrary,
  saveStitchNoteApi,
  toggleResourceBookmarkApi,
} from "@/lib/api";
import { useDialogA11y } from "@/lib/useDialogA11y";


export default function DashboardResourcesPage() {
  const [resources, setResources] = useState<StudentResourceItem[]>([]);
  const [conversionChart, setConversionChart] = useState<ConversionChartRow[]>(
    FALLBACK_CONVERSION_CHART
  );
  const [stitchNotes, setStitchNotes] = useState<SavedStitchNote[]>([]);

  const [searchQuery, setSearchQuery] = useState("");
  const [chartFilter, setChartFilter] = useState("");
  const [activeVideoGuide, setActiveVideoGuide] =
    useState<StudentResourceItem | null>(null);
  const activeVideoGuideDialogRef = useDialogA11y<HTMLDivElement>(Boolean(activeVideoGuide), () =>
    setActiveVideoGuide(null)
  );
  const [activeTimestampIdx, setActiveTimestampIdx] = useState(0);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // New note form
  const [noteTopic, setNoteTopic] = useState("");
  const [noteBody, setNoteBody] = useState("");
  const [isSavingNote, setIsSavingNote] = useState(false);

  useEffect(() => {
    let active = true;

    fetchStudentResourceLibrary().then((res) => {
      if (!active) return;
      if (res.source === "api") {
        setResources(res.resources);
        if (res.conversionChart.length > 0) {
          setConversionChart(res.conversionChart);
        }
        setStitchNotes(res.savedStitchNotes || []);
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
    }

    setNoteTopic("");
    setNoteBody("");
    setIsSavingNote(false);
    showToast("Saved stitch note to your notebook!");
  };


  const bookmarked = filteredVideos.filter((v) => v.isBookmarked);
  const otherVideos = filteredVideos.filter((v) => !v.isBookmarked);
  const lastNote = stitchNotes[0] ? new Date(stitchNotes[0].createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "long" }) : null;
  const VID = ["/design/hands.jpg", "/design/shell.jpg", "/design/doily.jpg"];
  const field = "w-full rounded border border-[#CDB8AC] bg-white px-4 text-base focus:border-[#B54E30] focus-visible:outline-none";
  const videoRow = (v: StudentResourceItem, i: number) => (
    <li key={v.id} className="m-lift flex flex-wrap items-center gap-5 bg-white border border-[#EADCD2] rounded-lg p-4">
      <button type="button" onClick={() => { setActiveVideoGuide(v); setActiveTimestampIdx(0); }} className="relative flex-none w-[180px] aspect-video rounded-md overflow-hidden" aria-label={`Play ${v.title}`}>
        <img src={v.youtubeId ? `https://img.youtube.com/vi/${v.youtubeId}/hqdefault.jpg` : VID[i % VID.length]} alt="" className="absolute inset-0 w-full h-full object-cover" />
        <span className="absolute inset-0 m-auto w-11 h-11 rounded-full bg-white/90 flex items-center justify-center"><Play className="w-4 h-4 text-[#B54E30] ml-0.5" aria-hidden="true" /></span>
      </button>
      <div className="flex-[1_1_240px] min-w-0 flex flex-col gap-2">
        <p className="m-0 m-serif text-[22px] leading-[1.25]">{v.title}</p>
        <p className="m-0 text-[15px] text-[#6E5B53]">{v.durationOrPages}</p>
        {v.timestamps.length > 0 && (
          <div className="flex flex-wrap gap-x-4 gap-y-1">
            {v.timestamps.slice(0, 3).map((t, idx) => (
              <button key={t.time} type="button" onClick={() => { setActiveVideoGuide(v); setActiveTimestampIdx(idx); }} className="text-[14px] font-semibold text-[#B54E30] underline underline-offset-4">{t.time} {t.label}</button>
            ))}
          </div>
        )}
      </div>
      <button type="button" onClick={() => void handleToggleBookmark(v)} aria-pressed={v.isBookmarked} aria-label={v.isBookmarked ? `Remove bookmark: ${v.title}` : `Bookmark: ${v.title}`}
        className={`w-11 h-11 rounded-full flex items-center justify-center border ${v.isBookmarked ? "bg-[#F8CDB5] border-[#F8CDB5]" : "bg-white border-[#EADCD2]"}`}>
        <Bookmark className={`w-5 h-5 text-[#B54E30] ${v.isBookmarked ? "fill-[#B54E30]" : ""}`} aria-hidden="true" />
      </button>
    </li>
  );

  return (
    <div className="flex flex-col gap-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="m-h2">Resources</h1>
          <p className="m-0 mt-1 text-base text-[#6E5B53]">Your bookmarks, free PDFs, notes and size charts.</p>
        </div>
        <label className="relative flex-[0_1_360px]">
          <span className="sr-only">Search resources</span>
          <Search className="w-5 h-5 text-[#6E5B53] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
          <input type="search" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder="Search videos and PDFs" className={`${field} min-h-[52px] pl-12`} />
        </label>
      </div>

      <section className="relative overflow-hidden rounded-[10px] bg-[#3A241D] p-[clamp(20px,2.6vw,32px)] grid gap-4" style={{ gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,200px),1fr))" }}>
        <img src="/design/doily-peach.svg" alt="" aria-hidden="true" className="m-spin absolute max-w-none pointer-events-none w-[600px] right-[-200px] top-[-280px] opacity-[.16]" />
        {[
          { label: "Bookmarked videos", Icon: Bookmark, n: resources.filter((r) => r.type === "stitch_video" && r.isBookmarked).length, sub: "Open any time" },
          { label: "Free PDFs", Icon: FileText, n: resources.filter((r) => r.type === "free_pdf").length, sub: "Open any time" },
          { label: "Notes", Icon: NotebookPen, n: stitchNotes.length, sub: lastNote ? `Last one ${lastNote}` : "None yet" },
        ].map(({ label, Icon, n, sub }) => (
          <div key={label} className="relative rounded-lg bg-white/10 p-5 flex flex-col gap-1 text-white">
            <span className="flex items-center justify-between text-[15px] font-semibold">{label}<Icon className="w-5 h-5 text-[#F8CDB5]" aria-hidden="true" /></span>
            <span className="m-serif text-[40px] leading-[1.2]">{n}</span>
            <span className="text-[14px] text-[#EADCD2]">{sub}</span>
          </div>
        ))}
      </section>

      <section className="flex flex-col gap-4">
        <h2 className="m-h3">Bookmarked stitch videos</h2>
        {bookmarked.length === 0 ? (
          <p className="m-0 text-base text-[#6E5B53]">No bookmarks yet. Tap the bookmark on any video below to keep it here.</p>
        ) : (
          <ul className="m-0 p-0 list-none flex flex-col gap-3">{bookmarked.map(videoRow)}</ul>
        )}
        {otherVideos.length > 0 && (
          <>
            <h3 className="m-0 mt-4 text-[17px] font-semibold">More stitch videos</h3>
            <ul className="m-0 p-0 list-none flex flex-col gap-3">{otherVideos.map(videoRow)}</ul>
          </>
        )}
      </section>

      <section className="flex flex-col gap-4">
        <h2 className="m-h3">Free PDFs</h2>
        {filteredPdfs.length === 0 ? (
          <p className="m-0 text-base text-[#6E5B53]">No free PDFs yet.</p>
        ) : (
          <ul className="m-0 p-0 list-none bg-[#FBF4EE] rounded-lg px-5">
            {filteredPdfs.map((pdf) => (
              <li key={pdf.id} className="flex items-center justify-between gap-4 py-4 border-b-2 border-dashed border-[#EADCD2] last:border-b-0">
                <div className="flex items-center gap-3 min-w-0">
                  <FileText className="w-6 h-6 text-[#B54E30] shrink-0" aria-hidden="true" />
                  <div className="min-w-0"><p className="m-0 text-[16px] font-semibold">{pdf.title}</p><p className="m-0 text-[14px] text-[#6E5B53]">{pdf.durationOrPages}</p></div>
                </div>
                {pdf.pdfUrl ? (
                  <a href={pdf.pdfUrl} target="_blank" rel="noopener noreferrer" className="m-btn m-btn-outline m-btn-sm bg-white"><Download className="w-4 h-4" aria-hidden="true" />Download</a>
                ) : (
                  <button type="button" onClick={() => handleDownloadPdf(pdf)} className="m-btn m-btn-outline m-btn-sm bg-white"><Download className="w-4 h-4" aria-hidden="true" />Download</button>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="flex flex-col gap-4">
        <h2 className="m-h3">My notes and questions</h2>
        <form onSubmit={handleSaveStitchNote} className="flex flex-col gap-3 max-w-[720px]">
          <label htmlFor="note-topic" className="text-[15px] font-semibold">Topic</label>
          <input id="note-topic" value={noteTopic} onChange={(e) => setNoteTopic(e.target.value)} placeholder="For example, edges leaning left" className={`${field} min-h-[48px]`} />
          <label htmlFor="note-body" className="text-[15px] font-semibold">New note</label>
          <textarea id="note-body" rows={4} value={noteBody} onChange={(e) => setNoteBody(e.target.value)} placeholder="Something to remember, or to ask next time" className={`${field} py-3`} />
          <div><button type="submit" disabled={isSavingNote} className="m-btn m-btn-clay disabled:opacity-60"><Plus className="w-4 h-4" aria-hidden="true" />{isSavingNote ? "Saving..." : "Save note"}</button></div>
        </form>
        {stitchNotes.length > 0 && (
          <ul className="m-0 p-0 list-none grid gap-3" style={{ gridTemplateColumns: "repeat(auto-fill,minmax(min(100%,320px),1fr))" }}>
            {stitchNotes.map((n) => (
              <li key={n.id} className="bg-[#FBF4EE] rounded-lg p-5 flex flex-col gap-2">
                <span className="text-[14px] text-[#6E5B53]">{new Date(n.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "long" })}</span>
                <p className="m-0 text-[16px] font-semibold">{n.topicTitle}</p>
                <p className="m-0 text-[15px] leading-[1.55]">{n.questionOrNote}</p>
                {n.instructorReply && <p className="m-0 mt-1 rounded bg-white px-3 py-2 text-[14px] text-[#6E5B53]"><span className="font-semibold text-[#261A17]">Mimsy: </span>{n.instructorReply}</p>}
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="flex flex-col gap-4">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 className="m-h3">Hook and yarn conversion</h2>
          <div className="flex flex-wrap gap-3">
            <input type="search" value={chartFilter} onChange={(e) => setChartFilter(e.target.value)} placeholder="Try 5 mm" aria-label="Filter the chart" className={`${field} min-h-[44px] w-[200px]`} />
            <button type="button" onClick={handleDownloadChartPdf} className="m-btn m-btn-outline"><Download className="w-4 h-4" aria-hidden="true" />Download</button>
          </div>
        </div>
        <div className="overflow-x-auto rounded-lg border border-[#EADCD2]">
          <table className="w-full min-w-[600px] border-collapse text-left text-[16px]">
            <thead><tr className="bg-[#FBF4EE]">{["Metric", "US hook", "Yarn weight (CYC)", "Good for"].map((h) => (<th key={h} scope="col" className="px-5 py-4 font-semibold">{h}</th>))}</tr></thead>
            <tbody>
              {filteredChartRows.map((r) => (
                <tr key={`${r.metricHook}-${r.usHook}`} className="border-t border-dashed border-[#EADCD2]">
                  <td className="px-5 py-4 font-semibold text-[#B54E30]">{r.metricHook}</td><td className="px-5 py-4">{r.usHook}</td><td className="px-5 py-4">{r.cycCategory}</td><td className="px-5 py-4 text-[#6E5B53]">{r.recommendedProjects}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {activeVideoGuide && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#261A17]/60 p-4 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-labelledby="stitch-lightbox-title"
        >
          <div ref={activeVideoGuideDialogRef} tabIndex={-1} className="m-reveal outline-none w-full max-w-3xl rounded-[10px] bg-white m-reveal shadow-[0_30px_80px_rgba(38,26,23,.35)] overflow-hidden my-auto">
            <div className="flex items-start justify-between gap-4 px-6 py-4 bg-[#FBF4EE] border-b border-[#E6D6CC]">
              <div>
                <p className="text-xs font-semibold text-[#9A4B30]">
                  {activeVideoGuide.category} • {activeVideoGuide.level} •{" "}
                  {activeVideoGuide.durationOrPages}
                </p>
                <h2
                  id="stitch-lightbox-title"
                  className="m-serif text-[22px] leading-[1.25] sm:text-2xl font-semibold text-[#261A17] mt-0.5"
                >
                  {activeVideoGuide.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setActiveVideoGuide(null)}
                aria-label="Close stitch video guide"
                className="p-2 rounded-full text-[#6E5B53] hover:bg-[#E6D6CC]/60 hover:text-[#261A17] transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-5 max-h-[82vh] overflow-y-auto">
              <MediaPlaceholder
                type="video"
                youtubeId={activeVideoGuide.youtubeId}
                playButtonVariant="terracotta"
                aspectClassName="aspect-video w-full rounded-[10px]"
                label={`${activeVideoGuide.title} — Close-Up Stitch Guide`}
              />

              <p className="text-sm text-[#6E5B53] leading-relaxed">
                {activeVideoGuide.summary}
              </p>

              {activeVideoGuide.timestamps.length > 0 && (
                <div className="space-y-2.5">
                  <h3 className="m-serif text-[18px] text-[#261A17] flex items-center gap-1.5">
                    <Clock className="w-4 h-4 text-[#B54E30]" />
                    Clickable Chapter Timestamps
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {activeVideoGuide.timestamps.map((ts, idx) => (
                      <button
                        key={ts.time}
                        type="button"
                        onClick={() => setActiveTimestampIdx(idx)}
                        className={`rounded-md px-3.5 py-2.5 border text-left flex items-center gap-3 transition-all ${
                          activeTimestampIdx === idx
                            ? "border-[#B54E30] bg-white shadow-xs"
                            : "border-[#E6D6CC] bg-white/60 hover:border-[#B54E30]/45"
                        }`}
                      >
                        <span className="font-mono text-xs font-semibold text-[#B54E30] bg-[#FBF4EE] px-2 py-0.5 rounded-md">
                          {ts.time}
                        </span>
                        <span className="text-xs sm:text-sm font-medium text-[#261A17]">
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
          className="fixed bottom-5 right-5 z-50 bg-white border border-[#E5EDE1] rounded-[10px] px-4 py-3 shadow-xl flex items-center gap-3 max-w-sm"
        >
          <CheckCircle2
            className="w-5 h-5 text-[#4E6248] shrink-0"
            aria-hidden="true"
          />
          <p className="text-xs sm:text-sm font-semibold text-[#261A17]">
            {toastMessage}
          </p>
          <button
            type="button"
            onClick={() => setToastMessage(null)}
            aria-label="Close notification"
            className="p-1 text-[#6E5B53] hover:text-[#261A17]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
}
