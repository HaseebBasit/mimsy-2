"use client";

import React, { useState } from "react";
import {
  ArrowLeft,
  Award,
  BookOpen,
  CheckCircle2,
  Circle,
  Clock,
  Download,
  PlayCircle,
} from "lucide-react";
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
  const nextRowToStitch =
    displaySteps.find((step) => !completedSet.has(step.rowNumber))
      ?.rowNumber ?? effectiveTotalRows;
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

  return (
    <div className="space-y-6">
      {/* Top Reader Bar */}
      <div className="rounded-3xl bg-white border border-[#EFE4DD] p-5 sm:p-6 shadow-xs">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-2">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[44px] inline-flex items-center gap-1.5 text-sm font-medium text-[#9E4427] hover:text-[#85381F] transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Patterns Library
            </button>

            <div className="flex flex-wrap items-center gap-2.5">
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#231915]">
                {pattern.title}
              </h2>
              <span className="inline-flex items-center gap-1 rounded-full bg-[#DCE3D6] px-3 py-1 text-xs font-semibold text-[#4D5E46]">
                <Award className="w-3.5 h-3.5" />
                {tierLabel}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-3 text-xs sm:text-sm text-[#5E504A]">
              <span>{pattern.hookSize}</span>
              <span>•</span>
              <span>{pattern.yarnWeight}</span>
              <span>•</span>
              <span className="inline-flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-[#9E4427]" />
                {pattern.estimatedTime}
              </span>
            </div>
          </div>

          <div className="flex flex-col sm:items-end gap-2 min-w-[230px]">
            <div className="flex items-center justify-between w-full sm:justify-end gap-3 text-sm font-medium text-[#231915]">
              <span>
                Row {pattern.progress.currentRow} of{" "}
                {pattern.progress.totalRows || effectiveTotalRows}
              </span>
              <span className="text-[#9E4427] font-bold">
                {pattern.progress.percentComplete}% Done
              </span>
            </div>
            <div className="h-2.5 w-full sm:w-64 rounded-full bg-[#F4E7E0] overflow-hidden">
              <div
                className="h-full rounded-full bg-[#9E4427] transition-all duration-300"
                style={{ width: `${pattern.progress.percentComplete}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* 2-Column Split Interactive Stitch Reader */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Row-by-Row Interactive Checklist */}
        <div className="lg:col-span-7 space-y-4">
          {/* Resume Current Row Card */}
          <div className="rounded-2xl bg-[#F4E7E0] border border-[#E6D6CC] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#9E4427]">
                {allRowsDone ? "Pattern Finished" : "Resume Current Row"}
              </p>
              <h3 className="font-serif text-lg font-bold text-[#231915] mt-0.5">
                {allRowsDone
                  ? `All ${effectiveTotalRows} rows completed!`
                  : pattern.progress.currentRow > 0
                    ? `Last finished Row ${pattern.progress.currentRow} — Next up: Row ${nextRowToStitch}`
                    : `Ready to start Row 1 of ${effectiveTotalRows}`}
              </h3>
              <p className="text-xs text-[#5E504A] mt-1">
                Click any row below to mark your stitches complete and save your spot.
              </p>
            </div>

            <button
              type="button"
              onClick={handleDownloadPrintableGuide}
              className="min-h-[44px] inline-flex items-center justify-center gap-2 rounded-full bg-[#9E4427] px-4 py-2.5 text-xs sm:text-sm font-semibold text-white hover:bg-[#85381F] transition-colors shrink-0"
            >
              <Download className="w-4 h-4" />
              Download Full Printable PDF
            </button>
          </div>

          {downloadFeedback && (
            <div className="rounded-xl bg-[#DCE3D6] px-4 py-2.5 text-xs font-medium text-[#4D5E46]">
              {downloadFeedback}
            </div>
          )}

          {/* Row Checklist */}
          <div className="rounded-3xl bg-white border border-[#EFE4DD] p-4 sm:p-5 space-y-2.5">
            <div className="flex items-center justify-between pb-2 border-b border-[#F4E7E0]">
              <h3 className="font-serif text-lg font-bold text-[#231915] flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-[#9E4427]" />
                Interactive Stitch Counter ({completedSet.size}/{effectiveTotalRows} rows)
              </h3>
            </div>

            <div className="space-y-2 max-h-[540px] overflow-y-auto pr-1">
              {displaySteps.map((step) => {
                const isCompleted = completedSet.has(step.rowNumber);
                const isCurrentFocus =
                  !allRowsDone && step.rowNumber === nextRowToStitch;
                const isBusy = togglingRow === step.rowNumber;

                return (
                  <button
                    key={step.rowNumber}
                    type="button"
                    disabled={isBusy}
                    onClick={() => onToggleRow(step.rowNumber)}
                    className={`w-full text-left rounded-2xl p-3.5 border transition-all flex items-start gap-3 ${
                      isCompleted
                        ? "bg-[#DCE3D6]/45 border-[#BFD0B4]"
                        : isCurrentFocus
                          ? "bg-[#FFF9F6] border-[#9E4427] shadow-xs"
                          : "bg-[#FAF6F2] border-[#EFE4DD] hover:border-[#DFC7BA]"
                    }`}
                  >
                    <span className="mt-0.5 shrink-0">
                      {isCompleted ? (
                        <CheckCircle2 className="w-5 h-5 text-[#4D5E46]" />
                      ) : (
                        <Circle
                          className={`w-5 h-5 ${
                            isCurrentFocus ? "text-[#9E4427]" : "text-[#8A7B74]"
                          }`}
                        />
                      )}
                    </span>

                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`text-xs font-bold uppercase tracking-wide ${
                            isCompleted
                              ? "text-[#4D5E46]"
                              : isCurrentFocus
                                ? "text-[#9E4427]"
                                : "text-[#5E504A]"
                          }`}
                        >
                          {step.title || `Row ${step.rowNumber}`}
                        </span>
                        {step.stitchCount && (
                          <span className="rounded-full bg-[#EFE4DD] px-2 py-0.5 text-xs font-semibold text-[#5E504A]">
                            {step.stitchCount}
                          </span>
                        )}
                        {isCurrentFocus && (
                          <span className="rounded-full bg-[#9E4427] px-2.5 py-0.5 text-xs font-semibold text-white">
                            Current Stitch Step
                          </span>
                        )}
                        {isCompleted && (
                          <span className="rounded-full bg-[#DCE3D6] px-2.5 py-0.5 text-xs font-medium text-[#4D5E46]">
                            Completed
                          </span>
                        )}
                      </div>
                      <p
                        className={`text-sm mt-1 leading-relaxed ${
                          isCompleted
                            ? "text-[#4D5E46] line-through decoration-[#4D5E46]/45"
                            : "text-[#231915]"
                        }`}
                      >
                        {step.instruction}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Column: Companion Unlisted Video & Stitch Abbreviations */}
        <div className="lg:col-span-5 space-y-4">
          <div className="rounded-3xl bg-white border border-[#EFE4DD] p-4 sm:p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-serif text-lg font-bold text-[#231915] flex items-center gap-2">
                <PlayCircle className="w-4 h-4 text-[#9E4427]" />
                Companion Video Walkthrough
              </h3>
              <span className="text-xs font-medium text-[#5E504A]">
                {tierLabel}
              </span>
            </div>

            <MediaPlaceholder
              type="video"
              src={coverFallbackUrl}
              youtubeId={activeYoutubeId}
              videoUrl={activeVideoUrl}
              playButtonVariant="terracotta"
              aspectClassName="aspect-video w-full"
              label={
                activeYoutubeId || isMp4Video
                  ? `${pattern.title} — Close-Up Stitch Guide`
                  : `${pattern.title} — Written PDF Pattern Preview`
              }
            />

            <p className="text-xs text-[#5E504A] leading-relaxed">
              Follow the slow close-up hand movements alongside your row checklist.
              Pause anytime to check your stitch count at corner markers.
            </p>
          </div>

          <div className="rounded-3xl bg-[#F4E7E0] border border-[#E6D6CC] p-4 sm:p-5 space-y-3">
            <h3 className="font-serif text-lg font-bold text-[#231915]">
              Stitch Abbreviations Legend
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2">
              {STITCH_ABBREVIATIONS.map((abbr) => (
                <div
                  key={abbr.code}
                  className="flex items-center justify-between gap-3 rounded-xl bg-white/80 px-3.5 py-2 border border-[#E6D6CC]"
                >
                  <span className="font-mono text-xs font-bold text-[#9E4427] bg-[#FAF6F2] px-2 py-0.5 rounded-md border border-[#EFE4DD]">
                    {abbr.code}
                  </span>
                  <span className="text-xs text-[#231915] text-right">
                    {abbr.meaning}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
