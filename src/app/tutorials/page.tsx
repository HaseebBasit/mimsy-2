"use client";
/* eslint-disable @next/next/no-img-element */

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Bookmark, Play, RotateCcw } from "lucide-react";
import { PageHero } from "@/components/PageHero";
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
    <div className="min-h-screen flex flex-col bg-white text-[#240A12]">
      <main id="main-content" tabIndex={-1} className="flex-1 focus:outline-none">
        <PageHero title="One stitch. One short video." lead="Free lessons, no account needed. Bookmark the ones you want to practise." bg="#BCDDF5" color="#240A12" sticker="rabbit">
          <form role="search" onSubmit={(e) => e.preventDefault()} className="max-w-[520px] rounded-[30px] bg-white p-[18px]">
            <label htmlFor="tutorial-search" className="block mb-[7px] text-[14px] font-bold">Search tutorials</label>
            <div className="flex gap-2.5">
              <input id="tutorial-search" type="search" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder="Try magic ring" className="flex-1 min-w-0 min-h-[48px] rounded-[20px] border border-[#D9B5A5] bg-white px-3.5 text-[16px]" />
              <button type="submit" className="m-btn m-btn-cocoa">Search</button>
            </div>
          </form>
        </PageHero>

        <section className="m-wrap pt-[clamp(32px,3.6vw,52px)] pb-[clamp(64px,7vw,100px)]">
          {topicTabs.length > 1 && (
            <div role="tablist" aria-label="Filter tutorials" className="flex flex-wrap gap-2 mb-8">
              {topicTabs.map((tab) => {
                const on = activeTopic === tab;
                return (
                  <button key={tab} type="button" role="tab" aria-selected={on} onClick={() => setActiveTopic(tab)}
                    className={`min-h-[46px] px-[18px] rounded-full text-[16px] font-bold border transition-colors ${on ? "bg-[#B5132F] border-[#B5132F] text-white" : "bg-white border-[#F2DACD] hover:border-[#B5132F]"}`}>
                    {tab === "All Tutorials" ? "All" : tab}
                  </button>
                );
              })}
            </div>
          )}

          {isLoading ? (
            <div className="grid gap-6" style={{ gridTemplateColumns: "repeat(auto-fill,minmax(min(100%,300px),1fr))" }} aria-busy="true">
              {[1, 2, 3].map((n) => (<div key={n} className="h-[320px] rounded-[26px] bg-[#FDEDE2] animate-pulse" />))}
            </div>
          ) : filteredTutorials.length === 0 ? (
            <div className="bg-[#FDEDE2] rounded-[30px] p-12 text-center flex flex-col items-center gap-4">
              <h2 className="m-h3">{tutorials.length === 0 ? "New lessons are being filmed" : "No lessons match that search"}</h2>
              {tutorials.length > 0 && <button type="button" onClick={() => { setSearchQuery(""); setActiveTopic("All Tutorials"); }} className="m-btn m-btn-clay"><RotateCcw className="w-4 h-4" aria-hidden="true" />Show all</button>}
            </div>
          ) : (
            <div className="grid gap-6" style={{ gridTemplateColumns: "repeat(auto-fill,minmax(min(100%,300px),1fr))" }}>
              {filteredTutorials.map((t, i) => {
                const marked = bookmarkedIds.includes(t.id);
                return (
                  <article key={t.id} className="m-lift relative flex flex-col bg-white rounded-[30px] overflow-hidden border border-[#F2DACD]">
                    <button type="button" onClick={() => setActiveTutorial(t)} className="relative block text-left overflow-hidden" aria-label={`Play ${t.title}`}>
                      <img src={t.youtubeId ? `https://img.youtube.com/vi/${t.youtubeId}/hqdefault.jpg` : FALLBACK[i % FALLBACK.length]} alt="" className="m-zoom block w-full aspect-[16/10] object-cover" />
                      <span className="absolute inset-0 m-auto w-[60px] h-[60px] rounded-full bg-white flex items-center justify-center"><Play className="w-6 h-6 text-[#B5132F] ml-1" aria-hidden="true" /></span>
                      <span className="m-tag bg-white absolute right-3 bottom-3">{t.duration}</span>
                    </button>
                    <div className="flex items-center justify-between gap-3 px-5 py-4">
                      <div>
                        <h3 className="m-0 !font-sans text-[18px] !font-bold leading-[1.35]">{t.title}</h3>
                        <p className="m-0 mt-1 text-[15px] text-[#6B474F]">{t.skillLevel}</p>
                      </div>
                      <button type="button" onClick={() => toggleBookmark(t.id)} aria-pressed={marked} aria-label={marked ? `Remove bookmark: ${t.title}` : `Bookmark: ${t.title}`}
                        className={`flex-none w-[46px] h-[46px] rounded-full ${marked ? "bg-[#F8CDB5]" : "bg-white border border-[#F2DACD]"} flex items-center justify-center`}>
                        <Bookmark className={`w-5 h-5 text-[#B5132F] ${marked ? "fill-[#B5132F]" : ""}`} aria-hidden="true" />
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        <section className="bg-[#F8CDB5]">
          <div className="m-wrap py-[clamp(56px,5.6vw,80px)] flex flex-wrap items-center gap-x-16 gap-y-10">
            <div className="flex-[1.2_1_460px] min-w-0">
              {lmsTutorialVideo?.youtubeId ? (
                <MediaPlaceholder type="video" youtubeId={lmsTutorialVideo.youtubeId} aspectClassName="aspect-video" label={lmsTutorialVideo.title || "Student portal walkthrough"} className="rounded-[40px] overflow-hidden border-[14px] border-[#240A12]" />
              ) : (
                <div className="bg-white rounded-[40px] border-[14px] border-[#240A12] p-6 flex flex-col gap-4">
                  <div className="flex items-center justify-between"><span className="text-[17px] font-semibold">Lace border shawl</span><span className="text-[15px] text-[#6B474F]">Row 6 of 10</span></div>
                  <img src="/design/chart-dark.svg" alt="Stitch tracker" className="block w-full rounded-[20px] bg-[#FDEDE2]" />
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

      <Footer />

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
