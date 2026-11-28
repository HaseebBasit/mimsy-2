"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Bookmark, ChevronRight, RotateCcw, Search } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { MediaPlaceholder } from "@/components/MediaPlaceholder";
import { TutorialPlayerModal } from "@/components/TutorialPlayerModal";
import {
  TUTORIAL_TOPICS,
  TutorialItem,
  TUTORIALS,
  TutorialTopicCategory,
} from "@/data/tutorials";

export default function TutorialsPage() {
  const [activeTopic, setActiveTopic] = useState<TutorialTopicCategory>("All Tutorials");
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTutorial, setActiveTutorial] = useState<TutorialItem | null>(null);
  const [bookmarkedIds, setBookmarkedIds] = useState<string[]>([]);

  const filteredTutorials = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return TUTORIALS.filter((tutorial) => {
      if (activeTopic !== "All Tutorials" && tutorial.topic !== activeTopic) {
        return false;
      }
      if (query) {
        const haystack = `${tutorial.title} ${tutorial.description} ${tutorial.topic} ${tutorial.skillLevel}`.toLowerCase();
        if (!haystack.includes(query)) return false;
      }
      return true;
    });
  }, [activeTopic, searchQuery]);

  const toggleBookmark = (id: string) => {
    setBookmarkedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF6F2] text-[#231915]">
      <Navbar />

      <main className="flex-1">
        {/* A. Header & Breadcrumbs */}
        <section className="w-full bg-[#FAF6F2] border-b border-[#EFE4DD]">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-10 md:pt-10 md:pb-12">
            <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-sm">
              <Link
                href="/"
                className="font-medium text-[#C86442] hover:text-[#B25333] transition-colors"
              >
                Home
              </Link>
              <ChevronRight className="w-4 h-4 text-[#8A7B74]" aria-hidden="true" />
              <span className="text-[#5E504A] font-medium">Tutorials</span>
            </nav>

            <h1 className="mt-4 font-serif font-bold text-3xl sm:text-4xl md:text-5xl text-[#231915] leading-tight">
              Step-by-Step Crochet Video Tutorials
            </h1>
            <p className="mt-3 text-base md:text-lg text-[#5E504A] leading-relaxed max-w-2xl">
              Learn essential stitches and fix common crochet mistakes with clear, close-up video
              guides from Mimsy.
            </p>
          </div>
        </section>

        {/* B. Topic Filter Pills, Search Bar & C. 3x2 Tutorial Video Cards Grid */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 md:py-14">
          {/* Interactive Topic Filter Pills & Search Bar */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div
              role="tablist"
              aria-label="Filter tutorials by topic"
              className="flex flex-wrap items-center gap-2"
            >
              {TUTORIAL_TOPICS.map((topic) => {
                const isActive = activeTopic === topic;
                return (
                  <button
                    key={topic}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveTopic(topic)}
                    className={`px-3.5 py-2 rounded-xl text-sm transition-colors ${
                      isActive
                        ? "bg-[#C86442] text-white font-medium shadow-sm"
                        : "bg-white border border-[#EFE4DD] text-[#5E504A] hover:border-[#C86442] hover:text-[#231915] font-medium"
                    }`}
                  >
                    {topic}
                  </button>
                );
              })}
            </div>

            <div className="relative w-full md:w-72 shrink-0">
              <Search
                className="w-4 h-4 text-[#5E504A] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search tutorials by stitch or topic..."
                aria-label="Search tutorials by stitch or topic"
                className="w-full bg-white border border-[#E5D8D0] focus:border-[#C86442] focus:outline-none focus:ring-2 focus:ring-[#C86442]/15 rounded-lg pl-10 pr-4 py-2 text-sm text-[#231915] placeholder:text-[#8A7B74] transition-colors"
              />
            </div>
          </div>

          {/* 3x2 Tutorial Video Cards Grid */}
          {filteredTutorials.length === 0 ? (
            <div className="mt-8 bg-white border border-[#EFE4DD] rounded-2xl p-10 text-center shadow-card">
              <h2 className="font-serif font-bold text-2xl text-[#231915]">
                No tutorials match that search
              </h2>
              <p className="mt-2 text-sm text-[#5E504A]">
                Try clearing your search or switching back to All Tutorials.
              </p>
              <button
                type="button"
                onClick={() => {
                  setActiveTopic("All Tutorials");
                  setSearchQuery("");
                }}
                className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[#C86442] hover:bg-[#B25333] text-white font-bold text-sm px-5 py-2.5 transition-colors"
              >
                <RotateCcw className="w-4 h-4" aria-hidden="true" />
                Show All Tutorials
              </button>
            </div>
          ) : (
            <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
              {filteredTutorials.map((tutorial) => {
                const isBookmarked = bookmarkedIds.includes(tutorial.id);
                return (
                  <article
                    key={tutorial.id}
                    className="flex flex-col h-full bg-white border border-[#EFE4DD] rounded-2xl p-4 shadow-[0_4px_20px_rgba(35,25,21,0.04)] transition-all duration-300 ease-out hover:-translate-y-1 hover:shadow-[0_10px_28px_rgba(200,100,66,0.10)] group"
                  >
                    <div className="flex-1">
                      <button
                        type="button"
                        onClick={() => setActiveTutorial(tutorial)}
                        className="w-full text-left block focus:outline-none"
                        aria-label={`Play tutorial: ${tutorial.title}`}
                      >
                        <MediaPlaceholder
                          type="video"
                          src={tutorial.src}
                          youtubeId={tutorial.youtubeId}
                          aspectClassName="aspect-[16/10]"
                          showPlayButton
                          playButtonVariant="dark"
                          durationBadge={tutorial.duration}
                          label={tutorial.thumbnailLabel}
                          className="rounded-xl transition-transform duration-200 group-hover:scale-[1.01]"
                        />
                      </button>

                      {/* Tags Row */}
                      <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                              tutorial.skillLevel === "Beginner"
                                ? "bg-[#DCE3D6] text-[#4D5E46]"
                                : "bg-[#F7E3DC] text-[#9E472A]"
                            }`}
                          >
                            {tutorial.skillLevel}
                          </span>
                          <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-[#EFE4DD] text-[#5E504A]">
                            Free Tutorial
                          </span>
                        </div>

                        {isBookmarked && (
                          <span
                            className="inline-flex items-center gap-1 text-[11px] font-bold text-[#C86442]"
                            title="Bookmarked"
                          >
                            <Bookmark className="w-3.5 h-3.5 fill-[#C86442]" aria-hidden="true" />
                            Saved
                          </span>
                        )}
                      </div>

                      <h2 className="mt-3 font-serif font-bold text-xl text-[#231915] leading-snug">
                        <button
                          type="button"
                          onClick={() => setActiveTutorial(tutorial)}
                          className="text-left hover:text-[#C86442] transition-colors"
                        >
                          {tutorial.title}
                        </button>
                      </h2>

                      <p className="mt-2 text-sm text-[#5E504A] leading-relaxed">
                        {tutorial.description}
                      </p>
                    </div>

                    <div className="mt-auto pt-4 border-t border-[#EFE4DD] flex items-center justify-between gap-2 text-xs text-[#5E504A]">
                      <span>
                        Instructor: {tutorial.instructor} • {tutorial.viewsLabel}
                      </span>
                      <button
                        type="button"
                        onClick={() => setActiveTutorial(tutorial)}
                        className="font-bold text-[#C86442] hover:text-[#B25333] transition-colors shrink-0"
                      >
                        Watch →
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        {/* E. Bottom Conversion Strip (#F4E7E0) */}
        <section className="w-full bg-[#F4E7E0] border-t border-[#EBD7CC]">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 md:py-12">
            <div className="flex flex-col md:flex-row items-center justify-between gap-5 text-center md:text-left">
              <p className="font-serif font-bold text-xl sm:text-2xl text-[#231915] max-w-2xl">
                Ready to make a full project? Browse downloadable PDF patterns and step-by-step
                courses.
              </p>
              <Link
                href="/courses"
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#C86442] hover:bg-[#B25333] text-white font-bold text-sm sm:text-base px-6 py-3.5 shadow-sm transition-colors shrink-0"
              >
                Explore Full Courses
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </section>
      </main>

      <Footer />

      {/* D. Interactive Video Player Lightbox Modal */}
      <TutorialPlayerModal
        key={activeTutorial?.id ?? "closed"}
        tutorial={activeTutorial}
        isBookmarked={activeTutorial ? bookmarkedIds.includes(activeTutorial.id) : false}
        onToggleBookmark={toggleBookmark}
        onClose={() => setActiveTutorial(null)}
      />
    </div>
  );
}
