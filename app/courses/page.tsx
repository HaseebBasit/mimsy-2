"use client";

import { useMemo, useState } from "react";
import { Check, Star } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { MediaPlaceholder } from "@/components/MediaPlaceholder";
import { LiveSlotBooking } from "@/components/LiveSlotBooking";
import {
  COURSE_FILTER_TABS,
  CourseFilterCategory,
  CourseLevelTone,
  COURSES,
} from "@/data/courses";
import { useAuth } from "@/context/AuthContext";

function getLevelPillClasses(tone: CourseLevelTone): string {
  switch (tone) {
    case "beginner":
      return "bg-[#DCE3D6] text-[#4D5E46]";
    case "intermediate":
      return "bg-[#E6EFE0] text-[#4D5E46]";
    case "advanced":
      return "bg-[#F7E3DC] text-[#9E472A]";
  }
}

export default function CoursesPage() {
  const { startPaidAction, unlockedCourses } = useAuth();
  const [activeCategory, setActiveCategory] =
    useState<CourseFilterCategory>("All Courses");

  const filteredCourses = useMemo(() => {
    if (activeCategory === "All Courses") return COURSES;
    return COURSES.filter((course) => course.categories.includes(activeCategory));
  }, [activeCategory]);

  const handleEnroll = (course: (typeof COURSES)[number]) => {
    startPaidAction({
      type: "course",
      slug: course.id,
      title: course.title,
      priceUsd: course.priceUsd,
      pricePkr: course.priceUsd * 280,
      tierLabel: course.levelLabel,
    });
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF6F2] text-[#231915]">
      <Navbar />

      <main className="flex-1">
        {/* Top Section: Structured Crochet Courses (#FAF6F2 Background) */}
        <section className="w-full bg-[#FAF6F2]">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16">
            {/* Header */}
            <div className="max-w-2xl">
              <h1 className="font-serif font-bold text-3xl sm:text-4xl md:text-5xl text-[#231915] leading-tight">
                Explore Crochet Courses
              </h1>
              <p className="mt-3 text-base md:text-lg text-[#5E504A] leading-relaxed">
                Step-by-step video classes with downloadable PDF patterns and direct stitch help.
              </p>
            </div>

            {/* Interactive Category Filter Pills */}
            <div className="mt-8">
              <div
                role="tablist"
                aria-label="Filter courses by level or topic"
                className="bg-[#F2E9E3] p-1 rounded-xl inline-flex flex-wrap gap-1"
              >
                {COURSE_FILTER_TABS.map((tab) => {
                  const isActive = activeCategory === tab;
                  return (
                    <button
                      key={tab}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => setActiveCategory(tab)}
                      className={`px-4 py-2 rounded-lg text-sm transition-all ${
                        isActive
                          ? "bg-white text-[#231915] shadow-sm font-medium"
                          : "text-[#5E504A] hover:text-[#231915]"
                      }`}
                    >
                      {tab}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 3-Column Course Cards Grid */}
            <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
              {filteredCourses.map((course) => {
                const isEnrolled = unlockedCourses.some((c) => c.id === course.id);

                return (
                  <article
                    key={course.id}
                    className="flex flex-col h-full bg-white border border-[#EFE4DD] rounded-2xl p-5 shadow-[0_4px_20px_rgba(35,25,21,0.04)] transition-all duration-300 ease-out hover:-translate-y-1 hover:shadow-[0_10px_28px_rgba(200,100,66,0.10)]"
                  >
                    <div className="flex-1">
                      <MediaPlaceholder
                        type="video"
                        src={course.src}
                        aspectClassName="aspect-[16/10]"
                        showPlayButton
                        playButtonVariant="dark"
                        label={course.previewLabel}
                        className="rounded-xl"
                      />

                      <h2 className="mt-4 font-serif font-bold text-xl text-[#231915] leading-snug">
                        {course.title}
                      </h2>

                      <p className="mt-2 text-sm text-[#5E504A] leading-relaxed">
                        {course.summary}
                      </p>

                      {/* Metadata Pills */}
                      <div className="mt-4 flex flex-wrap items-center gap-2">
                        <span
                          className={`px-2.5 py-1 rounded-full text-xs font-bold ${getLevelPillClasses(
                            course.levelTone
                          )}`}
                        >
                          {course.levelLabel}
                        </span>
                        <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-[#FAF6F2] border border-[#EFE4DD] text-[#5E504A]">
                          {course.lecturesLabel}
                        </span>
                        <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-[#FAF6F2] border border-[#EFE4DD] text-[#5E504A]">
                          {course.includesLabel}
                        </span>
                      </div>

                      {/* Rating */}
                      <p className="mt-4 flex items-center gap-1.5 text-sm text-[#5E504A]">
                        <span className="font-bold text-[#231915]">
                          {course.rating.toFixed(1)}
                        </span>
                        <Star
                          className="w-4 h-4 text-[#C86442] fill-[#C86442]"
                          aria-hidden="true"
                        />
                        <span>({course.reviewCount.toLocaleString()} reviews)</span>
                      </p>
                    </div>

                    {/* Footer Row */}
                    <div className="mt-auto pt-4 border-t border-[#EFE4DD] flex items-center justify-between gap-3">
                      <span className="text-[#C86442] font-bold text-lg">
                        ${course.priceUsd}
                      </span>

                      <div className="flex items-center gap-2.5">
                        <span className="text-xs text-[#8A7B74]">or</span>
                        <button
                          type="button"
                          onClick={() => handleEnroll(course)}
                          className={`inline-flex items-center justify-center gap-1.5 rounded-xl text-sm font-semibold px-4 py-2.5 transition-all duration-200 active:scale-[0.98] ${
                            isEnrolled
                              ? "bg-[#DCE3D6] text-[#4D5E46]"
                              : "bg-[#C86442] hover:bg-[#B25333] text-white shadow-sm"
                          }`}
                        >
                          {isEnrolled ? (
                            <>
                              <Check className="w-4 h-4" aria-hidden="true" />
                              In Your Library
                            </>
                          ) : (
                            "Enroll Now"
                          )}
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* Bottom Section: Live 1-on-1 Mentorship & Troubleshooting (#F4E7E0 Background) */}
        <section
          id="live-coaching"
          className="w-full bg-[#F4E7E0] border-t border-[#EBD7CC] scroll-mt-28 md:scroll-mt-32"
        >
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-14 md:py-20">
            <div className="max-w-2xl mb-8">
              <h2 className="font-serif font-bold text-3xl md:text-4xl text-[#231915] leading-tight">
                Live 1-on-1 Mentorship &amp; Troubleshooting
              </h2>
              <p className="mt-3 text-base md:text-lg text-[#5E504A] leading-relaxed">
                Book a private live video session with Mimsy for pattern help, stitch
                troubleshooting, or project feedback.
              </p>
            </div>

            <LiveSlotBooking />
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
