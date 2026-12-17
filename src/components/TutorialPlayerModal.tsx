"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Bookmark, Clock, X } from "lucide-react";
import { MediaPlaceholder } from "@/components/MediaPlaceholder";
import { TutorialItem } from "@/data/tutorials";
import { useDialogA11y } from "@/lib/useDialogA11y";

interface TutorialPlayerModalProps {
  tutorial: TutorialItem | null;
  isBookmarked: boolean;
  onToggleBookmark: (id: string) => void;
  onClose: () => void;
}

/**
 * In-page video lightbox modal for step-by-step stitch tutorials,
 * featuring clickable chapter timestamps, bookmarking, and live-coaching link.
 */
export function TutorialPlayerModal({
  tutorial,
  isBookmarked,
  onToggleBookmark,
  onClose,
}: TutorialPlayerModalProps) {
  const [activeChapterIndex, setActiveChapterIndex] = useState(0);
  const dialogRef = useDialogA11y<HTMLDivElement>(Boolean(tutorial), onClose);

  if (!tutorial) return null;

  const activeChapter =
    tutorial.chapters[activeChapterIndex] ?? tutorial.chapters[0];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#261A17]/60 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="tutorial-modal-title"
      onClick={onClose}
    >
      <div
        ref={dialogRef}
        tabIndex={-1}
        className="m-reveal w-full max-w-3xl bg-white rounded-[10px] p-5 sm:p-7 shadow-[0_30px_80px_rgba(38,26,23,.35)] relative max-h-[92vh] overflow-y-auto outline-none border-t-[6px] border-[#B54E30]"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close tutorial video player"
          className="absolute top-4 right-4 w-11 h-11 inline-flex items-center justify-center rounded-full bg-[#FBF4EE] text-[#261A17] hover:bg-[#F8CDB5] transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="pr-10">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                tutorial.skillLevel === "Beginner"
                  ? "bg-[#E5EDE1] text-[#4E6248]"
                  : "bg-[#F8CDB5] text-[#B54E30]"
              }`}
            >
              {tutorial.skillLevel}
            </span>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-[#EADCD2] text-[#6E5B53]">
              Free Tutorial • {tutorial.duration}
            </span>
          </div>

          <h2
            id="tutorial-modal-title"
            className="mt-2.5 m-h3"
          >
            {tutorial.title}
          </h2>
          <p className="mt-1 text-[16px] text-[#6E5B53]">{tutorial.description}</p>
        </div>

        {/* 16:9 Unlisted YouTube Video Player Wrapper */}
        <div className="mt-5 bg-[#3A241D] rounded-[10px] p-2">
          <MediaPlaceholder
            type="video"
            aspectClassName="aspect-video"
            showPlayButton
            playButtonVariant="terracotta"
            src={tutorial.src}
            youtubeId={tutorial.youtubeId}
            durationBadge={tutorial.duration}
            label={`Unlisted YouTube Video Player Wrapper${
              activeChapter ? ` • Chapter ${activeChapter.time} (${activeChapter.label})` : ""
            }`}
            className="rounded-md"
          />
        </div>

        {/* Clickable Stitch Chapter Timestamps */}
        <div className="mt-5">
          <p className="text-[13px] font-semibold text-[#6E5B53] mb-2.5 flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-[#B54E30]" aria-hidden="true" />
            Stitch Chapter Timestamps
          </p>
          <div className="flex flex-wrap gap-2">
            {tutorial.chapters.map((chapter, index) => {
              const isSelected = index === activeChapterIndex;
              return (
                <button
                  key={chapter.time}
                  type="button"
                  onClick={() => setActiveChapterIndex(index)}
                  aria-pressed={isSelected}
                  className={`min-h-[44px] inline-flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold border transition-colors ${
                    isSelected
                      ? "bg-[#B54E30] border-[#B54E30] text-white shadow-sm"
                      : "bg-white border-[#EADCD2] text-[#261A17] hover:border-[#B54E30] hover:text-[#B54E30]"
                  }`}
                >
                  <span className="opacity-85">{chapter.time}</span>
                  <span>{chapter.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Action Footer: Bookmark + 1-on-1 Help Link */}
        <div className="mt-6 pt-4 border-t border-[#EADCD2] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => onToggleBookmark(tutorial.id)}
            aria-pressed={isBookmarked}
            className={`min-h-[44px] inline-flex items-center justify-center gap-2 rounded-lg border px-4 py-2.5 text-sm font-semibold transition-colors ${
              isBookmarked
                ? "border-[#B54E30] bg-[#F8CDB5] text-[#B54E30]"
                : "border-[#CDB8AC] bg-white text-[#261A17] hover:border-[#B54E30] hover:text-[#B54E30]"
            }`}
          >
            <Bookmark
              className={`w-4 h-4 ${isBookmarked ? "fill-[#B54E30]" : ""}`}
              aria-hidden="true"
            />
            {isBookmarked ? "Tutorial Bookmarked" : "Bookmark Tutorial"}
          </button>

          <Link
            href="/courses#live-coaching"
            onClick={onClose}
            className="min-h-[44px] inline-flex items-center justify-center gap-1.5 text-sm font-semibold text-[#B54E30] hover:text-[#7E3118] hover:underline underline-offset-4 transition-colors"
          >
            Need 1-on-1 Help With This Stitch? → Book a Live Session
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </div>
  );
}
