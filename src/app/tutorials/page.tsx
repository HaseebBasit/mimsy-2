"use client";
/* eslint-disable @next/next/no-img-element */

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Bookmark, Clock, Play, RotateCcw, Search } from "lucide-react";
import { Scallop } from "@/components/Scallop";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { MediaPlaceholder } from "@/components/MediaPlaceholder";
import { TutorialPlayerModal } from "@/components/TutorialPlayerModal";
import type { TutorialItem } from "@/data/tutorials";
import type { LmsTutorialVideoConfig } from "@/data/adminSettings";
import {
  fetchPublicResourcesApi,
  type PublicStitchVideoRecord,
} from "@/lib/api";

function mapVideoToTutorialItem(vid: PublicStitchVideoRecord): TutorialItem {
  return {
    id: vid.id,
    title: vid.title,
    topic: "Foundation Stitches",
    skillLevel: vid.skillLevel.toLowerCase().includes("inter")
      ? "Intermediate"
      : "Beginner",
    duration: vid.durationLabel || "Video Guide",
    viewsLabel: "HD Video Lesson",
    instructor: "Mimsy",
    thumbnailLabel: vid.title,
    description:
      vid.description || "Step-by-step crochet tutorial taught by Mimsy.",
    chapters: vid.timestamps || [],
    youtubeId: vid.youtubeId || undefined,
  };
}

export default function TutorialsPage() {
  const [tutorials, setTutorials] = useState<TutorialItem[]>([]);
  const [lmsTutorialVideo, setLmsTutorialVideo] =
    useState<LmsTutorialVideoConfig | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTopic, setActiveTopic] = useState<string>("All Tutorials");
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTutorial, setActiveTutorial] = useState<TutorialItem | null>(null);
  const [bookmarkedIds, setBookmarkedIds] = useState<string[]>([]);

  useEffect(() => {
    let active = true;
    fetchPublicResourcesApi().then((res) => {
      if (!active) return;
      setLmsTutorialVideo(res.lmsTutorialVideo);
      setTutorials(res.stitchVideos.map(mapVideoToTutorialItem));
      setIsLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  const topicTabs = useMemo(() => {
    const distinct = Array.from(new Set(tutorials.map((t) => t.topic)));
    return ["All Tutorials", ...distinct];
  }, [tutorials]);

  const filteredTutorials = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return tutorials.filter((tutorial) => {
      if (activeTopic !== "All Tutorials" && tutorial.topic !== activeTopic) {
        return false;
      }
      if (query) {
        const haystack =
          `${tutorial.title} ${tutorial.description} ${tutorial.topic} ${tutorial.skillLevel}`.toLowerCase();
        if (!haystack.includes(query)) return false;
      }
      return true;
    });
  }, [tutorials, activeTopic, searchQuery]);

  const toggleBookmark = (id: string) => {
    setBookmarkedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const FALLBACK = ["/design/hands.jpg", "/design/doily.jpg", "/design/shell.jpg", "/design/coasters.jpg", "/design/cardigan.jpg", "/design/shawl.jpg"];

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#261A17]">
      <Navbar />
      <main id="main-content" tabIndex={-1} className="flex-1 focus:outline-none">
        <section className="relative overflow-hidden bg-[#B54E30]">
          <img src="/design/doily-dark.svg" alt="" aria-hidden="true" className="m-spin absolute max-w-none pointer-events-none w-[900px] left-[-420px] bottom-[-500px] opacity-15" />
          <div className="m-wrap relative pt-16 pb-20 flex flex-wrap items-center gap-x-16 gap-y-12">
            <div className="m-reveal flex flex-col gap-6 flex-[1.2_1_460px] min-w-0">
              <h1 className="m-h1 !text-white">One stitch. One short video.</h1>
              <p className="m-lead text-white max-w-[520px]">Free lessons, no account needed. Bookmark the ones you want to practise.</p>
              <form role="search" onSubmit={(e) => e.preventDefault()} className="flex flex-wrap gap-3 max-w-[600px]">
                <label htmlFor="tutorial-search" className="sr-only">Search tutorials</label>
                <div className="relative flex-[1_1_300px]">
                  <Search className="w-5 h-5 text-[#6E5B53] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
                  <input id="tutorial-search" type="search" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder="Try magic ring" className="w-full min-h-[56px] rounded border border-white bg-white pl-12 pr-4 text-base focus-visible:outline-none" />
                </div>
                <button type="submit" className="m-btn m-btn-cocoa m-btn-lg">Search</button>
              </form>
            </div>
            <div className="flex-[1_1_340px] min-w-0 flex justify-center">
              <img src="/design/doily.jpg" alt="A coral doily" className="m-spin w-[min(100%,420px)] aspect-square rounded-full object-cover border-8 border-white/30" style={{ animationDuration: "120s" }} />
            </div>
          </div>
        </section>
        <Scallop top="#B54E30" bottom="#FFFFFF" />

        <section className="m-wrap pt-14 pb-20">
          {topicTabs.length > 1 && (
            <div role="tablist" aria-label="Filter tutorials" className="flex flex-wrap gap-2 mb-8">
              {topicTabs.map((tab) => {
                const on = activeTopic === tab;
                return (
                  <button key={tab} type="button" role="tab" aria-selected={on} onClick={() => setActiveTopic(tab)}
                    className={`min-h-[44px] px-5 rounded-full text-[15px] font-semibold border transition-colors ${on ? "bg-[#B54E30] border-[#B54E30] text-white" : "bg-white border-[#CDB8AC] hover:border-[#B54E30]"}`}>
                    {tab === "All Tutorials" ? "All" : tab}
                  </button>
                );
              })}
            </div>
          )}

          {isLoading ? (
            <div className="grid gap-6" style={{ gridTemplateColumns: "repeat(auto-fill,minmax(min(100%,300px),1fr))" }} aria-busy="true">
              {[1, 2, 3].map((n) => (<div key={n} className="h-[320px] rounded-lg bg-[#FBF4EE] animate-pulse" />))}
            </div>
          ) : filteredTutorials.length === 0 ? (
            <div className="bg-[#FBF4EE] rounded-[10px] p-12 text-center flex flex-col items-center gap-4">
              <h2 className="m-h3">{tutorials.length === 0 ? "New lessons are being filmed" : "No lessons match that search"}</h2>
              {tutorials.length > 0 && <button type="button" onClick={() => { setSearchQuery(""); setActiveTopic("All Tutorials"); }} className="m-btn m-btn-clay"><RotateCcw className="w-4 h-4" aria-hidden="true" />Show all</button>}
            </div>
          ) : (
            <div className="grid gap-6" style={{ gridTemplateColumns: "repeat(auto-fill,minmax(min(100%,300px),1fr))" }}>
              {filteredTutorials.map((t, i) => {
                const marked = bookmarkedIds.includes(t.id);
                return (
                  <article key={t.id} className="m-lift relative flex flex-col bg-white rounded-lg overflow-hidden border border-[#EADCD2]">
                    <button type="button" onClick={() => setActiveTutorial(t)} className="relative block text-left" aria-label={`Play ${t.title}`}>
                      <img src={t.youtubeId ? `https://img.youtube.com/vi/${t.youtubeId}/hqdefault.jpg` : FALLBACK[i % FALLBACK.length]} alt="" className="block w-full aspect-video object-cover" />
                      <span className="absolute inset-0 m-auto w-16 h-16 rounded-full bg-white/90 flex items-center justify-center"><Play className="w-6 h-6 text-[#B54E30] ml-1" aria-hidden="true" /></span>
                      <span className="m-tag bg-white absolute left-3 bottom-3"><Clock className="w-4 h-4" aria-hidden="true" />{t.duration}</span>
                    </button>
                    <div className="flex items-start justify-between gap-3 p-5">
                      <div>
                        <h3 className="m-serif m-0 text-[22px] leading-[1.25]">{t.title}</h3>
                        <p className="m-0 mt-1 text-[15px] text-[#6E5B53]">{t.skillLevel}</p>
                      </div>
                      <button type="button" onClick={() => toggleBookmark(t.id)} aria-pressed={marked} aria-label={marked ? `Remove bookmark: ${t.title}` : `Bookmark: ${t.title}`}
                        className="flex-none w-11 h-11 rounded-full border border-[#EADCD2] bg-white flex items-center justify-center">
                        <Bookmark className={`w-5 h-5 text-[#B54E30] ${marked ? "fill-[#B54E30]" : ""}`} aria-hidden="true" />
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        <Scallop top="#FFFFFF" bottom="#F8CDB5" />
        <section className="bg-[#F8CDB5]">
          <div className="m-wrap pt-16 pb-20 flex flex-wrap items-center gap-x-16 gap-y-10">
            <div className="flex-[1.2_1_460px] min-w-0">
              {lmsTutorialVideo?.youtubeId ? (
                <MediaPlaceholder type="video" youtubeId={lmsTutorialVideo.youtubeId} aspectClassName="aspect-video" label={lmsTutorialVideo.title || "Student portal walkthrough"} className="rounded-[10px] overflow-hidden border-8 border-white" />
              ) : (
                <div className="bg-white rounded-[10px] p-6 flex flex-col gap-4 shadow-[0_30px_60px_rgba(58,36,29,.18)]">
                  <div className="flex items-center justify-between"><span className="text-[17px] font-semibold">Lace border shawl</span><span className="text-[15px] text-[#6E5B53]">Row 6 of 10</span></div>
                  <img src="/design/chart-dark.svg" alt="Stitch tracker" className="block w-full max-w-[380px] mx-auto" />
                  <div className="flex gap-3 justify-end"><span className="m-btn m-btn-outline m-btn-sm">Previous</span><span className="m-btn m-btn-clay m-btn-sm">Row done</span></div>
                </div>
              )}
            </div>
            <div className="flex-[1_1_380px] min-w-0 flex flex-col gap-5">
              <h2 className="m-h2">{lmsTutorialVideo?.title || "LMS platform walkthrough"}</h2>
              <p className="m-lead">{lmsTutorialVideo?.description || "A short tour of your student portal: where your patterns live, how the stitch tracker works and how to join a live class."}</p>
              <div><Link href="/signup" className="m-btn m-btn-cocoa m-btn-lg">Create a free account</Link></div>
            </div>
          </div>
        </section>
      </main>

      <Footer above="#F8CDB5" />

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
