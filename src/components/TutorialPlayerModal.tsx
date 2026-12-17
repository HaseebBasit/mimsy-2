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
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#240A12]/60 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="tutorial-modal-title"
      onClick={onClose}
    >
      <div
        ref={dialogRef}
        tabIndex={-1}
        className="m-reveal w-full max-w-3xl bg-white rounded-[30px] p-5 sm:p-7 shadow-[0_30px_80px_rgba(36,10,18,.35)] relative max-h-[92vh] overflow-y-auto outline-none border-t-[6px] border-[#B5132F]"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close tutorial video player"
          className="absolute top-4 right-4 w-11 h-11 inline-flex items-center justify-center rounded-full bg-[#FDEDE2] text-[#240A12] hover:bg-[#F8CDB5] transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="pr-10">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                tutorial.skillLevel === "Beginner"
                  ? "bg-[#D5EEDC] text-[#1D5B3F]"
                  : "bg-[#F8CDB5] text-[#B5132F]"
              }`}
            >
              {tutorial.skillLevel}
            </span>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-[#F2DACD] text-[#6B474F]">
              Free Tutorial • {tutorial.duration}
            </span>
          </div>

          <h2
            id="tutorial-modal-title"
            className="mt-2.5 m-h3"
          >
            {tutorial.title}
          </h2>
          <p className="mt-1 text-[16px] text-[#6B474F]">{tutorial.description}</p>
        </div>

        {/* 16:9 Unlisted YouTube Video Player Wrapper */}
        <div className="mt-5 bg-[#240A12] rounded-[30px] p-2">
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
            className="rounded-[20px]"
          />
        </div>

        {/* Clickable Stitch Chapter Timestamps */}
        <div className="mt-5">
          <p className="text-[14px] font-semibold text-[#6B474F] mb-2.5 flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-[#B5132F]" aria-hidden="true" />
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
                  className={`min-h-[44px] inline-flex items-center gap-2 px-3 py-2 rounded-[26px] text-xs font-semibold border transition-colors ${
                    isSelected
                      ? "bg-[#B5132F] border-[#B5132F] text-white shadow-sm"
                      : "bg-white border-[#F2DACD] text-[#240A12] hover:border-[#B5132F] hover:text-[#B5132F]"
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
        <div className="mt-6 pt-4 border-t border-[#F2DACD] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => onToggleBookmark(tutorial.id)}
            aria-pressed={isBookmarked}
            className={`min-h-[44px] inline-flex items-center justify-center gap-2 rounded-[26px] border px-4 py-2.5 text-sm font-semibold transition-colors ${
              isBookmarked
                ? "border-[#B5132F] bg-[#F8CDB5] text-[#B5132F]"
                : "border-[#D9B5A5] bg-white text-[#240A12] hover:border-[#B5132F] hover:text-[#B5132F]"
            }`}
          >
            <Bookmark
              className={`w-4 h-4 ${isBookmarked ? "fill-[#B5132F]" : ""}`}
              aria-hidden="true"
            />
            {isBookmarked ? "Tutorial Bookmarked" : "Bookmark Tutorial"}
          </button>

          <Link
            href="/courses#live-coaching"
            onClick={onClose}
            className="min-h-[44px] inline-flex items-center justify-center gap-1.5 text-sm font-semibold text-[#B5132F] hover:text-[#7C0C1F] hover:underline underline-offset-4 transition-colors"
          >
            Need 1-on-1 Help With This Stitch? → Book a Live Session
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </div>
  );
}
