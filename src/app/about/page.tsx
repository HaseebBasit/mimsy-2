"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  ChevronRight,
  HeartHandshake,
  Layers,
  Scissors,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { MediaPlaceholder } from "@/components/MediaPlaceholder";
import { fetchPublicResourcesApi } from "@/lib/api";
import type { LmsTutorialVideoConfig } from "@/data/adminSettings";

const STORY_PILLARS = [
  {
    title: "From Handcrafted Orders to Online Teaching",
    body: "After years of making physical crochet pieces and helping students over messages, I built MIMSY so anyone can learn step by step from home.",
    icon: Scissors,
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

const COMMUNITY_HIGHLIGHTS = [
  {
    title: "Amigurumi Plushies",
    note: "Beginner & sculpted heirloom bunnies with step-by-step shaping",
  },
  {
    title: "Everyday Totes & Wallets",
    note: "Sturdy cotton stitches with clean borders and button flaps",
  },
  {
    title: "Textured Cardigans",
    note: "Custom fit swatches, raglan yokes, and cozy ribbing",
  },
  {
    title: "Floral Coasters & Home",
    note: "Quick weekend projects to master magic rings and picot trims",
  },
];

export default function AboutPage() {
  const [lmsTutorialVideo, setLmsTutorialVideo] =
    useState<LmsTutorialVideoConfig | null>(null);

  useEffect(() => {
    let active = true;
    fetchPublicResourcesApi().then((res) => {
      if (active && res.lmsTutorialVideo?.youtubeId) {
        setLmsTutorialVideo(res.lmsTutorialVideo);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF6F2] text-[#231915]">
      <Navbar />

      <main id="main-content" tabIndex={-1} className="flex-1 focus:outline-none">
        {/* A. Breadcrumb Bar */}
        <div className="w-full bg-[#FAF6F2] border-b border-[#EFE4DD]">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5">
            <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-sm">
              <Link
                href="/"
                className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] px-1 font-medium text-[#9E4427] hover:text-[#85381F] transition-colors"
              >
                Home
              </Link>
              <ChevronRight className="w-4 h-4 text-[#6E5E57]" aria-hidden="true" />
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
                  <footer className="mt-2 text-xs sm:text-sm font-bold text-[#9E4427]">
                    — Mimsy, Founder
                  </footer>
                </blockquote>

                {/* Action Buttons Row */}
                <div className="flex flex-wrap items-center gap-4">
                  <Link
                    href="/courses"
                    className="inline-flex items-center justify-center min-h-[44px] rounded-lg bg-[#9E4427] hover:bg-[#85381F] text-white font-bold text-sm md:text-base px-6 py-3.5 shadow-sm transition-colors"
                  >
                    Explore Courses
                  </Link>
                  <Link
                    href="/patterns"
                    className="inline-flex items-center justify-center min-h-[44px] rounded-lg bg-[#FAF6F2] border border-[#D9C5B9] hover:border-[#9E4427] text-[#231915] hover:text-[#9E4427] font-bold text-sm md:text-base px-6 py-3.5 transition-colors"
                  >
                    Browse Patterns
                  </Link>
                </div>
              </div>

              {/* Right Column (45%) */}
              <div>
                <Image
                  src="/images/hero-crochet.jpg"
                  alt="Handmade crochet work in the Mimsy studio"
                  width={1200}
                  height={675}
                  sizes="(max-width: 1024px) 100vw, 45vw"
                  loading="lazy"
                  className="w-full h-auto rounded-2xl object-cover shadow-card border border-[#EBD7CC]"
                />
              </div>
            </div>
          </div>
        </section>

        {/* C. Section 2: Studio Story & Three-Pillar Grid (#FAF6F2 Background) */}
        <section className="w-full bg-[#FAF6F2]">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* Left Card: Live Studio Walkthrough (if configured) or Studio Vision */}
              <div className="lg:col-span-6 bg-white border border-[#EFE4DD] rounded-2xl p-5 sm:p-6 shadow-sm">
                <h2 className="font-serif font-bold text-xl text-[#231915] mb-3">
                  Welcome to MIMSY: My Story &amp; Vision
                </h2>

                {lmsTutorialVideo?.youtubeId ? (
                  <MediaPlaceholder
                    type="video"
                    youtubeId={lmsTutorialVideo.youtubeId}
                    aspectClassName="aspect-video"
                    label={lmsTutorialVideo.title || "Mimsy Studio Tour"}
                    className="rounded-xl"
                  />
                ) : (
                  <div className="rounded-xl bg-[#F4E7E0] border border-[#EBD7CC] p-5 space-y-3">
                    <p className="text-xs font-bold uppercase tracking-wider text-[#9E4427]">
                      Crafted With Care
                    </p>
                    <p className="text-sm text-[#231915] leading-relaxed">
                      Every pattern at MIMSY is written row by row with clear stitch counts,
                      paired with unlisted HD video walkthroughs and optional 1-on-1 live
                      coaching whenever you want feedback on tension or shaping.
                    </p>
                    <div className="pt-1 flex flex-wrap gap-3">
                      <Link
                        href="/free-resources"
                        className="inline-flex items-center gap-1.5 min-h-[44px] text-sm font-bold text-[#9E4427] hover:underline"
                      >
                        Start with Free Guides
                        <ArrowRight className="w-4 h-4" aria-hidden="true" />
                      </Link>
                      <Link
                        href="/courses#live-coaching"
                        className="inline-flex items-center gap-1.5 min-h-[44px] text-sm font-bold text-[#4D5E46] hover:underline"
                      >
                        Book 1-on-1 Coaching
                        <ArrowRight className="w-4 h-4" aria-hidden="true" />
                      </Link>
                    </div>
                  </div>
                )}

                <p className="mt-4 text-sm text-[#5E504A] leading-relaxed">
                  Take a look inside our studio approach to beginner-to-advanced patterns
                  and live 1-on-1 sessions.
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
                        className="w-10 h-10 rounded-xl bg-[#F7E3DC] text-[#9E4427] flex items-center justify-center shrink-0 mt-0.5"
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

        {/* D. Section 3: What Makers Stitch With Mimsy */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pb-16 text-center">
          <div className="max-w-2xl mx-auto">
            <h2 className="font-serif font-bold text-2xl sm:text-3xl text-[#231915]">
              What Makers Stitch With Mimsy
            </h2>
            <p className="mt-2 text-sm sm:text-base text-[#5E504A]">
              Finished plushies, wallets, and cardigans made by students using Mimsy patterns and
              classes.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-6 text-left">
            {COMMUNITY_HIGHLIGHTS.map((item) => (
              <article
                key={item.title}
                className="bg-white border border-[#EFE4DD] rounded-2xl p-5 shadow-card flex flex-col justify-between gap-2"
              >
                <div className="w-9 h-9 rounded-xl bg-[#F4E7E0] text-[#9E4427] flex items-center justify-center">
                  <Scissors className="w-4 h-4" aria-hidden="true" />
                </div>
                <h3 className="font-serif font-bold text-base text-[#231915] mt-1">
                  {item.title}
                </h3>
                <p className="text-xs sm:text-sm text-[#5E504A] leading-relaxed">
                  {item.note}
                </p>
              </article>
            ))}
          </div>

          <p className="mt-6 text-sm text-[#5E504A]">
            Share your finished project on Instagram using{" "}
            <span className="text-[#9E4427] font-bold">#MimsyStitchers</span>
          </p>
        </section>
      </main>

      {/* E. Brand Footer */}
      <Footer />
    </div>
  );
}
