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
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#231915]/60 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="tutorial-modal-title"
      onClick={onClose}
    >
      <div
        ref={dialogRef}
        tabIndex={-1}
        className="w-full max-w-3xl bg-[#FAF6F2] border border-[#E5CFC2] rounded-2xl p-5 sm:p-7 shadow-xl relative max-h-[92vh] overflow-y-auto animate-modal-pop outline-none"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close tutorial video player"
          className="absolute top-4 right-4 min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-lg text-[#5E504A] hover:text-[#231915] hover:bg-[#EFE4DD] transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="pr-10">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                tutorial.skillLevel === "Beginner"
                  ? "bg-[#DCE3D6] text-[#4D5E46]"
                  : "bg-[#F7E3DC] text-[#9E472A]"
              }`}
            >
              {tutorial.skillLevel}
            </span>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-[#EFE4DD] text-[#5E504A]">
              Free Tutorial • {tutorial.duration}
            </span>
          </div>

          <h2
            id="tutorial-modal-title"
            className="mt-2.5 font-serif font-bold text-2xl text-[#231915]"
          >
            {tutorial.title}
          </h2>
          <p className="mt-1 text-sm text-[#5E504A]">{tutorial.description}</p>
        </div>

        {/* 16:9 Unlisted YouTube Video Player Wrapper */}
        <div className="mt-5 bg-white border border-[#EFE4DD] rounded-2xl p-2 shadow-sm">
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
            className="rounded-xl"
          />
        </div>

        {/* Clickable Stitch Chapter Timestamps */}
        <div className="mt-5">
          <p className="text-xs font-bold uppercase tracking-wider text-[#5E504A] mb-2.5 flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-[#9E4427]" aria-hidden="true" />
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
                  className={`min-h-[44px] inline-flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-bold border transition-colors ${
                    isSelected
                      ? "bg-[#9E4427] border-[#9E4427] text-white shadow-sm"
                      : "bg-white border-[#E5D8D0] text-[#231915] hover:border-[#9E4427] hover:text-[#9E4427]"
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
        <div className="mt-6 pt-4 border-t border-[#EFE4DD] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => onToggleBookmark(tutorial.id)}
            aria-pressed={isBookmarked}
            className={`min-h-[44px] inline-flex items-center justify-center gap-2 rounded-lg border px-4 py-2.5 text-sm font-bold transition-colors ${
              isBookmarked
                ? "border-[#9E4427] bg-[#F7E3DC] text-[#9E4427]"
                : "border-[#D9C5B9] bg-white text-[#231915] hover:border-[#9E4427] hover:text-[#9E4427]"
            }`}
          >
            <Bookmark
              className={`w-4 h-4 ${isBookmarked ? "fill-[#9E4427]" : ""}`}
              aria-hidden="true"
            />
            {isBookmarked ? "Tutorial Bookmarked" : "Bookmark Tutorial"}
          </button>

          <Link
            href="/courses#live-coaching"
            onClick={onClose}
            className="min-h-[44px] inline-flex items-center justify-center gap-1.5 text-sm font-bold text-[#9E4427] hover:text-[#85381F] hover:underline underline-offset-4 transition-colors"
          >
            Need 1-on-1 Help With This Stitch? → Book a Live Session
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </div>
  );
}
