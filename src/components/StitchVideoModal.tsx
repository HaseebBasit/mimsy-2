"use client";

import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { MediaPlaceholder } from "@/components/MediaPlaceholder";
import { StitchVideoLesson } from "@/data/freeResources";
import { useDialogA11y } from "@/lib/useDialogA11y";

interface StitchVideoModalProps {
  lessons: StitchVideoLesson[];
  activeIndex: number | null;
  onClose: () => void;
  onSelectIndex: (nextIndex: number) => void;
}

/**
 * In-page video lightbox modal for Mimsy's free stitch lessons with
 * abbreviation notes and previous/next lesson navigation.
 */
export function StitchVideoModal({
  lessons,
  activeIndex,
  onClose,
  onSelectIndex,
}: StitchVideoModalProps) {
  const dialogRef = useDialogA11y<HTMLDivElement>(
    activeIndex !== null && Boolean(lessons[activeIndex]),
    onClose
  );
  if (activeIndex === null) return null;

  const lesson = lessons[activeIndex];
  if (!lesson) return null;

  const hasPrev = activeIndex > 0;
  const hasNext = activeIndex < lessons.length - 1;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#231915]/60 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="stitch-modal-title"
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
          aria-label="Close stitch video player"
          className="absolute top-4 right-4 min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-lg text-[#5E504A] hover:text-[#231915] hover:bg-[#EFE4DD] transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Lesson Header */}
        <div className="pr-10">
          <span
            className={`inline-block px-2.5 py-1 rounded-full text-xs font-bold ${
              lesson.levelTone === "beginner"
                ? "bg-[#DCE3D6] text-[#4D5E46]"
                : "bg-[#F7E3DC] text-[#9E472A]"
            }`}
          >
            {lesson.durationBadge}
          </span>
          <h3
            id="stitch-modal-title"
            className="mt-2.5 font-serif font-bold text-2xl text-[#231915]"
          >
            {lesson.title}
          </h3>
          <p className="mt-1 text-sm text-[#5E504A]">{lesson.note}</p>
        </div>

        {/* 16:9 Swappable Video Placeholder */}
        <div className="mt-5 bg-white border border-[#EFE4DD] rounded-2xl p-2 shadow-sm">
          <MediaPlaceholder
            type="video"
            src={lesson.src}
            aspectClassName="aspect-video"
            showPlayButton
            playButtonVariant="terracotta"
            label="Unlisted YouTube Stitch Tutorial Player"
            className="rounded-xl"
          />
        </div>

        {/* Stitch Abbreviations Summary & Quick Tip */}
        <div className="mt-5 grid grid-cols-1 md:grid-cols-12 gap-4">
          <div className="md:col-span-7 bg-white border border-[#EFE4DD] rounded-xl p-4">
            <p className="text-xs font-bold uppercase tracking-wider text-[#5E504A] mb-2.5">
              Stitch Abbreviations Covered
            </p>
            <ul className="space-y-2 text-sm">
              {lesson.abbreviations.map((abbr) => (
                <li key={abbr.code} className="flex items-start gap-2.5">
                  <span className="shrink-0 px-2 py-0.5 rounded bg-[#F4E7E0] text-[#9E4427] font-bold text-xs">
                    {abbr.code}
                  </span>
                  <span className="text-[#5E504A]">{abbr.meaning}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-5 bg-[#F4E7E0] border border-[#EBD7CC] rounded-xl p-4 flex flex-col justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#9E472A] mb-1.5">
                Mimsy&apos;s Bench Tip
              </p>
              <p className="text-sm text-[#231915] leading-relaxed">
                {lesson.quickTip}
              </p>
            </div>
            <p className="mt-3 text-xs text-[#5E504A]">
              Lesson {activeIndex + 1} of {lessons.length}
            </p>
          </div>
        </div>

        {/* Previous / Next Lesson Controls */}
        <div className="mt-6 pt-4 border-t border-[#EFE4DD] flex items-center justify-between gap-3">
          <button
            type="button"
            disabled={!hasPrev}
            onClick={() => hasPrev && onSelectIndex(activeIndex - 1)}
            className="min-h-[44px] inline-flex items-center gap-1.5 rounded-lg border border-[#E5D8D0] bg-white px-4 py-2 text-sm font-bold text-[#231915] hover:border-[#9E4427] hover:text-[#9E4427] disabled:opacity-45 disabled:cursor-not-allowed transition-colors"
          >
            <ChevronLeft className="w-4 h-4" aria-hidden="true" />
            Previous Lesson
          </button>

          <button
            type="button"
            disabled={!hasNext}
            onClick={() => hasNext && onSelectIndex(activeIndex + 1)}
            className="min-h-[44px] inline-flex items-center gap-1.5 rounded-lg bg-[#9E4427] hover:bg-[#85381F] text-white px-4 py-2 text-sm font-bold disabled:opacity-45 disabled:cursor-not-allowed transition-colors"
          >
            Next Lesson
            <ChevronRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
