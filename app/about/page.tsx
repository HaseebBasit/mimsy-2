"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, ChevronRight, HeartHandshake, Layers, Sparkles, X } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { MediaPlaceholder } from "@/components/MediaPlaceholder";

const STORY_PILLARS = [
  {
    title: "From Handcrafted Orders to Online Teaching",
    body: "After years of making physical crochet pieces and helping students over messages, I built MIMSY so anyone can learn step by step from home.",
    icon: Sparkles,
  },
  {
    title: "Why Beginner & Advanced Tiers Matter",
    body: "Every maker learns differently. That’s why our projects offer both a Beginner-Friendly version and an Advanced version with complex stitch textures.",
    icon: Layers,
  },
  {
    title: "Live 1-on-1 Help Anywhere",
    body: "Stuck on a tricky row or magic ring? Book a private Google Meet or Zoom slot synced to your timezone for real-time stitch troubleshooting.",
    icon: HeartHandshake,
  },
];

const COMMUNITY_PROJECTS = [
  "Student Project 1: Amigurumi Bunny",
  "Student Project 2: Granny Square Tote",
  "Student Project 3: Cozy Cardigan",
  "Student Project 4: Floral Coasters",
];

export default function AboutPage() {
  const [welcomeVideoOpen, setWelcomeVideoOpen] = useState(false);

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF6F2] text-[#231915]">
      <Navbar />

      <main className="flex-1">
        {/* A. Breadcrumb Bar */}
        <div className="w-full bg-[#FAF6F2] border-b border-[#EFE4DD]">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5">
            <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-sm">
              <Link
                href="/"
                className="font-medium text-[#C86442] hover:text-[#B25333] transition-colors"
              >
                Home
              </Link>
              <ChevronRight className="w-4 h-4 text-[#8A7B74]" aria-hidden="true" />
              <span className="text-[#5E504A] font-medium">About Mimsy</span>
            </nav>
          </div>
        </div>

        {/* B. Section 1: Founder Hero Split (#F4E7E0 Full-Bleed Container) */}
        <section className="w-full bg-[#F4E7E0] border-b border-[#EBD7CC]">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16">
            <div className="grid grid-cols-1 lg:grid-cols-[55fr_45fr] items-center gap-10">
              {/* Left Column (55%) */}
              <div>
                <h1 className="font-serif font-bold text-3xl md:text-5xl text-[#231915] leading-tight">
                  Sharing Handcrafted Crochet with Makers Everywhere.
                </h1>

                <p className="mt-5 text-[#5E504A] text-base md:text-lg leading-relaxed">
                  Hi, I’m Mimsy! My goal is to make crochet feel approachable, relaxing, and
                  rewarding—whether you are holding a hook for the very first time or shaping
                  detailed garments.
                </p>

                {/* Founder Pull-Quote Box */}
                <blockquote className="bg-[#FAF6F2] border-l-4 border-[#C86442] rounded-r-xl p-4 my-6">
                  <p className="italic text-[#231915] text-sm sm:text-base leading-relaxed">
                    &ldquo;Crochet isn’t just about following rows—it’s a slow, creative craft you
                    can carry with you anywhere in the world.&rdquo;
                  </p>
                  <footer className="mt-2 text-xs sm:text-sm font-bold text-[#9E472A]">
                    — Mimsy, Founder
                  </footer>
                </blockquote>

                {/* Action Buttons Row */}
                <div className="flex flex-wrap items-center gap-4">
                  <Link
                    href="/courses"
                    className="inline-flex items-center justify-center rounded-lg bg-[#C86442] hover:bg-[#B25333] text-white font-bold text-sm md:text-base px-6 py-3.5 shadow-sm transition-colors"
                  >
                    Explore Courses
                  </Link>
                  <Link
                    href="/patterns"
                    className="inline-flex items-center justify-center rounded-lg bg-[#FAF6F2] border border-[#D9C5B9] hover:border-[#C86442] text-[#231915] hover:text-[#C86442] font-bold text-sm md:text-base px-6 py-3.5 transition-colors"
                  >
                    Browse Patterns
                  </Link>
                </div>
              </div>

              {/* Right Column (45%) */}
              <div>
                <MediaPlaceholder
                  type="portrait"
                  aspectClassName="aspect-[4/4.3]"
                  label="Founder Studio Portrait Placeholder"
                  className="rounded-2xl shadow-card"
                />
              </div>
            </div>
          </div>
        </section>

        {/* C. Section 2: Welcome Video & Three-Pillar Story Grid (#FAF6F2 Background) */}
        <section className="w-full bg-[#FAF6F2]">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* Left Card: Welcome Video */}
              <div className="lg:col-span-6 bg-white border border-[#EFE4DD] rounded-2xl p-5 shadow-sm">
                <h2 className="font-serif font-bold text-xl text-[#231915] mb-3">
                  Welcome to MIMSY: My Story &amp; Vision
                </h2>

                <button
                  type="button"
                  onClick={() => setWelcomeVideoOpen(true)}
                  className="w-full text-left block group focus:outline-none"
                  aria-label="Play Founder Welcome Video"
                >
                  <MediaPlaceholder
                    type="video"
                    aspectClassName="aspect-video"
                    showPlayButton
                    playButtonVariant="terracotta"
                    durationBadge="Video Tour • 3:15"
                    label="Founder Welcome Video (Unlisted YouTube Embed)"
                    className="rounded-xl transition-transform duration-200 group-hover:scale-[1.01]"
                  />
                </button>

                <p className="mt-4 text-sm text-[#5E504A] leading-relaxed">
                  Take a quick look inside my studio and see how our beginner-to-advanced patterns
                  and live 1-on-1 sessions work.
                </p>
              </div>

              {/* Right Column: 3 Stacked Story Cards */}
              <div className="lg:col-span-6 space-y-4">
                {STORY_PILLARS.map((pillar) => {
                  const Icon = pillar.icon;
                  return (
                    <article
                      key={pillar.title}
                      className="bg-white border border-[#EFE4DD] rounded-2xl p-5 shadow-card flex items-start gap-4"
                    >
                      <div
                        className="w-10 h-10 rounded-xl bg-[#F7E3DC] text-[#C86442] flex items-center justify-center shrink-0 mt-0.5"
                        aria-hidden="true"
                      >
                        <Icon className="w-5 h-5" />
                      </div>
                      <div>
                        <h3 className="font-serif font-bold text-lg text-[#231915] leading-snug">
                          {pillar.title}
                        </h3>
                        <p className="mt-1.5 text-sm text-[#5E504A] leading-relaxed">
                          {pillar.body}
                        </p>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* D. Section 3: Student Community Gallery */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pb-16 text-center">
          <div className="max-w-2xl mx-auto">
            <h2 className="font-serif font-bold text-2xl sm:text-3xl text-[#231915]">
              Student Community Gallery
            </h2>
            <p className="mt-2 text-sm sm:text-base text-[#5E504A]">
              Finished plushies, wallets, and cardigans made by students using Mimsy patterns and
              classes.
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
            {COMMUNITY_PROJECTS.map((projectLabel) => (
              <MediaPlaceholder
                key={projectLabel}
                type="image"
                aspectClassName="aspect-square"
                compact
                label={projectLabel}
                className="rounded-2xl shadow-card"
              />
            ))}
          </div>

          <p className="mt-6 text-sm text-[#5E504A]">
            Share your finished project on Instagram using{" "}
            <span className="text-[#C86442] font-medium">#MimsyStitchers</span>
          </p>
        </section>
      </main>

      {/* E. Brand Footer (#C86442 Terracotta Bar) */}
      <Footer />

      {/* Welcome Video Modal Preview */}
      {welcomeVideoOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#231915]/60 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="welcome-video-modal-title"
          onClick={() => setWelcomeVideoOpen(false)}
        >
          <div
            className="w-full max-w-3xl bg-[#FAF6F2] border border-[#E5CFC2] rounded-2xl p-5 sm:p-7 shadow-xl relative animate-modal-pop"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setWelcomeVideoOpen(false)}
              aria-label="Close welcome video preview"
              className="absolute top-4 right-4 p-2 rounded-lg text-[#5E504A] hover:text-[#231915] hover:bg-[#EFE4DD] transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <h3
              id="welcome-video-modal-title"
              className="font-serif font-bold text-2xl text-[#231915] pr-10"
            >
              Welcome to MIMSY: My Story &amp; Vision
            </h3>
            <p className="mt-1 text-sm text-[#5E504A]">
              Studio tour &amp; walkthrough of our patterns, video lessons, and 1-on-1 stitch help.
            </p>

            <div className="mt-4 bg-white border border-[#EFE4DD] rounded-2xl p-2 shadow-sm">
              <MediaPlaceholder
                type="video"
                aspectClassName="aspect-video"
                showPlayButton
                playButtonVariant="terracotta"
                durationBadge="Video Tour • 3:15"
                label="Founder Welcome Video (Unlisted YouTube Embed)"
                className="rounded-xl"
              />
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
              <Link
                href="/free-resources"
                onClick={() => setWelcomeVideoOpen(false)}
                className="text-sm font-bold text-[#5E504A] hover:text-[#C86442] transition-colors"
              >
                Start with Free Patterns &amp; Guides →
              </Link>
              <Link
                href="/courses#live-coaching"
                onClick={() => setWelcomeVideoOpen(false)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#C86442] hover:bg-[#B25333] text-white font-bold text-sm px-4 py-2.5 transition-colors"
              >
                Book a 1-on-1 Session
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
