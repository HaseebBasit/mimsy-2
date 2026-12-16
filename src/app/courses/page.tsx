"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Check, PlayCircle, Star } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { MediaPlaceholder } from "@/components/MediaPlaceholder";
import { LiveSlotBooking } from "@/components/LiveSlotBooking";
import {
  COURSE_FILTER_TABS,
  CourseFilterCategory,
  CourseLevelTone,
} from "@/data/courses";
import {
  claimFreeItemApi,
  fetchPublicCoursesApi,
  type PublicCourseRecord,
} from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { safeJsonLd, SITE_URL } from "@/lib/seo";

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

function getToneForLevel(level: string): CourseLevelTone {
  const lower = level.toLowerCase();
  if (lower.includes("advanced")) return "advanced";
  if (lower.includes("intermediate")) return "intermediate";
  return "beginner";
}

export default function CoursesPage() {
  const router = useRouter();
  const { startPaidAction, unlockedCourses, user, refreshDashboard } = useAuth();
  const [courses, setCourses] = useState<PublicCourseRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [claimingSlug, setClaimingSlug] = useState<string | null>(null);
  const [activeCategory, setActiveCategory] =
    useState<CourseFilterCategory>("All Courses");

  useEffect(() => {
    let active = true;
    fetchPublicCoursesApi().then((list) => {
      if (!active) return;
      setCourses(list);
      setIsLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  const filteredCourses = useMemo(() => {
    if (activeCategory === "All Courses") return courses;
    if (activeCategory === "Beginner") {
      return courses.filter((c) => c.level.toLowerCase().includes("beginner"));
    }
    if (activeCategory === "Advanced") {
      return courses.filter((c) => c.level.toLowerCase().includes("advanced"));
    }
    return courses.filter((c) =>
      `${c.title} ${c.category} ${c.description}`
        .toLowerCase()
        .includes(activeCategory.toLowerCase().split(" ")[0])
    );
  }, [courses, activeCategory]);

  const handleEnroll = async (course: PublicCourseRecord) => {
    const isCourseFree = Boolean(course.isFree || Number(course.priceUSD) === 0);
    if (isCourseFree) {
      if (user) {
        setClaimingSlug(course.slug);
        await claimFreeItemApi({ type: "course", slug: course.slug });
        await refreshDashboard();
        setClaimingSlug(null);
        router.push(`/dashboard/courses/${encodeURIComponent(course.slug)}`);
        return;
      }
      router.push(
        `/checkout?type=course&slug=${encodeURIComponent(course.slug)}`
      );
      return;
    }

    startPaidAction({
      type: "course",
      slug: course.slug,
      title: course.title,
      priceUsd: course.priceUSD,
      pricePkr: course.pricePKR,
      tierLabel: course.level,
    });
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF6F2] text-[#231915]">
      <Navbar />

      <main id="main-content" tabIndex={-1} className="flex-1 focus:outline-none">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: safeJsonLd({
              "@context": "https://schema.org",
              "@type": "ItemList",
              name: "MIMSY Crochet Video Courses",
              url: `${SITE_URL}/courses`,
              itemListElement:
                courses.length > 0
                  ? courses.map((course, index) => ({
                      "@type": "ListItem",
                      position: index + 1,
                      item: {
                        "@type": "Course",
                        name: course.title,
                        description:
                          course.description ||
                          "Guided step-by-step crochet video course with downloadable PDF patterns.",
                        provider: {
                          "@type": "Organization",
                          name: "MIMSY Crochet",
                          sameAs: SITE_URL,
                        },
                        offers: {
                          "@type": "Offer",
                          price: course.priceUSD,
                          priceCurrency: "USD",
                          availability: "https://schema.org/InStock",
                        },
                      },
                    }))
                  : [
                      {
                        "@type": "ListItem",
                        position: 1,
                        item: {
                          "@type": "Course",
                          name: "Live 1-on-1 Crochet Mentorship & Stitch Coaching",
                          description:
                            "Private 45-minute 1-on-1 crochet video coaching and stitch troubleshooting with Mimsy via Google Meet or Zoom.",
                          provider: {
                            "@type": "Organization",
                            name: "MIMSY Crochet",
                            sameAs: SITE_URL,
                          },
                        },
                      },
                    ],
            }),
          }}
        />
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
                      className={`min-h-[44px] px-4 py-2 rounded-lg text-sm transition-all ${
                        isActive
                          ? "bg-white text-[#231915] shadow-sm font-bold"
                          : "text-[#5E504A] hover:text-[#231915] font-medium"
                      }`}
                    >
                      {tab}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 3-Column Course Cards Grid */}
            {isLoading ? (
              <div
                className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch"
                aria-busy="true"
                aria-label="Loading crochet courses"
              >
                {[1, 2, 3].map((placeholderIdx) => (
                  <div
                    key={placeholderIdx}
                    className="flex flex-col h-full min-h-[460px] bg-white border border-[#EFE4DD] rounded-2xl p-5 shadow-[0_4px_20px_rgba(35,25,21,0.04)] animate-pulse"
                  >
                    <div className="aspect-[16/10] w-full rounded-xl bg-[#F4E7E0]" />
                    <div className="mt-4 h-6 w-3/4 rounded-lg bg-[#EFE4DD]" />
                    <div className="mt-3 h-4 w-full rounded-lg bg-[#F4E7E0]" />
                    <div className="mt-2 h-4 w-5/6 rounded-lg bg-[#F4E7E0]" />
                    <div className="mt-auto pt-4 border-t border-[#EFE4DD] flex items-center justify-between">
                      <div className="h-6 w-16 rounded-lg bg-[#EFE4DD]" />
                      <div className="h-11 w-32 rounded-xl bg-[#F4E7E0]" />
                    </div>
                  </div>
                ))}
              </div>
            ) : filteredCourses.length === 0 ? (
              <div className="mt-8 bg-white border border-dashed border-[#D5C2B7] rounded-2xl p-10 text-center shadow-card">
                <h2 className="font-serif font-bold text-2xl text-[#231915]">
                  New crochet courses are being filmed by Mimsy — check back soon!
                </h2>
                <p className="mt-2 text-sm text-[#5E504A] max-w-md mx-auto">
                  Published masterclasses uploaded by Mimsy will appear right here automatically.
                </p>
              </div>
            ) : (
              <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
                {filteredCourses.map((course) => {
                  const isEnrolled = unlockedCourses.some(
                    (c) => c.slug === course.slug || c.id === course.id
                  );
                  const tone = getToneForLevel(course.level);

                  return (
                    <article
                      key={course.id}
                      className="flex flex-col h-full bg-white border border-[#EFE4DD] rounded-2xl p-5 shadow-[0_4px_20px_rgba(35,25,21,0.04)] transition-all duration-300 ease-out hover:-translate-y-1 hover:shadow-[0_10px_28px_rgba(200,100,66,0.10)]"
                    >
                      <div className="flex-1">
                        <MediaPlaceholder
                          type="video"
                          src={course.thumbnailUrl || undefined}
                          youtubeId={course.previewYoutubeId || undefined}
                          aspectClassName="aspect-[16/10]"
                          showPlayButton
                          playButtonVariant="dark"
                          label={`${course.title} Course Preview`}
                          className="rounded-xl"
                        />

                        <h2 className="mt-4 font-serif font-bold text-xl text-[#231915] leading-snug">
                          {course.title}
                        </h2>

                        <p className="mt-2 text-sm text-[#5E504A] leading-relaxed">
                          {course.description ||
                            "Step-by-step guided crochet video lessons with printable PDF companion sheets."}
                        </p>

                        {/* Metadata Pills */}
                        <div className="mt-4 flex flex-wrap items-center gap-2">
                          <span
                            className={`px-2.5 py-1 rounded-full text-xs font-bold ${getLevelPillClasses(
                              tone
                            )}`}
                          >
                            {course.level}
                          </span>
                          <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-[#FAF6F2] border border-[#EFE4DD] text-[#5E504A]">
                            {course.totalLectures} {course.totalLectures === 1 ? "Lesson" : "Lessons"}
                            {course.totalHours > 0
                              ? ` • ${course.totalHours} ${course.totalHours === 1 ? "hr" : "hrs"}`
                              : ""}
                          </span>
                          {course.pdfCount > 0 && (
                            <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-[#FAF6F2] border border-[#EFE4DD] text-[#5E504A]">
                              {course.pdfCount} PDF {course.pdfCount === 1 ? "Guide" : "Guides"}
                            </span>
                          )}
                        </div>

                        <p className="mt-4 flex items-center gap-1.5 text-sm text-[#5E504A]">
                          <Star
                            className="w-4 h-4 text-[#9E4427] fill-[#C86442]"
                            aria-hidden="true"
                          />
                          <span>
                            {course.isFree || Number(course.priceUSD) === 0
                              ? "Studio Guided Track • Instant Portal Access"
                              : "Studio Guided Track • Portal Access After Payment Verification"}
                          </span>
                        </p>
                      </div>

                      {/* Footer Row */}
                      <div className="mt-auto pt-4 border-t border-[#EFE4DD] flex items-center justify-between gap-3">
                        <div>
                          <span className="text-[#9E4427] font-bold text-lg">
                            {course.isFree || Number(course.priceUSD) === 0
                              ? "Free"
                              : `$${course.priceUSD}`}
                          </span>
                          {Number(course.pricePKR) > 0 &&
                            !(course.isFree || Number(course.priceUSD) === 0) && (
                              <span className="block text-xs text-[#5E504A]">
                                PKR {course.pricePKR.toLocaleString()}
                              </span>
                            )}
                        </div>

                        {isEnrolled ? (
                          <Link
                            href={`/dashboard/courses/${encodeURIComponent(course.slug)}`}
                            className="min-h-[44px] inline-flex items-center justify-center gap-1.5 rounded-xl text-sm font-semibold px-4 py-2.5 bg-[#DCE3D6] text-[#4D5E46] hover:bg-[#CFD8C8] transition-colors"
                          >
                            <Check className="w-4 h-4" aria-hidden="true" />
                            {course.isFree || Number(course.priceUSD) === 0
                              ? "Start Free Lesson"
                              : "In Your Library"}
                          </Link>
                        ) : (
                          <button
                            type="button"
                            disabled={claimingSlug === course.slug}
                            onClick={() => void handleEnroll(course)}
                            className="min-h-[44px] inline-flex items-center justify-center gap-1.5 rounded-xl text-sm font-semibold px-4 py-2.5 transition-all duration-200 active:scale-[0.98] bg-[#9E4427] hover:bg-[#85381F] disabled:opacity-60 text-white shadow-sm"
                          >
                            {course.isFree || Number(course.priceUSD) === 0 ? (
                              <>
                                <PlayCircle className="w-4 h-4" aria-hidden="true" />
                                {claimingSlug === course.slug
                                  ? "Opening Lesson..."
                                  : "Start Free Lesson"}
                              </>
                            ) : (
                              "Enroll Now"
                            )}
                          </button>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        </section>

        {/* Bottom Section: Live 1-on-1 Mentorship & Troubleshooting (#F4E7E0 Background) */}
        <section
          id="live-coaching"
          className="w-full bg-[#F4E7E0] border-t border-[#EBD7CC] scroll-mt-28 md:scroll-mt-32"
        >
          <div className="max-w-6xl mx-auto px-3 sm:px-6 lg:px-8 py-14 md:py-20">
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
