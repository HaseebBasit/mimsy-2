import Link from "next/link";
import { ArrowRight, Check, Download } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { MediaPlaceholder } from "@/components/MediaPlaceholder";
import { Footer } from "@/components/Footer";

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#FAF6F2] text-[#231915]">
      {/* A. Sticky Top Navigation Bar */}
      <Navbar />

      <main className="flex-1">
        {/* B. Hero Banner (#F4E7E0 Full-Bleed Container) */}
        <section
          id="home"
          className="w-full bg-[#F4E7E0] scroll-mt-28 md:scroll-mt-32"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16 lg:py-20">
            <div className="grid grid-cols-1 lg:grid-cols-[52fr_48fr] gap-10 lg:gap-12 items-center">
              {/* Left Column (52%) */}
              <div className="animate-fade-up">
                <h1 className="font-serif font-bold text-4xl md:text-5xl text-[#231915] leading-[1.15] tracking-tight">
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
                    className="inline-flex items-center justify-center rounded-xl bg-[#C86442] hover:bg-[#B25333] text-white font-bold text-sm md:text-base px-6 py-3.5 shadow-sm transition-all duration-200 active:scale-[0.98]"
                  >
                    Start Learning Free
                  </Link>
                  <Link
                    href="/patterns"
                    className="inline-flex items-center justify-center rounded-xl bg-[#FAF6F2] border border-[#D9C5B9] hover:border-[#C86442] text-[#231915] hover:text-[#C86442] font-bold text-sm md:text-base px-6 py-3.5 transition-all duration-200 active:scale-[0.98]"
                  >
                    Explore Patterns
                  </Link>
                </div>

                {/* Social Proof Pill */}
                <div className="mt-7 inline-flex flex-wrap sm:flex-nowrap items-center gap-3 bg-white border border-[#EFE4DD] rounded-xl px-4 py-2.5 shadow-sm">
                  <div className="flex items-center shrink-0" aria-hidden="true">
                    <span className="w-7 h-7 rounded-full bg-[#EBD7CC] border-2 border-white inline-block" />
                    <span className="w-7 h-7 rounded-full bg-[#EBD7CC] border-2 border-white -ml-2 inline-block" />
                    <span className="w-7 h-7 rounded-full bg-[#EBD7CC] border-2 border-white -ml-2 inline-block" />
                  </div>
                  <p className="text-xs sm:text-sm font-medium text-[#5E504A]">
                    15,000+ Makers • Free Starter Patterns • Live 1-on-1 Help
                  </p>
                </div>
              </div>

              {/* Right Column (48%) */}
              <div>
                <MediaPlaceholder
                  type="image"
                  aspectClassName="aspect-[16/11]"
                  label="Hero Showcase Image Placeholder (Amigurumi & Yarn)"
                  className="rounded-2xl shadow-card"
                />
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
            <span>4.9/5 Rating from global makers • No credit card required to start free</span>
          </p>
        </section>

        {/* D. "Free Beginner Tutorials & Starter Patterns" Section (#FAF6F2 Background) */}
        <section
          id="free-resources"
          className="w-full bg-[#FAF6F2] scroll-mt-28 md:scroll-mt-32"
        >
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-14 md:py-20">
            {/* Section Header + #tutorials anchor keeps heading visible below sticky navbar */}
            <div id="tutorials" className="text-center max-w-2xl mx-auto scroll-mt-28 md:scroll-mt-32">
              <h2 className="font-serif font-bold text-3xl md:text-4xl text-[#C86442]">
                Free Beginner Tutorials &amp; Starter Patterns
              </h2>
              <p className="mt-3 text-[#5E504A] text-base md:text-lg">
                Pick up your hook today with our most-loved beginner lessons and printable guides.
              </p>
            </div>

            {/* 3-Column Card Grid */}
            <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
              {/* Card 1 */}
              <article className="flex flex-col h-full bg-white border border-[#EFE4DD] rounded-2xl p-5 shadow-[0_4px_20px_rgba(35,25,21,0.04)] transition-all duration-300 ease-out hover:-translate-y-1 hover:shadow-[0_10px_28px_rgba(200,100,66,0.10)]">
                <div className="flex-1 flex items-start gap-4">
                  <div className="w-24 h-24 sm:w-28 sm:h-28 shrink-0">
                    <MediaPlaceholder
                      type="video"
                      aspectClassName="aspect-square"
                      showPlayButton
                      playButtonVariant="dark"
                      compact
                      label="Video Thumbnail Placeholder (12 mins)"
                      className="rounded-xl h-full"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="font-serif font-bold text-lg text-[#231915] leading-snug">
                      Crochet 101: The Slip Knot &amp; Chain Stitch
                    </h3>
                    <span className="inline-block mt-2.5 px-2.5 py-1 rounded-full text-xs font-medium bg-[#F4E7E0] text-[#5E504A]">
                      12 mins • Beginner
                    </span>
                  </div>
                </div>
                <div className="mt-auto pt-4 border-t border-[#EFE4DD] flex items-center justify-between text-xs font-medium text-[#5E504A]">
                  <span>Free Video Lesson</span>
                  <Link
                    href="/tutorials"
                    className="inline-flex items-center gap-1 text-[#C86442] hover:text-[#B25333] font-bold transition-colors"
                  >
                    Watch Now
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </article>

              {/* Card 2 */}
              <article className="flex flex-col h-full bg-white border border-[#EFE4DD] rounded-2xl p-5 shadow-[0_4px_20px_rgba(35,25,21,0.04)] transition-all duration-300 ease-out hover:-translate-y-1 hover:shadow-[0_10px_28px_rgba(200,100,66,0.10)]">
                <div className="flex-1 flex items-start gap-4">
                  <div className="w-24 h-24 sm:w-28 sm:h-28 shrink-0">
                    <MediaPlaceholder
                      type="image"
                      aspectClassName="aspect-square"
                      compact
                      label="Pattern Image Placeholder"
                      className="rounded-xl h-full"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="font-serif font-bold text-lg text-[#231915] leading-snug">
                      Easy Floral Coaster Pattern
                    </h3>
                    <span className="inline-block mt-2.5 px-2.5 py-1 rounded-full text-xs font-medium bg-[#DCE3D6] text-[#4D5E46]">
                      Beginner Friendly • Free PDF Download
                    </span>
                  </div>
                </div>
                <div className="mt-auto pt-4">
                  <Link
                    href="/free-resources"
                    className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-[#D9C5B9] bg-[#FAF6F2] hover:border-[#C86442] hover:text-[#C86442] text-[#231915] font-bold text-sm px-4 py-2.5 transition-all duration-200 active:scale-[0.98]"
                  >
                    <Download className="w-4 h-4" aria-hidden="true" />
                    Download Free Pattern
                  </Link>
                </div>
              </article>

              {/* Card 3 */}
              <article className="flex flex-col h-full bg-white border border-[#EFE4DD] rounded-2xl p-5 shadow-[0_4px_20px_rgba(35,25,21,0.04)] transition-all duration-300 ease-out hover:-translate-y-1 hover:shadow-[0_10px_28px_rgba(200,100,66,0.10)]">
                <div className="flex-1 flex items-start gap-4">
                  <div className="w-24 h-24 sm:w-28 sm:h-28 shrink-0">
                    <MediaPlaceholder
                      type="video"
                      aspectClassName="aspect-square"
                      showPlayButton
                      playButtonVariant="dark"
                      compact
                      label="Video Thumbnail Placeholder (8 mins)"
                      className="rounded-xl h-full"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="font-serif font-bold text-lg text-[#231915] leading-snug">
                      How to Read Crochet Patterns
                    </h3>
                    <span className="inline-block mt-2.5 px-2.5 py-1 rounded-full text-xs font-medium bg-[#F4E7E0] text-[#5E504A]">
                      8 mins • Beginner Guide
                    </span>
                  </div>
                </div>
                <div className="mt-auto pt-4 border-t border-[#EFE4DD] flex items-center justify-between text-xs font-medium text-[#5E504A]">
                  <span>Free Video Lesson</span>
                  <Link
                    href="/tutorials"
                    className="inline-flex items-center gap-1 text-[#C86442] hover:text-[#B25333] font-bold transition-colors"
                  >
                    Watch Now
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </article>
            </div>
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
                Pick a written PDF pattern that fits your hands today—from quick weekend scarves to
                detailed handmade sweaters.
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
                      aspectClassName="aspect-[16/10]"
                      label="Beginner-Friendly Patterns Placeholder (Coasters, Scarves & Totes)"
                      className="rounded-xl"
                    />
                  </div>

                  <ul className="mt-5 space-y-2.5 text-sm text-[#231915]">
                    <li className="flex items-center gap-2.5">
                      <Check className="w-4 h-4 text-[#4D5E46] shrink-0" aria-hidden="true" />
                      <span>Chunky Ribbed Scarf &amp; Beanie Set</span>
                    </li>
                    <li className="flex items-center gap-2.5">
                      <Check className="w-4 h-4 text-[#4D5E46] shrink-0" aria-hidden="true" />
                      <span>Everyday Cotton Market Tote</span>
                    </li>
                    <li className="flex items-center gap-2.5">
                      <Check className="w-4 h-4 text-[#4D5E46] shrink-0" aria-hidden="true" />
                      <span>Granny Square Cushion Cover</span>
                    </li>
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
                      aspectClassName="aspect-[16/10]"
                      label="Advanced Patterns Placeholder (Sweaters, Lace & Amigurumi)"
                      className="rounded-xl"
                    />
                  </div>

                  <ul className="mt-5 space-y-2.5 text-sm text-[#231915]">
                    <li className="flex items-center gap-2.5">
                      <Check className="w-4 h-4 text-[#C86442] shrink-0" aria-hidden="true" />
                      <span>Cabled Raglan Sweater (XS–4XL)</span>
                    </li>
                    <li className="flex items-center gap-2.5">
                      <Check className="w-4 h-4 text-[#C86442] shrink-0" aria-hidden="true" />
                      <span>Botanical Lace Wrap &amp; Shawl</span>
                    </li>
                    <li className="flex items-center gap-2.5">
                      <Check className="w-4 h-4 text-[#C86442] shrink-0" aria-hidden="true" />
                      <span>Woodland Fox &amp; Outfit Amigurumi</span>
                    </li>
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
              <article className="flex flex-col h-full bg-white border border-[#EFE4DD] rounded-2xl p-5 shadow-[0_4px_20px_rgba(35,25,21,0.04)] transition-all duration-300 ease-out hover:-translate-y-1 hover:shadow-[0_10px_28px_rgba(200,100,66,0.10)]">
                <div className="flex-1">
                  <MediaPlaceholder
                    type="video"
                    aspectClassName="aspect-[16/10]"
                    showPlayButton
                    playButtonVariant="dark"
                    label="Course Preview Placeholder (6 Lessons)"
                    className="rounded-xl"
                  />
                  <span className="inline-block mt-4 px-2.5 py-1 rounded-full text-xs font-medium bg-[#DCE3D6] text-[#4D5E46]">
                    6 Lessons • 2h 15m
                  </span>
                  <h3 className="mt-2.5 font-serif font-bold text-xl text-[#231915]">
                    First Stitches &amp; Cozy Dishcloths
                  </h3>
                  <p className="mt-2 text-sm text-[#5E504A] leading-relaxed">
                    Learn how to hold your yarn comfortably, keep straight edges, and finish your
                    first three projects.
                  </p>
                </div>
                <div className="mt-auto pt-4 border-t border-[#EFE4DD]">
                  <Link
                    href="/courses"
                    className="inline-flex items-center gap-1.5 text-sm font-bold text-[#C86442] hover:text-[#B25333] transition-colors"
                  >
                    View Class Syllabus
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </Link>
                </div>
              </article>

              <article className="flex flex-col h-full bg-white border border-[#EFE4DD] rounded-2xl p-5 shadow-[0_4px_20px_rgba(35,25,21,0.04)] transition-all duration-300 ease-out hover:-translate-y-1 hover:shadow-[0_10px_28px_rgba(200,100,66,0.10)]">
                <div className="flex-1">
                  <MediaPlaceholder
                    type="video"
                    aspectClassName="aspect-[16/10]"
                    showPlayButton
                    playButtonVariant="dark"
                    label="Course Preview Placeholder (8 Lessons)"
                    className="rounded-xl"
                  />
                  <span className="inline-block mt-4 px-2.5 py-1 rounded-full text-xs font-medium bg-[#F4E7E0] text-[#5E504A]">
                    8 Lessons • 3h 40m
                  </span>
                  <h3 className="mt-2.5 font-serif font-bold text-xl text-[#231915]">
                    Amigurumi &amp; Plushie Shaping
                  </h3>
                  <p className="mt-2 text-sm text-[#5E504A] leading-relaxed">
                    Build neat magic rings, invisible decreases, and smooth color changes for
                    handmade gifts and plushies.
                  </p>
                </div>
                <div className="mt-auto pt-4 border-t border-[#EFE4DD]">
                  <Link
                    href="/courses"
                    className="inline-flex items-center gap-1.5 text-sm font-bold text-[#C86442] hover:text-[#B25333] transition-colors"
                  >
                    View Class Syllabus
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </Link>
                </div>
              </article>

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
                    30-Min Video Call • 1-on-1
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

              {/* Right Column: Wide 16:9 Video Player Placeholder Card */}
              <div className="lg:col-span-6">
                <div className="bg-white border border-[#EFE4DD] rounded-2xl p-2.5 shadow-card">
                  <MediaPlaceholder
                    type="video"
                    aspectClassName="aspect-video"
                    showPlayButton
                    playButtonVariant="terracotta"
                    topOverlayTitle="Welcome to Mimsy: Tour the Platform & Course Library (3:15)"
                    label="Founder Intro Video (3:15)"
                    className="rounded-xl"
                  />
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* H. Clean Brand Footer (#C86442 Terracotta Bar) */}
      <Footer />
    </div>
  );
}
