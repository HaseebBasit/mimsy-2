"use client";

import { use, useState } from "react";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, Play } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { MediaPlaceholder } from "@/components/MediaPlaceholder";

const COURSE_LECTURES = [
  { number: 13, title: "Lecture 13 - Working Continuous Rounds Evenly", duration: "11 mins" },
  {
    number: 14,
    title: "Lecture 14 - Mastering the Magic Ring & Amigurumi Bases",
    duration: "16 mins",
  },
  {
    number: 15,
    title: "Lecture 15 - Shaping the Ears & Embroidering Details",
    duration: "14 mins",
  },
  { number: 16, title: "Lecture 16 - Invisible Decreases & Stuffing Evenly", duration: "13 mins" },
];

export default function DashboardCoursePlayerPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = use(params);
  const [activeLecture, setActiveLecture] = useState(14);

  const currentLesson =
    COURSE_LECTURES.find((l) => l.number === activeLecture) ?? COURSE_LECTURES[1];

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF6F2] text-[#231915]">
      <Navbar />

      <main className="flex-1 max-w-6xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8 md:py-10">
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-2 text-sm font-bold text-[#C86442] hover:text-[#B25333]"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          Back to Student Dashboard
        </Link>

        <div className="mt-5 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-8 bg-white border border-[#EFE4DD] rounded-2xl p-5 shadow-card">
            <span className="inline-block px-2.5 py-1 rounded-full text-xs font-bold bg-[#DCE3D6] text-[#4D5E46]">
              Course Lesson Player • {slug.replace(/-/g, " ")}
            </span>
            <h1 className="mt-3 font-serif font-bold text-2xl sm:text-3xl text-[#231915]">
              {currentLesson.title}
            </h1>

            <div className="mt-5">
              <MediaPlaceholder
                type="video"
                aspectClassName="aspect-video"
                showPlayButton
                playButtonVariant="terracotta"
                durationBadge={currentLesson.duration}
                label={`Course Video Player (${currentLesson.title})`}
                className="rounded-xl"
              />
            </div>
          </div>

          <aside className="lg:col-span-4 bg-white border border-[#EFE4DD] rounded-2xl p-5 shadow-card space-y-3">
            <h2 className="font-serif font-bold text-lg text-[#231915]">
              Up Next in This Module
            </h2>
            {COURSE_LECTURES.map((lecture) => {
              const isSelected = lecture.number === activeLecture;
              return (
                <button
                  key={lecture.number}
                  type="button"
                  onClick={() => setActiveLecture(lecture.number)}
                  className={`w-full text-left rounded-xl p-3 border transition-colors flex items-start gap-2.5 ${
                    isSelected
                      ? "bg-[#FDF7F4] border-[#C86442]"
                      : "bg-[#FAF6F2] border-[#EFE4DD] hover:border-[#C86442]"
                  }`}
                >
                  {lecture.number < 14 ? (
                    <CheckCircle2
                      className="w-4 h-4 text-[#4D5E46] shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                  ) : (
                    <Play
                      className="w-4 h-4 text-[#C86442] shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                  )}
                  <div>
                    <p className="text-xs font-bold text-[#231915]">{lecture.title}</p>
                    <p className="text-[11px] text-[#5E504A] mt-0.5">
                      {lecture.duration}
                    </p>
                  </div>
                </button>
              );
            })}
          </aside>
        </div>
      </main>

      <Footer />
    </div>
  );
}
