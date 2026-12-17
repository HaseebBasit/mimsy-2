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
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#240A12]/60 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="stitch-modal-title"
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
          aria-label="Close stitch video player"
          className="absolute top-4 right-4 w-11 h-11 inline-flex items-center justify-center rounded-full bg-[#FDEDE2] text-[#240A12] hover:bg-[#F8CDB5] transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Lesson Header */}
        <div className="pr-10">
          <span
            className={`inline-block px-2.5 py-1 rounded-full text-xs font-semibold ${
              lesson.levelTone === "beginner"
                ? "bg-[#D5EEDC] text-[#1D5B3F]"
                : "bg-[#F8CDB5] text-[#B5132F]"
            }`}
          >
            {lesson.durationBadge}
          </span>
          <h3
            id="stitch-modal-title"
            className="mt-2.5 m-h3"
          >
            {lesson.title}
          </h3>
          <p className="mt-1 text-[16px] text-[#6B474F]">{lesson.note}</p>
        </div>

        {/* 16:9 Swappable Video Placeholder */}
        <div className="mt-5 bg-[#240A12] rounded-[30px] p-2">
          <MediaPlaceholder
            type="video"
            src={lesson.src}
            aspectClassName="aspect-video"
            showPlayButton
            playButtonVariant="terracotta"
            label="Unlisted YouTube Stitch Tutorial Player"
            className="rounded-[20px]"
          />
        </div>

        {/* Stitch Abbreviations Summary & Quick Tip */}
        <div className="mt-5 grid grid-cols-1 md:grid-cols-12 gap-4">
          <div className="md:col-span-7 bg-[#FDEDE2] rounded-[20px] p-4">
            <p className="text-[14px] font-semibold text-[#6B474F] mb-2.5">
              Stitches covered
            </p>
            <ul className="space-y-2 text-sm">
              {lesson.abbreviations.map((abbr) => (
                <li key={abbr.code} className="flex items-start gap-2.5">
                  <span className="shrink-0 px-2 py-0.5 rounded-[20px] bg-[#FDEDE2] text-[#B5132F] font-semibold text-xs">
                    {abbr.code}
                  </span>
                  <span className="text-[#6B474F]">{abbr.meaning}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-5 bg-[#F8CDB5] rounded-[20px] p-4  flex flex-col justify-between">
            <div>
              <p className="text-[14px] font-semibold text-[#B5132F] mb-1.5">
                Tip from Mimsy
              </p>
              <p className="text-sm text-[#240A12] leading-relaxed">
                {lesson.quickTip}
              </p>
            </div>
            <p className="mt-3 text-xs text-[#6B474F]">
              Lesson {activeIndex + 1} of {lessons.length}
            </p>
          </div>
        </div>

        {/* Previous / Next Lesson Controls */}
        <div className="mt-6 pt-4 border-t border-[#F2DACD] flex items-center justify-between gap-3">
          <button
            type="button"
            disabled={!hasPrev}
            onClick={() => hasPrev && onSelectIndex(activeIndex - 1)}
            className="min-h-[44px] inline-flex items-center gap-1.5 m-btn m-btn-outline disabled:opacity-45 disabled:cursor-not-allowed"
          >
            <ChevronLeft className="w-4 h-4" aria-hidden="true" />
            Previous
          </button>

          <button
            type="button"
            disabled={!hasNext}
            onClick={() => hasNext && onSelectIndex(activeIndex + 1)}
            className="min-h-[44px] inline-flex items-center gap-1.5 m-btn m-btn-clay disabled:opacity-45 disabled:cursor-not-allowed"
          >
            Next Lesson
            <ChevronRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
