"use client";
/* eslint-disable @next/next/no-img-element */

import { useMemo } from "react";
import { BadgeCheck, BookOpen, MessageSquare, PartyPopper, TrendingUp } from "lucide-react";
import { ModalPortal } from "@/components/ModalPortal";
import { useDialogA11y } from "@/lib/useDialogA11y";

const CONFETTI_COLORS = ["#B54E30", "#B54E30", "#E9B44C", "#4E6248", "#E5EDE1", "#FBF4EE"];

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
      <div className="fixed inset-0 z-[60] flex items-center justify-center bg-[#261A17]/60 p-3 sm:p-4" role="dialog" aria-modal="true" aria-labelledby="course-welcome-title">
        <div ref={dialogRef} tabIndex={-1} className="m-reveal relative w-full max-w-lg max-h-full overflow-y-auto rounded-[10px] bg-white outline-none shadow-[0_30px_80px_rgba(38,26,23,.35)]">
          <div className="relative overflow-hidden bg-[#3A241D] text-white px-8 pt-10 pb-8 text-center">
            <Confetti />
            <img src="/design/doily-peach.svg" alt="" aria-hidden="true" className="m-spin absolute max-w-none pointer-events-none w-[520px] left-1/2 -translate-x-1/2 top-[-260px] opacity-[.16]" />
            <img src="/design/badge.png" alt="" aria-hidden="true" className="m-spin relative mx-auto w-24 h-24" style={{ animationDuration: "40s" }} />
            {verifiedPurchase && <span className="relative mt-4 inline-flex items-center gap-1.5 m-tag bg-[#E5EDE1] text-[#4E6248]"><BadgeCheck className="w-4 h-4" aria-hidden="true" />Payment approved</span>}
            <h2 id="course-welcome-title" className="relative m-0 mt-3 m-serif text-[34px] leading-[1.15]">Welcome{firstName ? `, ${firstName}` : ""}!</h2>
            <p className="relative m-0 mt-2 text-[17px] text-[#EADCD2]"><strong className="text-white">{courseTitle}</strong> is now yours.</p>
          </div>
          <div className="px-8 py-6 flex flex-col gap-4">
            <ul className="m-0 p-0 list-none flex flex-col">
              {[
                { Icon: BookOpen, text: totalLectures > 0 ? `${totalLectures} lesson${totalLectures === 1 ? "" : "s"} unlocked` : "Every lesson unlocked" },
                { Icon: TrendingUp, text: "Your progress saves as you watch" },
                { Icon: MessageSquare, text: "Ask Mimsy under any lesson" },
              ].map(({ Icon, text }) => (
                <li key={text} className="flex items-center gap-3 py-3 border-b-2 border-dashed border-[#EADCD2] last:border-b-0 text-[16px]"><Icon className="w-5 h-5 text-[#B54E30]" aria-hidden="true" />{text}</li>
              ))}
            </ul>
            <button type="button" onClick={onStart} className="m-btn m-btn-clay m-btn-lg w-full"><PartyPopper className="w-5 h-5" aria-hidden="true" />Start learning</button>
          </div>
        </div>
      </div>
    </ModalPortal>
  );
}
