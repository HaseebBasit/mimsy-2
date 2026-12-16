"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Check,
  Download,
  HeartHandshake,
  Scissors,
  Video,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { MediaPlaceholder } from "@/components/MediaPlaceholder";
import { MimsyMark } from "@/components/MimsyLogo";
import { Footer } from "@/components/Footer";
import {
  fetchPublicCoursesApi,
  fetchPublicPatternsApi,
  fetchPublicResourcesApi,
  getStarterPdfDetailHref,
  type PublicCourseRecord,
  type PublicPatternRecord,
  type PublicResourcesResponse,
} from "@/lib/api";

export default function HomePage() {
  const [patterns, setPatterns] = useState<PublicPatternRecord[]>([]);
  const [courses, setCourses] = useState<PublicCourseRecord[]>([]);
  const [resources, setResources] = useState<PublicResourcesResponse>({
    starterPdfs: [],
    stitchVideos: [],
    conversionChart: [],
    lmsTutorialVideo: null,
  });
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let active = true;
    Promise.all([
      fetchPublicPatternsApi(),
      fetchPublicCoursesApi(),
      fetchPublicResourcesApi(),
    ]).then(([patList, courseList, resData]) => {
      if (!active) return;
      setPatterns(patList);
      setCourses(courseList);
      setResources(resData);
      setLoaded(true);
    });
    return () => {
      active = false;
    };
  }, []);

  const beginnerPatterns = patterns.filter((p) => !p.isFree && p.beginnerTier).slice(0, 3);
  const advancedPatterns = patterns.filter((p) => !p.isFree && p.advancedTier).slice(0, 3);
  const starterItems = [
    ...resources.stitchVideos.slice(0, 2).map((v) => ({
      id: v.id,
      kind: "video" as const,
      title: v.title,
      badge: `${v.durationLabel} • ${v.skillLevel}`,
      youtubeId: v.youtubeId,
      href: "/tutorials",
      ctaLabel: "Watch Now",
    })),
    ...resources.starterPdfs.slice(0, 2).map((p) => ({
      id: p.id,
      kind: (p.kind === "course" ? "course" : "pdf") as "course" | "pdf",
      title: p.title,
      badge:
        p.kind === "course"
          ? "Free Course • PDF Guide"
          : p.kind === "pattern"
            ? "Free Pattern • PDF"
            : "Free PDF Guide",
      youtubeId: "",
      href: getStarterPdfDetailHref(p),
      ctaLabel:
        p.kind === "pattern"
          ? "Get Free Pattern"
          : p.kind === "course"
            ? "View Free Course"
            : "Download Free PDF",
    })),
  ].slice(0, 3);

  const featuredCourses = courses.slice(0, 2);

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF6F2] text-[#231915]">
      {/* A. Sticky Top Navigation Bar */}
      <Navbar />

      <main id="main-content" tabIndex={-1} className="flex-1 focus:outline-none">
        {/* B. Hero Banner (#F4E7E0 Full-Bleed Container) */}
        <section
          id="home"
          className="w-full bg-[#F4E7E0] scroll-mt-28 md:scroll-mt-32"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16 lg:py-20">
            <div className="grid grid-cols-1 lg:grid-cols-[52fr_48fr] gap-10 lg:gap-12 items-center">
              {/* Left Column (52%) */}
              <div className="animate-fade-up">
                <h1 className="font-serif font-bold text-3xl sm:text-4xl md:text-5xl text-[#231915] leading-[1.15] tracking-tight">
                  Learn Crochet at Your Own Pace, Stitch by Stitch.
                </h1>

                <p className="mt-5 text-[#5E504A] text-base md:text-lg leading-relaxed max-w-xl">
                  Download easy-to-follow PDF patterns, watch step-by-step video lessons, and
                  book live 1-on-1 help whenever you get stuck on a row.
                </p>

                {/* Button Row */}
                <div className="mt-7 flex flex-wrap items-center gap-4">
                  <Link
                    href="#free-resources"
                    className="inline-flex items-center justify-center min-h-[44px] rounded-xl bg-[#9E4427] hover:bg-[#85381F] text-white font-bold text-sm md:text-base px-6 py-3.5 shadow-sm transition-all duration-200 active:scale-[0.98]"
                  >
                    Start Learning Free
                  </Link>
                  <Link
                    href="/patterns"
                    className="inline-flex items-center justify-center min-h-[44px] rounded-xl bg-[#FAF6F2] border border-[#D9C5B9] hover:border-[#9E4427] text-[#231915] hover:text-[#9E4427] font-bold text-sm md:text-base px-6 py-3.5 transition-all duration-200 active:scale-[0.98]"
                  >
                    Explore Patterns
                  </Link>
                </div>

                {/* Social Proof Pill */}
                <div className="mt-7 inline-flex flex-wrap sm:flex-nowrap items-center gap-3 bg-white border border-[#EFE4DD] rounded-xl px-4 py-2.5 shadow-sm max-w-full">
                  <div className="flex items-center -space-x-1.5 shrink-0" aria-hidden="true">
                    <span className="w-7 h-7 rounded-full bg-[#F4E7E0] border-2 border-white inline-flex items-center justify-center text-[#9E4427]">
                      <Scissors className="w-3.5 h-3.5" />
                    </span>
                    <span className="w-7 h-7 rounded-full bg-[#DCE3D6] border-2 border-white inline-flex items-center justify-center text-[#4D5E46]">
                      <Video className="w-3.5 h-3.5" />
                    </span>
                    <span className="w-7 h-7 rounded-full bg-[#F4E7E0] border-2 border-white inline-flex items-center justify-center text-[#9E4427]">
                      <HeartHandshake className="w-3.5 h-3.5" />
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm font-medium text-[#5E504A]">
                    Handmade Studio Patterns • HD Video Lessons • Live 1-on-1 Help
                  </p>
                </div>
              </div>

              {/* Right Column (48%) */}
              <div className="w-full">
                <Image
                  src="/images/hero-crochet.jpg"
                  alt="Hands crocheting an intricate pattern at MIMSY"
                  width={1200}
                  height={675}
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="w-full h-auto rounded-3xl object-cover shadow-lg border border-[#EBD7CC]"
                  priority
                />
              </div>
            </div>
          </div>
        </section>

        {/* C. Full-Width Trust Strip */}
        <section
          aria-label="Studio highlights"
          className="w-full bg-[#F9EFEA] border-y border-[#EBD7CC] py-3 px-4 text-center text-sm text-[#4A3D37]"
        >
          <p className="max-w-5xl mx-auto flex flex-wrap items-center justify-center gap-2 font-medium">
            <span>Curated by Mimsy • Beginner &amp; Advanced Tiers • Worldwide Timezone Sync</span>
          </p>
        </section>

        {/* D. "Free Beginner Tutorials & Starter Patterns" Section (#FAF6F2 Background) */}
        <section
          id="free-resources"
          className="w-full bg-[#FAF6F2] scroll-mt-28 md:scroll-mt-32"
        >
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-14 md:py-20">
            <div id="tutorials" className="text-center max-w-2xl mx-auto scroll-mt-28 md:scroll-mt-32">
              <h2 className="font-serif font-bold text-3xl md:text-4xl text-[#9E4427]">
                Free Beginner Tutorials &amp; Starter Patterns
              </h2>
              <p className="mt-3 text-[#5E504A] text-base md:text-lg">
                Pick up your hook today with our beginner stitch lessons and printable starter guides.
              </p>
            </div>

            {!loaded ? (
              <div
                aria-label="Loading starter resources"
                className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch min-h-[260px]"
              >
                {[0, 1, 2].map((idx) => (
                  <div
                    key={idx}
                    className="flex flex-col justify-between h-full min-h-[260px] bg-white border border-[#EFE4DD] rounded-2xl p-5 shadow-[0_4px_20px_rgba(35,25,21,0.04)] animate-pulse"
                  >
                    <div className="flex items-start gap-4">
                      <div className="w-24 h-24 rounded-xl bg-[#F4E7E0] shrink-0" />
                      <div className="flex-1 space-y-2.5 pt-1">
                        <div className="h-5 bg-[#EFE4DD] rounded w-4/5" />
                        <div className="h-4 bg-[#F4E7E0] rounded w-2/3" />
                      </div>
                    </div>
                    <div className="h-11 bg-[#F4E7E0] rounded-xl w-full mt-6" />
                  </div>
                ))}
              </div>
            ) : starterItems.length === 0 ? (
              <div className="mt-10 min-h-[260px] flex flex-col items-center justify-center bg-white border border-dashed border-[#D5C2B7] rounded-2xl p-8 text-center shadow-card">
                <BookOpen className="w-7 h-7 text-[#9E4427] mx-auto mb-2" aria-hidden="true" />
                <h3 className="font-serif font-bold text-xl text-[#231915]">
                  Free starter patterns &amp; tutorials are coming soon!
                </h3>
                <p className="mt-1.5 text-sm text-[#5E504A] max-w-md mx-auto">
                  Mimsy publishes free starter guides and video tutorials directly from the studio catalog.
                </p>
                <div className="mt-4">
                  <Link
                    href="/free-resources"
                    className="inline-flex items-center gap-1.5 min-h-[44px] px-3 text-sm font-bold text-[#9E4427] hover:underline"
                  >
                    Visit Free Resources &amp; Conversion Chart
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            ) : (
              <div className="mt-10 flex flex-wrap justify-center gap-6">
                {starterItems.map((item) => (
                  <article
                    key={item.id}
                    className="w-full md:w-[calc((100%_-_3rem)/3)] flex flex-col bg-white border border-[#EFE4DD] rounded-2xl p-5 shadow-[0_4px_20px_rgba(35,25,21,0.04)] transition-all duration-300 ease-out hover:-translate-y-1 hover:shadow-[0_10px_28px_rgba(200,100,66,0.10)]"
                  >
                    <div className="flex-1 flex items-start gap-4">
                      {item.youtubeId ? (
                        <div className="w-24 h-24 sm:w-28 sm:h-28 shrink-0">
                          <MediaPlaceholder
                            type={item.kind === "video" ? "video" : "pdf"}
                            youtubeId={item.youtubeId}
                            aspectClassName="aspect-square"
                            showPlayButton={item.kind === "video"}
                            playButtonVariant="dark"
                            compact
                            label={item.kind === "video" ? "Video" : "PDF"}
                            className="rounded-xl h-full"
                          />
                        </div>
                      ) : (
                        <div
                          className="w-16 h-16 rounded-xl bg-[#F4E7E0] border border-[#EBD7CC] flex items-center justify-center text-[#9E4427] shrink-0"
                          aria-hidden="true"
                        >
                          {item.kind === "video" ? (
                            <Video className="w-7 h-7" />
                          ) : item.kind === "course" ? (
                            <BookOpen className="w-7 h-7" />
                          ) : (
                            <Download className="w-7 h-7" />
                          )}
                        </div>
                      )}
                      <div className="min-w-0 flex-1">
                        <h3 className="font-serif font-bold text-lg text-[#231915] leading-snug">
                          {item.title}
                        </h3>
                        <span className="inline-block mt-2.5 px-2.5 py-1 rounded-full text-xs font-medium bg-[#DCE3D6] text-[#4D5E46]">
                          {item.badge}
                        </span>
                      </div>
                    </div>
                    <div className="mt-5 pt-4 border-t border-[#EFE4DD]">
                      <Link
                        href={item.href}
                        className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl border border-[#D9C5B9] bg-[#FAF6F2] hover:border-[#9E4427] hover:text-[#9E4427] text-[#231915] font-bold text-sm px-4 py-2.5 transition-all duration-200"
                      >
                        {item.kind === "pdf" && <Download className="w-4 h-4" aria-hidden="true" />}
                        {item.ctaLabel}
                      </Link>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* E. Dual-Tier Patterns Showcase (#F4E7E0 Background) */}
        <section
          id="patterns"
          className="w-full bg-[#F4E7E0] border-t border-[#EBD7CC] scroll-mt-28 md:scroll-mt-32"
        >
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-14 md:py-20">
            <div className="text-center max-w-2xl mx-auto">
              <h2 className="font-serif font-bold text-3xl md:text-4xl text-[#9E4427]">
                Crochet Patterns for Every Skill Level
              </h2>
              <p className="mt-3 text-[#5E504A] text-base md:text-lg">
                Pick a written PDF pattern that fits your hands today—from quick beginner projects to
                detailed handmade pieces.
              </p>
            </div>

            <div className="mt-10 grid grid-cols-1 lg:grid-cols-2 gap-8 items-stretch">
              {/* Tier 1: Beginner-Friendly */}
              <article className="flex flex-col h-full bg-white border border-[#EFE4DD] rounded-2xl p-6 sm:p-8 shadow-[0_4px_20px_rgba(35,25,21,0.04)] transition-all duration-300 ease-out hover:-translate-y-1 hover:shadow-[0_10px_28px_rgba(200,100,66,0.10)]">
                <div className="flex-1">
                  <span className="inline-block px-3 py-1 rounded-full text-xs font-bold bg-[#DCE3D6] text-[#4D5E46]">
                    Beginner-Friendly
                  </span>
                  <h3 className="mt-4 font-serif font-bold text-2xl text-[#231915]">
                    Simple Stitches &amp; Weekend Projects
                  </h3>
                  <p className="mt-2.5 text-sm sm:text-base text-[#5E504A] leading-relaxed">
                    Written in plain English with stitch counts on every single row, helpful photo
                    steps, and yarn weight suggestions.
                  </p>

                  {beginnerPatterns[0]?.thumbnailUrl && (
                    <div className="mt-5">
                      <MediaPlaceholder
                        type="image"
                        src={beginnerPatterns[0].thumbnailUrl}
                        aspectClassName="aspect-[16/10]"
                        label="Beginner-Friendly Crochet Patterns"
                        className="rounded-xl"
                      />
                    </div>
                  )}

                  <ul className="mt-5 space-y-2.5 text-sm text-[#231915]">
                    {beginnerPatterns.length > 0 ? (
                      beginnerPatterns.map((p) => (
                        <li key={p.slug} className="flex items-center gap-2.5">
                          <Check className="w-4 h-4 text-[#4D5E46] shrink-0" aria-hidden="true" />
                          <span>{p.title}</span>
                        </li>
                      ))
                    ) : (
                      <li className="flex items-center gap-2.5 text-[#5E504A]">
                        <Check className="w-4 h-4 text-[#4D5E46] shrink-0" aria-hidden="true" />
                        <span>New Beginner-Friendly patterns uploaded weekly by Mimsy</span>
                      </li>
                    )}
                  </ul>
                </div>

                <div className="mt-auto pt-6">
                  <Link
                    href="/patterns"
                    className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#FAF6F2] border border-[#D9C5B9] hover:border-[#9E4427] text-[#231915] hover:text-[#9E4427] font-bold text-sm px-5 py-3 transition-all duration-200 active:scale-[0.98]"
                  >
                    Browse Beginner-Friendly Patterns
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </Link>
                </div>
              </article>

              {/* Tier 2: Advanced */}
              <article className="flex flex-col h-full bg-white border border-[#EFE4DD] rounded-2xl p-6 sm:p-8 shadow-[0_4px_20px_rgba(35,25,21,0.04)] transition-all duration-300 ease-out hover:-translate-y-1 hover:shadow-[0_10px_28px_rgba(200,100,66,0.10)]">
                <div className="flex-1">
                  <span className="inline-block px-3 py-1 rounded-full text-xs font-bold bg-[#F4E7E0] text-[#9E4427]">
                    Advanced
                  </span>
                  <h3 className="mt-4 font-serif font-bold text-2xl text-[#231915]">
                    Detailed Garments &amp; Sculpted Plushies
                  </h3>
                  <p className="mt-2.5 text-sm sm:text-base text-[#5E504A] leading-relaxed">
                    Full size charts, colorwork grids, and shaping notes for heirloom sweaters,
                    textured shawls, and intricate amigurumi.
                  </p>

                  {advancedPatterns[0]?.thumbnailUrl && (
                    <div className="mt-5">
                      <MediaPlaceholder
                        type="image"
                        src={advancedPatterns[0].thumbnailUrl}
                        aspectClassName="aspect-[16/10]"
                        label="Advanced Crochet Patterns"
                        className="rounded-xl"
                      />
                    </div>
                  )}

                  <ul className="mt-5 space-y-2.5 text-sm text-[#231915]">
                    {advancedPatterns.length > 0 ? (
                      advancedPatterns.map((p) => (
                        <li key={p.slug} className="flex items-center gap-2.5">
                          <Check className="w-4 h-4 text-[#9E4427] shrink-0" aria-hidden="true" />
                          <span>{p.title}</span>
                        </li>
                      ))
                    ) : (
                      <li className="flex items-center gap-2.5 text-[#5E504A]">
                        <Check className="w-4 h-4 text-[#9E4427] shrink-0" aria-hidden="true" />
                        <span>New Advanced tier patterns published directly by Mimsy</span>
                      </li>
                    )}
                  </ul>
                </div>

                <div className="mt-auto pt-6">
                  <Link
                    href="/patterns"
                    className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#9E4427] hover:bg-[#85381F] text-white font-bold text-sm px-5 py-3 shadow-sm transition-all duration-200 active:scale-[0.98]"
                  >
                    Explore Advanced Patterns
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </Link>
                </div>
              </article>
            </div>
          </div>
        </section>

        {/* F. Step-by-Step Video Courses Section (#FAF6F2 Background) */}
        <section
          id="courses"
          className="w-full bg-[#FAF6F2] border-t border-[#EFE4DD] scroll-mt-28 md:scroll-mt-32"
        >
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-14 md:py-20">
            <div className="text-center max-w-2xl mx-auto">
              <h2 className="font-serif font-bold text-3xl md:text-4xl text-[#9E4427]">
                Step-by-Step Video Courses
              </h2>
              <p className="mt-3 text-[#5E504A] text-base md:text-lg">
                Close-up camera angles, slow-motion stitch demos, and friendly 1-on-1 help whenever
                you need a second pair of eyes.
              </p>
            </div>

            <div className="mt-10 flex flex-wrap justify-center items-stretch gap-6">
              {!loaded ? (
                <div className="w-full md:w-[calc((200%_-_1.5rem)/3)] min-h-[260px] bg-white border border-[#EFE4DD] rounded-2xl p-8 shadow-card animate-pulse flex flex-col justify-center gap-3">
                  <div className="h-6 bg-[#EFE4DD] rounded w-1/2 mx-auto" />
                  <div className="h-4 bg-[#F4E7E0] rounded w-2/3 mx-auto" />
                  <div className="h-10 bg-[#F4E7E0] rounded-xl w-44 mx-auto mt-2" />
                </div>
              ) : featuredCourses.length > 0 ? (
                featuredCourses.map((course) => (
                  <article
                    key={course.id}
                    className="w-full md:w-[calc((100%_-_3rem)/3)] flex flex-col bg-white border border-[#EFE4DD] rounded-2xl p-5 shadow-[0_4px_20px_rgba(35,25,21,0.04)] transition-all duration-300 ease-out hover:-translate-y-1 hover:shadow-[0_10px_28px_rgba(200,100,66,0.10)]"
                  >
                    <div className="flex-1">
                      {course.thumbnailUrl || course.previewYoutubeId ? (
                        <MediaPlaceholder
                          type="video"
                          src={course.thumbnailUrl || undefined}
                          youtubeId={course.previewYoutubeId || undefined}
                          aspectClassName="aspect-[16/10]"
                          showPlayButton
                          playButtonVariant="dark"
                          label={course.title}
                          className="rounded-xl mb-4"
                        />
                      ) : (
                        <div className="rounded-xl bg-[#DCE3D6]/60 border border-[#C9D6C0] p-4 flex items-center gap-3 mb-4">
                          <div className="w-11 h-11 rounded-xl bg-[#4D5E46] text-white flex items-center justify-center shrink-0">
                            <BookOpen className="w-5 h-5" aria-hidden="true" />
                          </div>
                          <div>
                            <p className="text-xs font-bold text-[#4D5E46]">
                              Self-Paced Video Course
                            </p>
                            <p className="text-xs text-[#5E504A]">
                              {course.pdfCount > 0
                                ? "Lessons + printable PDF guide"
                                : "Watch anytime, at your own pace"}
                            </p>
                          </div>
                        </div>
                      )}
                      <span className="inline-block px-2.5 py-1 rounded-full text-xs font-medium bg-[#DCE3D6] text-[#4D5E46]">
                        {course.totalLectures} {course.totalLectures === 1 ? "Lesson" : "Lessons"}
                            {course.totalHours > 0
                              ? ` • ${course.totalHours} ${course.totalHours === 1 ? "hr" : "hrs"}`
                              : ""}
                      </span>
                      <h3 className="mt-2.5 font-serif font-bold text-xl text-[#231915]">
                        {course.title}
                      </h3>
                      <p className="mt-2 text-sm text-[#5E504A] leading-relaxed">
                        {course.description ||
                          "Follow Mimsy's guided video lessons row by row, with close-up stitch demos you can pause and replay anytime."}
                      </p>
                    </div>
                    <div className="mt-5 pt-4 border-t border-[#EFE4DD]">
                      <Link
                        href="/courses"
                        className="inline-flex items-center gap-1.5 min-h-[44px] text-sm font-bold text-[#9E4427] hover:text-[#85381F] transition-colors"
                      >
                        View Course Details
                        <ArrowRight className="w-4 h-4" aria-hidden="true" />
                      </Link>
                    </div>
                  </article>
                ))
              ) : (
                <article className="w-full md:w-[calc((200%_-_1.5rem)/3)] flex flex-col justify-center min-h-[260px] bg-white border border-dashed border-[#D5C2B7] rounded-2xl p-8 text-center shadow-card">
                  <BookOpen className="w-8 h-8 text-[#9E4427] mx-auto mb-2" aria-hidden="true" />
                  <h3 className="font-serif font-bold text-xl text-[#231915]">
                    Video Courses Coming Soon
                  </h3>
                  <p className="mt-1.5 text-sm text-[#5E504A] max-w-md mx-auto">
                    Structured crochet masterclasses published by Mimsy will appear right here as soon as they go live.
                  </p>
                  <div className="mt-4">
                    <Link
                      href="/courses"
                      className="inline-flex items-center gap-1.5 min-h-[44px] px-3 text-sm font-bold text-[#9E4427] hover:underline"
                    >
                      Explore Courses Catalog
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </Link>
                  </div>
                </article>
              )}

              <article className="w-full md:w-[calc((100%_-_3rem)/3)] flex flex-col bg-white border border-[#EFE4DD] rounded-2xl p-5 shadow-[0_4px_20px_rgba(35,25,21,0.04)] transition-all duration-300 ease-out hover:-translate-y-1 hover:shadow-[0_10px_28px_rgba(200,100,66,0.10)]">
                <div className="flex-1">
                  <div className="rounded-xl bg-[#F4E7E0] border border-[#EBD7CC] p-4 flex items-center gap-3">
                    <div className="w-11 h-11 rounded-xl bg-[#9E4427] text-white flex items-center justify-center shrink-0">
                      <Video className="w-5 h-5" aria-hidden="true" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-[#9E4427]">
                        Google Meet &amp; Zoom
                      </p>
                      <p className="text-xs text-[#5E504A]">
                        Timezone Synced Coaching
                      </p>
                    </div>
                  </div>
                  <span className="inline-block mt-4 px-2.5 py-1 rounded-full text-xs font-medium bg-[#F4E7E0] text-[#9E4427]">
                    45-Min Video Call • 1-on-1
                  </span>
                  <h3 className="mt-2.5 font-serif font-bold text-xl text-[#231915]">
                    Live Row Help &amp; Stitch Check-Ins
                  </h3>
                  <p className="mt-2 text-sm text-[#5E504A] leading-relaxed">
                    Stuck on a tricky turn or sizing adjustment? Hop on a quick call and we will
                    work through the row together.
                  </p>
                </div>
                <div className="mt-5 pt-4 border-t border-[#EFE4DD]">
                  <Link
                    href="/courses#live-coaching"
                    className="inline-flex items-center gap-1.5 min-h-[44px] text-sm font-bold text-[#9E4427] hover:text-[#85381F] transition-colors"
                  >
                    Book a Session
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </Link>
                </div>
              </article>
            </div>
          </div>
        </section>

        {/* G. "About Mimsy" Founder Intro Section (#F4E7E0 Background) */}
        <section
          id="about"
          className="w-full bg-[#F4E7E0] border-t border-[#EBD7CC] scroll-mt-28 md:scroll-mt-32"
        >
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-14 md:py-20">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
              {/* Left Column */}
              <div className="lg:col-span-6">
                <h2 className="font-serif font-bold text-3xl md:text-4xl text-[#9E4427]">
                  About Mimsy
                </h2>

                <div className="mt-6 flex items-center gap-4">
                  <div className="w-20 h-20 rounded-2xl bg-white border border-[#EBD7CC] flex items-center justify-center shrink-0 shadow-sm">
                    <MimsyMark color="#9E4427" size={44} />
                  </div>
                  <h3 className="font-serif font-bold text-xl md:text-2xl text-[#231915] leading-snug">
                    Meet Your Instructor &amp; Founder
                  </h3>
                </div>

                <p className="mt-5 text-[#5E504A] text-base leading-relaxed">
                  Hi, I’m Mimsy! I started this space to help you go from your very first slip knot
                  to making cozy sweaters and plushies you’re proud of—with clear written patterns
                  and real video guidance.
                </p>

                <div className="mt-6">
                  <Link
                    href="/about"
                    className="inline-flex items-center gap-2 min-h-[44px] rounded-lg border border-[#9E4427] text-[#9E4427] hover:bg-[#9E4427] hover:text-white font-bold text-sm px-5 py-2.5 transition-colors"
                  >
                    Learn More About Mimsy
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </Link>
                </div>
              </div>

              {/* Right Column: Live LMS Walkthrough Video OR Studio Highlights Card */}
              <div className="lg:col-span-6">
                {resources.lmsTutorialVideo?.youtubeId ? (
                  <div className="bg-white border border-[#EFE4DD] rounded-2xl p-2.5 shadow-card">
                    <MediaPlaceholder
                      type="video"
                      youtubeId={resources.lmsTutorialVideo.youtubeId}
                      aspectClassName="aspect-video"
                      showPlayButton
                      playButtonVariant="terracotta"
                      topOverlayTitle={
                        resources.lmsTutorialVideo.title ||
                        "Welcome to Mimsy: Tour the Platform & Course Library"
                      }
                      label="LMS Walkthrough Video"
                      className="rounded-xl"
                    />
                  </div>
                ) : (
                  <div className="bg-white border border-[#EFE4DD] rounded-2xl p-6 sm:p-8 shadow-card space-y-5">
                    <div className="flex items-center gap-3">
                      <div className="w-11 h-11 rounded-xl bg-[#F4E7E0] text-[#9E4427] flex items-center justify-center shrink-0">
                        <BookOpen className="w-5 h-5" aria-hidden="true" />
                      </div>
                      <div>
                        <p className="text-xs font-bold uppercase tracking-wider text-[#9E4427]">
                          Inside the Mimsy Studio
                        </p>
                        <h3 className="font-serif font-bold text-xl text-[#231915]">
                          Everything You Need in One Portal
                        </h3>
                      </div>
                    </div>
                    <ul className="space-y-3 text-sm text-[#5E504A]">
                      <li className="flex items-start gap-2.5">
                        <Check className="w-4 h-4 text-[#4D5E46] shrink-0 mt-0.5" aria-hidden="true" />
                        <span>Interactive row-by-row pattern progress tracker saved to your account</span>
                      </li>
                      <li className="flex items-start gap-2.5">
                        <Check className="w-4 h-4 text-[#4D5E46] shrink-0 mt-0.5" aria-hidden="true" />
                        <span>Direct stitch Q&amp;A and printable PDF companion sheets</span>
                      </li>
                      <li className="flex items-start gap-2.5">
                        <Check className="w-4 h-4 text-[#4D5E46] shrink-0 mt-0.5" aria-hidden="true" />
                        <span>Worldwide timezone-synced 1-on-1 coaching sessions</span>
                      </li>
                    </ul>
                    <div className="pt-2 flex flex-wrap gap-3">
                      <Link
                        href="/tutorials"
                        className="inline-flex items-center gap-2 min-h-[44px] rounded-xl bg-[#9E4427] hover:bg-[#85381F] text-white font-bold text-sm px-5 py-2.5 transition-colors"
                      >
                        Browse Video Tutorials
                        <ArrowRight className="w-4 h-4" aria-hidden="true" />
                      </Link>
                      <Link
                        href="/free-resources"
                        className="inline-flex items-center gap-2 min-h-[44px] rounded-xl border border-[#D9C5B9] bg-[#FAF6F2] hover:border-[#9E4427] text-[#231915] hover:text-[#9E4427] font-bold text-sm px-5 py-2.5 transition-colors"
                      >
                        Free Hook Chart
                      </Link>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
