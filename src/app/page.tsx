"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, BookOpen, Check, Download, Sparkles } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { MediaPlaceholder } from "@/components/MediaPlaceholder";
import { Footer } from "@/components/Footer";
import {
  fetchPublicCoursesApi,
  fetchPublicPatternsApi,
  fetchPublicResourcesApi,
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
      kind: "pdf" as const,
      title: p.title,
      badge: `${p.category} • Free PDF Download`,
      youtubeId: "",
      href: `/patterns/${p.slug}`,
      ctaLabel: "Download Free Pattern",
    })),
  ].slice(0, 3);

  const featuredCourses = courses.slice(0, 2);

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF6F2] text-[#231915]">
      {/* A. Sticky Top Navigation Bar */}
      <Navbar />

      <main className="flex-1">
        {/* B. Full-Bleed Editorial Hero Banner */}
        <section
          id="home"
          className="w-full bg-[#FAF6F2] scroll-mt-28 md:scroll-mt-32"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-12">
            <div className="relative w-full min-h-[540px] sm:min-h-[580px] lg:min-h-[640px] rounded-[28px] overflow-hidden bg-[#FAF6F2] border border-[#EBD7CC] shadow-sm flex items-center">
              <Image
                src="/images/hero-crochet.jpg"
                alt="Artisan hands crocheting with pattern book and yarn at MIMSY"
                fill
                priority
                sizes="(max-width: 1280px) 100vw, 1280px"
                className="object-cover object-[75%_center] md:object-right lg:object-center pointer-events-none select-none"
              />

              {/* Mobile contrast scrim */}
              <div
                aria-hidden="true"
                className="absolute inset-0 z-10 pointer-events-none bg-[#FAF6F2]/75 md:bg-transparent"
              />

              {/* Left-only cream gradient fade keeping right focal area full color */}
              <div
                aria-hidden="true"
                className="absolute inset-0 z-10 pointer-events-none bg-gradient-to-r from-[#FAF6F2] via-[#FAF6F2]/[0.92] md:via-[#FAF6F2]/80 to-transparent"
              />

              {/* Delicate inner terracotta dashed border frame */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-3 sm:inset-4 z-20 rounded-[20px] border border-dashed border-[#C86442]/50"
              />

              {/* Left-aligned hero typography & CTAs */}
              <div className="relative z-30 w-full max-w-xl lg:max-w-2xl px-7 sm:px-12 lg:px-16 py-12 text-left animate-fade-up">
                <h1 className="font-serif text-4xl sm:text-5xl lg:text-[56px] font-bold text-[#231915] leading-[1.12] tracking-tight mb-4">
                  Master the Art of Crochet, Stitch by Stitch.
                </h1>

                <p className="font-sans text-base sm:text-lg text-[#4A3E38] leading-relaxed mb-8 max-w-lg">
                  Discover written PDF patterns, step-by-step video courses, and live 1-on-1
                  mentorship from your very first chain stitch to intricate garments.
                </p>

                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 mb-8">
                  <Link
                    href="/signup"
                    className="bg-[#C86442] hover:bg-[#B25435] text-white font-medium px-6 py-3.5 rounded-xl shadow-sm transition text-center"
                  >
                    Start Learning Free
                  </Link>
                  <Link
                    href="/patterns"
                    className="bg-[#FAF6F2]/95 hover:bg-[#F4E7E0] text-[#231915] border border-[#D8C2B6] font-medium px-6 py-3.5 rounded-xl transition text-center"
                  >
                    Explore Patterns
                  </Link>
                </div>

                <p className="text-xs sm:text-sm font-medium text-[#4D5E46]">
                  15,000+ Stitchers • Free Beginner Patterns • Live 1-on-1 Coaching
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* C. Full-Width Trust Strip */}
        <section
          aria-label="Maker Rating"
          className="w-full bg-[#F9EFEA] border-y border-[#EBD7CC] py-3 px-4 text-center text-sm text-[#4A3D37]"
        >
          <p className="max-w-5xl mx-auto flex flex-wrap items-center justify-center gap-2 font-medium">
            <span className="text-[#C86442] tracking-wider text-base" aria-label="5 out of 5 stars">
              ★★★★★
            </span>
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
              <h2 className="font-serif font-bold text-3xl md:text-4xl text-[#C86442]">
                Free Beginner Tutorials &amp; Starter Patterns
              </h2>
              <p className="mt-3 text-[#5E504A] text-base md:text-lg">
                Pick up your hook today with our beginner stitch lessons and printable starter guides.
              </p>
            </div>

            {loaded && starterItems.length === 0 ? (
              <div className="mt-10 bg-white border border-dashed border-[#D5C2B7] rounded-2xl p-8 text-center shadow-card">
                <Sparkles className="w-7 h-7 text-[#C86442] mx-auto mb-2" aria-hidden="true" />
                <h3 className="font-serif font-bold text-xl text-[#231915]">
                  Free starter patterns &amp; tutorials are coming soon!
                </h3>
                <p className="mt-1.5 text-sm text-[#5E504A] max-w-md mx-auto">
                  Mimsy publishes free starter guides and video tutorials directly from the studio catalog.
                </p>
                <div className="mt-4">
                  <Link
                    href="/free-resources"
                    className="inline-flex items-center gap-1.5 text-sm font-bold text-[#C86442] hover:underline"
                  >
                    Visit Free Resources &amp; Conversion Chart
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            ) : (
              <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
                {starterItems.map((item) => (
                  <article
                    key={item.id}
                    className="flex flex-col h-full bg-white border border-[#EFE4DD] rounded-2xl p-5 shadow-[0_4px_20px_rgba(35,25,21,0.04)] transition-all duration-300 ease-out hover:-translate-y-1 hover:shadow-[0_10px_28px_rgba(200,100,66,0.10)]"
                  >
                    <div className="flex-1 flex items-start gap-4">
                      <div className="w-24 h-24 sm:w-28 sm:h-28 shrink-0">
                        <MediaPlaceholder
                          type={item.kind}
                          youtubeId={item.youtubeId || undefined}
                          aspectClassName="aspect-square"
                          showPlayButton={item.kind === "video"}
                          playButtonVariant="dark"
                          compact
                          label={item.kind === "video" ? "Video" : "PDF"}
                          className="rounded-xl h-full"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <h3 className="font-serif font-bold text-lg text-[#231915] leading-snug">
                          {item.title}
                        </h3>
                        <span className="inline-block mt-2.5 px-2.5 py-1 rounded-full text-xs font-medium bg-[#DCE3D6] text-[#4D5E46]">
                          {item.badge}
                        </span>
                      </div>
                    </div>
                    <div className="mt-auto pt-4 border-t border-[#EFE4DD]">
                      <Link
                        href={item.href}
                        className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-[#D9C5B9] bg-[#FAF6F2] hover:border-[#C86442] hover:text-[#C86442] text-[#231915] font-bold text-sm px-4 py-2.5 transition-all duration-200"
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
              <h2 className="font-serif font-bold text-3xl md:text-4xl text-[#C86442]">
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

                  <div className="mt-5">
                    <MediaPlaceholder
                      type="image"
                      src={beginnerPatterns[0]?.thumbnailUrl || undefined}
                      aspectClassName="aspect-[16/10]"
                      label="Beginner-Friendly Crochet Patterns"
                      className="rounded-xl"
                    />
                  </div>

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
                    className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#FAF6F2] border border-[#D9C5B9] hover:border-[#C86442] text-[#231915] hover:text-[#C86442] font-bold text-sm px-5 py-3 transition-all duration-200 active:scale-[0.98]"
                  >
                    Browse Beginner-Friendly Patterns
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </Link>
                </div>
              </article>

              {/* Tier 2: Advanced */}
              <article className="flex flex-col h-full bg-white border border-[#EFE4DD] rounded-2xl p-6 sm:p-8 shadow-[0_4px_20px_rgba(35,25,21,0.04)] transition-all duration-300 ease-out hover:-translate-y-1 hover:shadow-[0_10px_28px_rgba(200,100,66,0.10)]">
                <div className="flex-1">
                  <span className="inline-block px-3 py-1 rounded-full text-xs font-bold bg-[#F4E7E0] text-[#C86442]">
                    Advanced
                  </span>
                  <h3 className="mt-4 font-serif font-bold text-2xl text-[#231915]">
                    Detailed Garments &amp; Sculpted Plushies
                  </h3>
                  <p className="mt-2.5 text-sm sm:text-base text-[#5E504A] leading-relaxed">
                    Full size charts, colorwork grids, and shaping notes for heirloom sweaters,
                    textured shawls, and intricate amigurumi.
                  </p>

                  <div className="mt-5">
                    <MediaPlaceholder
                      type="image"
                      src={advancedPatterns[0]?.thumbnailUrl || undefined}
                      aspectClassName="aspect-[16/10]"
                      label="Advanced Crochet Patterns"
                      className="rounded-xl"
                    />
                  </div>

                  <ul className="mt-5 space-y-2.5 text-sm text-[#231915]">
                    {advancedPatterns.length > 0 ? (
                      advancedPatterns.map((p) => (
                        <li key={p.slug} className="flex items-center gap-2.5">
                          <Check className="w-4 h-4 text-[#C86442] shrink-0" aria-hidden="true" />
                          <span>{p.title}</span>
                        </li>
                      ))
                    ) : (
                      <li className="flex items-center gap-2.5 text-[#5E504A]">
                        <Check className="w-4 h-4 text-[#C86442] shrink-0" aria-hidden="true" />
                        <span>New Advanced tier patterns published directly by Mimsy</span>
                      </li>
                    )}
                  </ul>
                </div>

                <div className="mt-auto pt-6">
                  <Link
                    href="/patterns"
                    className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#C86442] hover:bg-[#B25333] text-white font-bold text-sm px-5 py-3 shadow-sm transition-all duration-200 active:scale-[0.98]"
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
              <h2 className="font-serif font-bold text-3xl md:text-4xl text-[#C86442]">
                Step-by-Step Video Courses
              </h2>
              <p className="mt-3 text-[#5E504A] text-base md:text-lg">
                Close-up camera angles, slow-motion stitch demos, and friendly 1-on-1 help whenever
                you need a second pair of eyes.
              </p>
            </div>

            <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
              {featuredCourses.length > 0 ? (
                featuredCourses.map((course) => (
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
                        label={course.title}
                        className="rounded-xl"
                      />
                      <span className="inline-block mt-4 px-2.5 py-1 rounded-full text-xs font-medium bg-[#DCE3D6] text-[#4D5E46]">
                        {course.totalLectures} Lessons • {course.totalHours} hrs
                      </span>
                      <h3 className="mt-2.5 font-serif font-bold text-xl text-[#231915]">
                        {course.title}
                      </h3>
                      <p className="mt-2 text-sm text-[#5E504A] leading-relaxed">
                        {course.description || "Guided video masterclass by Mimsy."}
                      </p>
                    </div>
                    <div className="mt-auto pt-4 border-t border-[#EFE4DD]">
                      <Link
                        href="/courses"
                        className="inline-flex items-center gap-1.5 text-sm font-bold text-[#C86442] hover:text-[#B25333] transition-colors"
                      >
                        View Course Details
                        <ArrowRight className="w-4 h-4" aria-hidden="true" />
                      </Link>
                    </div>
                  </article>
                ))
              ) : (
                <article className="md:col-span-2 flex flex-col justify-center bg-white border border-dashed border-[#D5C2B7] rounded-2xl p-8 text-center shadow-card">
                  <BookOpen className="w-8 h-8 text-[#C86442] mx-auto mb-2" aria-hidden="true" />
                  <h3 className="font-serif font-bold text-xl text-[#231915]">
                    Video Courses Coming Soon
                  </h3>
                  <p className="mt-1.5 text-sm text-[#5E504A] max-w-md mx-auto">
                    Structured crochet masterclasses published by Mimsy will appear right here as soon as they go live.
                  </p>
                  <div className="mt-4">
                    <Link
                      href="/courses"
                      className="inline-flex items-center gap-1.5 text-sm font-bold text-[#C86442] hover:underline"
                    >
                      Explore Courses Catalog
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>
                </article>
              )}

              <article className="flex flex-col h-full bg-white border border-[#EFE4DD] rounded-2xl p-5 shadow-[0_4px_20px_rgba(35,25,21,0.04)] transition-all duration-300 ease-out hover:-translate-y-1 hover:shadow-[0_10px_28px_rgba(200,100,66,0.10)]">
                <div className="flex-1">
                  <MediaPlaceholder
                    type="video"
                    aspectClassName="aspect-[16/10]"
                    showPlayButton
                    playButtonVariant="terracotta"
                    label="Live 1-on-1 Coaching Session Preview"
                    className="rounded-xl"
                  />
                  <span className="inline-block mt-4 px-2.5 py-1 rounded-full text-xs font-medium bg-[#F4E7E0] text-[#C86442]">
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
                <div className="mt-auto pt-4 border-t border-[#EFE4DD]">
                  <Link
                    href="/courses#live-coaching"
                    className="inline-flex items-center gap-1.5 text-sm font-bold text-[#C86442] hover:text-[#B25333] transition-colors"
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
                <h2 className="font-serif font-bold text-3xl md:text-4xl text-[#C86442]">
                  About Mimsy
                </h2>

                <div className="mt-6 flex items-center gap-4">
                  <div className="w-24 h-24 shrink-0">
                    <MediaPlaceholder
                      type="image"
                      aspectClassName="aspect-square"
                      compact
                      label="Founder Portrait"
                      className="rounded-xl h-full"
                    />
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
                    className="inline-flex items-center gap-2 rounded-lg border border-[#C86442] text-[#C86442] hover:bg-[#C86442] hover:text-white font-bold text-sm px-5 py-2.5 transition-colors"
                  >
                    Learn More About Mimsy
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </Link>
                </div>
              </div>

              {/* Right Column: Wide 16:9 LMS Walkthrough Video Card */}
              <div className="lg:col-span-6">
                <div className="bg-white border border-[#EFE4DD] rounded-2xl p-2.5 shadow-card">
                  <MediaPlaceholder
                    type="video"
                    youtubeId={resources.lmsTutorialVideo?.youtubeId || undefined}
                    aspectClassName="aspect-video"
                    showPlayButton
                    playButtonVariant="terracotta"
                    topOverlayTitle={
                      resources.lmsTutorialVideo?.title ||
                      "Welcome to Mimsy: Tour the Platform & Course Library"
                    }
                    label="LMS Walkthrough Video"
                    className="rounded-xl"
                  />
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
