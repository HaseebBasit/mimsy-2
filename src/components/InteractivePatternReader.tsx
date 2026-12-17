"use client";
/* eslint-disable @next/next/no-img-element */

import React, { useState } from "react";
import { ArrowLeft, CheckCircle2, Circle, Download, ZoomIn, ZoomOut } from "lucide-react";
import { MediaPlaceholder } from "@/components/MediaPlaceholder";
import type { PatternStep, StudentPatternItem } from "@/data/studentPatterns";
import { resolveApiAssetUrl, trackPatternDownloadApi } from "@/lib/api";
import {
  extractYoutubeIdFromUrl,
  generateStarterPatternRows,
  isDirectVideoFileUrl,
  resolvePatternCoverUrl,
} from "@/lib/patternMedia";

interface InteractivePatternReaderProps {
  pattern: StudentPatternItem;
  togglingRow: number | null;
  onToggleRow: (rowNumber: number) => void;
  onClose: () => void;
}

const STITCH_ABBREVIATIONS = [
  { code: "sc", meaning: "Single Crochet" },
  { code: "inc", meaning: "Increase (2 sc in same stitch)" },
  { code: "inv-dec", meaning: "Invisible Decrease (front loops)" },
  { code: "sl st", meaning: "Slip Stitch (neat join / trim)" },
  { code: "BLO", meaning: "Work into Back Loop Only" },
  { code: "ch", meaning: "Chain Stitch" },
];

export default function InteractivePatternReader({
  pattern,
  togglingRow,
  onToggleRow,
  onClose,
}: InteractivePatternReaderProps) {
  const [downloadFeedback, setDownloadFeedback] = useState("");
  const [zoom, setZoom] = useState(1);
  const [focusRow, setFocusRow] = useState<number>(() => {
    const done = new Set(pattern.progress.completedRows || []);
    const steps = pattern.unlockedTier === "advanced" ? pattern.advancedRows || pattern.advancedTier.steps || [] : pattern.beginnerRows || pattern.beginnerTier.steps || [];
    return steps.find((st) => !done.has(st.rowNumber))?.rowNumber ?? 1;
  });

  const activeTier =
    pattern.unlockedTier === "advanced"
      ? pattern.advancedTier
      : pattern.beginnerTier;

  const isAdvancedTier = pattern.unlockedTier === "advanced";
  const tierLabel =
    pattern.unlockedTier === "free"
      ? "Free Starter Pattern"
      : isAdvancedTier
        ? "Advanced Tier"
        : "Beginner-Friendly Tier";

  const candidateRows: PatternStep[] = isAdvancedTier
    ? pattern.advancedRows && pattern.advancedRows.length > 0
      ? pattern.advancedRows
      : activeTier.steps || []
    : pattern.beginnerRows && pattern.beginnerRows.length > 0
      ? pattern.beginnerRows
      : activeTier.steps || [];

  const displaySteps: PatternStep[] =
    candidateRows.length > 0
      ? candidateRows
      : generateStarterPatternRows(
          activeTier.totalRows || pattern.progress.totalRows || 16,
          pattern.title,
          isAdvancedTier ? "advanced" : "beginner"
        );

  const effectiveTotalRows = Math.max(
    displaySteps.length,
    activeTier.totalRows || pattern.progress.totalRows || 16
  );

  const activeVideoUrl = String(
    (isAdvancedTier
      ? pattern.advancedVideoUrl || activeTier.youtubeUrl
      : pattern.beginnerVideoUrl || pattern.videoUrl || activeTier.youtubeUrl) ||
      (activeTier.youtubeId
        ? `https://www.youtube.com/watch?v=${activeTier.youtubeId}`
        : "")
  ).trim();
  const activeYoutubeId =
    activeTier.youtubeId || extractYoutubeIdFromUrl(activeVideoUrl);
  const isMp4Video = !activeYoutubeId && isDirectVideoFileUrl(activeVideoUrl);
  const coverFallbackUrl = resolvePatternCoverUrl(
    pattern.coverImage || pattern.thumbnailUrl
  );
  const activePdfUrl = String(
    (isAdvancedTier ? pattern.advancedPdfUrl : pattern.beginnerPdfUrl) ||
      activeTier.pdfUrl ||
      ""
  ).trim();

  const completedSet = new Set(pattern.progress.completedRows || []);
  const allRowsDone = completedSet.size >= effectiveTotalRows;

  const handleDownloadPrintableGuide = () => {
    trackPatternDownloadApi(pattern.slug);
    const rawPdfUrl = activePdfUrl;
    if (
      rawPdfUrl &&
      (rawPdfUrl.startsWith("https://") ||
        rawPdfUrl.startsWith("http://") ||
        rawPdfUrl.startsWith("/uploads/") ||
        rawPdfUrl.startsWith("/api/uploads/") ||
        rawPdfUrl.startsWith("/pdfs/"))
    ) {
      const resolvedUrl = resolveApiAssetUrl(rawPdfUrl);

      window.open(resolvedUrl, "_blank", "noopener,noreferrer");
      setDownloadFeedback("Opening printable pattern PDF in a new tab!");
      setTimeout(() => setDownloadFeedback(""), 2600);
      return;
    }

    const lines = [
      `MIMSY CROCHET — PRINTABLE PATTERN GUIDE`,
      `Pattern: ${pattern.title}`,
      `Tier: ${tierLabel}`,
      `Hook Size: ${pattern.hookSize} | Yarn: ${pattern.yarnWeight} | Time: ${pattern.estimatedTime}`,
      ``,
      `STITCH ABBREVIATIONS`,
      ...STITCH_ABBREVIATIONS.map((item) => `• ${item.code}: ${item.meaning}`),
      ``,
      `ROW-BY-ROW INSTRUCTIONS (${effectiveTotalRows} ROWS)`,
      ...displaySteps.map((step) => {
        const mark = completedSet.has(step.rowNumber) ? "[x]" : "[ ]";
        const header = step.title || `Row ${step.rowNumber}`;
        const count = step.stitchCount ? ` (${step.stitchCount})` : "";
        return `${mark} ${header}${count}: ${step.instruction}`;
      }),
    ].join("\n");

    const blob = new Blob([lines], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${pattern.slug}-${pattern.unlockedTier}-guide.txt`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);

    setDownloadFeedback("Printable stitch guide downloaded!");
    setTimeout(() => setDownloadFeedback(""), 2600);
  };

  const focusStep = displaySteps.find((st) => st.rowNumber === focusRow) ?? displaySteps[0];
  const focusIdx = displaySteps.findIndex((st) => st.rowNumber === focusStep?.rowNumber);
  const upStep = displaySteps[focusIdx + 1];
  const focusDone = focusStep ? completedSet.has(focusStep.rowNumber) : false;
  const noteKey = `mimsy-note:${pattern.slug}:${focusStep?.rowNumber ?? 0}`;
  const handleRowDone = () => {
    if (!focusStep) return;
    if (!focusDone) onToggleRow(focusStep.rowNumber);
    if (upStep) setFocusRow(upStep.rowNumber);
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="m-h2">{pattern.title}</h1>
          <p className="m-0 mt-1 text-base text-[#6E5B53]">{tierLabel}, {effectiveTotalRows} rows. Your place is saved as you go.</p>
        </div>
        <button type="button" onClick={onClose} className="m-btn m-btn-outline"><ArrowLeft className="w-4 h-4" aria-hidden="true" />Back to my patterns</button>
      </div>

      <div className="flex flex-wrap gap-6 items-start">
        <div className="flex-[1.3_1_460px] min-w-0 flex flex-col gap-4">
          <div className="relative bg-[#FBF4EE] rounded-[10px] overflow-hidden">
            <div className="overflow-auto max-h-[560px] p-6 flex items-center justify-center">
              <img src="/design/chart-dark.svg" alt="Stitch chart" className="block max-w-none transition-[width] duration-300" style={{ width: `${zoom * 100}%` }} />
            </div>
            <div className="absolute right-3 top-3 flex gap-2">
              <button type="button" aria-label="Zoom out" onClick={() => setZoom((z) => Math.max(0.6, z - 0.2))} className="w-11 h-11 rounded bg-white border border-[#EADCD2] flex items-center justify-center"><ZoomOut className="w-5 h-5" aria-hidden="true" /></button>
              <button type="button" aria-label="Zoom in" onClick={() => setZoom((z) => Math.min(2, z + 0.2))} className="w-11 h-11 rounded bg-white border border-[#EADCD2] flex items-center justify-center"><ZoomIn className="w-5 h-5" aria-hidden="true" /></button>
            </div>
          </div>
          {(activeYoutubeId || isMp4Video) && (
            <MediaPlaceholder type="video" src={coverFallbackUrl} youtubeId={activeYoutubeId} videoUrl={activeVideoUrl} playButtonVariant="terracotta" aspectClassName="aspect-video w-full" label={`${pattern.title} companion video`} className="rounded-[10px] overflow-hidden" />
          )}
        </div>

        <div className="flex-[1_1_360px] min-w-0 flex flex-col gap-4">
          <div className="flex items-center gap-3">
            <div className="flex-1 h-2 rounded bg-[#EADCD2]" role="progressbar" aria-valuenow={completedSet.size} aria-valuemin={0} aria-valuemax={effectiveTotalRows} aria-label="Rows done">
              <div className="h-2 rounded bg-[#B54E30] transition-all duration-500" style={{ width: `${Math.round((completedSet.size / Math.max(1, effectiveTotalRows)) * 100)}%` }} />
            </div>
            <span className="text-[15px] font-semibold whitespace-nowrap">{allRowsDone ? "All rows done" : `Row ${focusStep?.rowNumber ?? 1} of ${effectiveTotalRows}`}</span>
          </div>

          {focusStep && (
            <section key={focusStep.rowNumber} className="m-reveal rounded-[10px] bg-[#F8CDB5] p-7 flex flex-col gap-4 outline-2 outline-dashed outline-[#B54E30] -outline-offset-[10px]">
              <div className="flex items-center justify-between gap-3">
                <h2 className="m-0 m-serif text-[36px] leading-[1.15]">{focusStep.title || `Row ${focusStep.rowNumber}`}</h2>
                {focusDone && <span className="m-tag bg-[#E5EDE1] text-[#4E6248]"><CheckCircle2 className="w-4 h-4" aria-hidden="true" />Done</span>}
              </div>
              <p className="m-0 text-[18px] leading-[1.6]">{focusStep.instruction}</p>
              {focusStep.stitchCount && <p className="m-0 text-[15px] font-semibold">Stitch count: {focusStep.stitchCount}</p>}
              <div className="flex flex-wrap gap-3">
                <button type="button" disabled={focusIdx <= 0} onClick={() => setFocusRow(displaySteps[focusIdx - 1].rowNumber)} className="m-btn bg-white border-white disabled:opacity-50">Previous</button>
                <button type="button" disabled={togglingRow === focusStep.rowNumber} onClick={handleRowDone} className="m-btn m-btn-clay flex-1">{focusDone ? (upStep ? "Next row" : "Finished") : "Row done"}</button>
              </div>
            </section>
          )}

          <div className="rounded-lg bg-[#FBF4EE] px-5 py-4">
            <p className="m-0 text-[15px] font-semibold">Next: {upStep ? upStep.title || `Row ${upStep.rowNumber}` : "nothing left"}</p>
            <p className="m-0 mt-1 text-[15px] text-[#6E5B53]">{upStep ? upStep.instruction : "That was the last row of this pattern."}</p>
          </div>

          <div>
            <label htmlFor="row-note" className="block text-[15px] font-semibold mb-2">Note for this row</label>
            <textarea id="row-note" key={noteKey} rows={3} defaultValue={typeof window !== "undefined" ? window.localStorage.getItem(noteKey) || "" : ""}
              onChange={(e) => window.localStorage.setItem(noteKey, e.target.value)} placeholder="For example, I used a 4.5 mm hook here"
              className="w-full rounded border border-[#CDB8AC] bg-white px-4 py-3 text-base focus:border-[#B54E30] focus-visible:outline-none" />
            <p className="m-0 mt-1 text-[13px] text-[#6E5B53]">Saved on this device.</p>
          </div>

          <button type="button" onClick={handleDownloadPrintableGuide} className="m-btn m-btn-outline self-start"><Download className="w-4 h-4" aria-hidden="true" />Download PDF</button>
          {downloadFeedback && <p className="m-0 text-[15px] font-semibold text-[#4E6248]" role="status">{downloadFeedback}</p>}
        </div>
      </div>

      <section className="flex flex-col gap-2">
        <h2 className="m-h3 mb-2">All rows</h2>
        <ol className="m-0 p-0 list-none grid gap-2" style={{ gridTemplateColumns: "repeat(auto-fill,minmax(min(100%,320px),1fr))" }}>
          {displaySteps.map((st) => {
            const done = completedSet.has(st.rowNumber);
            const on = st.rowNumber === focusStep?.rowNumber;
            return (
              <li key={st.rowNumber}>
                <button type="button" onClick={() => setFocusRow(st.rowNumber)} aria-current={on ? "step" : undefined}
                  className={`w-full min-h-[56px] text-left rounded-md px-4 py-3 flex items-start gap-3 border transition-colors ${on ? "bg-[#F8CDB5] border-[#B54E30]" : done ? "bg-[#E5EDE1]/60 border-transparent" : "bg-[#FBF4EE] border-transparent hover:border-[#CDB8AC]"}`}>
                  {done ? <CheckCircle2 className="w-5 h-5 mt-0.5 text-[#4E6248] shrink-0" aria-hidden="true" /> : <Circle className="w-5 h-5 mt-0.5 text-[#6E5B53] shrink-0" aria-hidden="true" />}
                  <span className="min-w-0"><span className="block text-[14px] font-semibold">{st.title || `Row ${st.rowNumber}`}</span><span className="block text-[14px] text-[#6E5B53] line-clamp-2">{st.instruction}</span></span>
                </button>
              </li>
            );
          })}
        </ol>
      </section>
    </div>
  );
}
