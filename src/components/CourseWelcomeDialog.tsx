"use client";

import { useMemo } from "react";
import { BadgeCheck, BookOpen, MessageSquare, PartyPopper, TrendingUp } from "lucide-react";
import { ModalPortal } from "@/components/ModalPortal";
import { useDialogA11y } from "@/lib/useDialogA11y";

const CONFETTI_COLORS = ["#9E4427", "#C86442", "#E9B44C", "#4D5E46", "#DCE3D6", "#F4E7E0"];

function Confetti() {
  // Fixed pseudo-random layout so server and client render the same pieces.
  const pieces = useMemo(
    () =>
      Array.from({ length: 42 }, (_, i) => ({
        left: (i * 37) % 100,
        delay: ((i * 13) % 20) / 20,
        duration: 2.4 + ((i * 7) % 10) / 10,
        size: 6 + ((i * 5) % 6),
        rotate: (i * 47) % 360,
        color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
        round: i % 3 === 0,
      })),
    []
  );
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      {pieces.map((p, i) => (
        <span
          key={i}
          className="confetti-piece"
          style={{
            left: `${p.left}%`,
            width: p.size,
            height: p.round ? p.size : p.size * 0.45,
            backgroundColor: p.color,
            borderRadius: p.round ? "9999px" : "2px",
            animationDelay: `${p.delay}s`,
            animationDuration: `${p.duration}s`,
            transform: `rotate(${p.rotate}deg)`,
          }}
        />
      ))}
    </div>
  );
}

export function CourseWelcomeDialog({
  courseTitle,
  studentName,
  totalLectures,
  verifiedPurchase,
  onStart,
}: {
  courseTitle: string;
  studentName?: string;
  totalLectures: number;
  verifiedPurchase: boolean;
  onStart: () => void;
}) {
  const dialogRef = useDialogA11y<HTMLDivElement>(true, onStart);
  const firstName = (studentName || "").trim().split(/\s+/)[0];

  return (
    <ModalPortal>
      <div
        className="fixed inset-0 z-[60] flex items-center justify-center bg-[#231915]/55 backdrop-blur-xs p-3 sm:p-4"
        role="dialog"
        aria-modal="true"
        aria-labelledby="course-welcome-title"
      >
        <Confetti />
        <div
          ref={dialogRef}
          tabIndex={-1}
          className="relative flex flex-col w-full max-w-lg max-h-full overflow-clip rounded-3xl bg-[#FAF6F2] border border-[#E6D6CC] shadow-2xl outline-none animate-modal-pop"
        >
          <div className="overflow-y-auto overscroll-contain">
            <div className="relative px-6 pt-8 pb-6 text-center bg-[#F4E7E0] border-b border-[#E6D6CC]">
              <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-white ring-8 ring-white/50 shadow-sm">
                <PartyPopper className="h-8 w-8 text-[#9E4427]" aria-hidden="true" />
              </div>
              {verifiedPurchase && (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#DCE3D6] px-3 py-1 text-xs font-bold text-[#4D5E46]">
                  <BadgeCheck className="h-4 w-4" aria-hidden="true" />
                  Payment verified
                </span>
              )}
              <h2
                id="course-welcome-title"
                className="mt-3 font-serif text-2xl sm:text-3xl font-bold text-[#231915]"
              >
                Welcome{firstName ? `, ${firstName}` : ""}!
              </h2>
              <p className="mt-2 text-sm text-[#5E504A]">
                <strong className="text-[#231915]">{courseTitle}</strong> is now yours.
                {verifiedPurchase
                  ? " Thank you for supporting the studio. Let's make something lovely together."
                  : " Let's make something lovely together."}
              </p>
            </div>

            <ul className="px-6 py-5 space-y-4 text-sm text-[#5E504A]">
              <li className="flex gap-3">
                <BookOpen className="mt-0.5 h-5 w-5 shrink-0 text-[#9E4427]" aria-hidden="true" />
                <span>
                  <strong className="block text-[#231915]">
                    {totalLectures > 0
                      ? `${totalLectures} lesson${totalLectures === 1 ? "" : "s"} unlocked`
                      : "All lessons unlocked"}
                  </strong>
                  Watch at your own pace, pause and replay any stitch as often as you like.
                </span>
              </li>
              <li className="flex gap-3">
                <TrendingUp className="mt-0.5 h-5 w-5 shrink-0 text-[#9E4427]" aria-hidden="true" />
                <span>
                  <strong className="block text-[#231915]">Track your progress</strong>
                  Mark each lesson complete and your progress bar fills up as you go.
                </span>
              </li>
              <li className="flex gap-3">
                <MessageSquare className="mt-0.5 h-5 w-5 shrink-0 text-[#9E4427]" aria-hidden="true" />
                <span>
                  <strong className="block text-[#231915]">Stuck on a row?</strong>
                  Ask Mimsy under any lesson and she&apos;ll reply right there.
                </span>
              </li>
            </ul>

            <div className="px-6 pb-6">
              <button
                type="button"
                onClick={onStart}
                className="w-full min-h-[48px] rounded-full bg-[#9E4427] px-6 py-3 text-sm font-semibold text-white hover:bg-[#85381F] transition-colors"
              >
                Start my first lesson
              </button>
            </div>
          </div>
        </div>
      </div>
    </ModalPortal>
  );
}
