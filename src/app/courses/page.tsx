"use client";
/* eslint-disable @next/next/no-img-element */

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Bookmark, Check, FileText, MessageSquare, PlayCircle, Sparkles } from "lucide-react";
import { Scallop } from "@/components/Scallop";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { LiveSlotBooking } from "@/components/LiveSlotBooking";
import {
  COURSE_FILTER_TABS,
  CourseFilterCategory,
} from "@/data/courses";
import {
  claimFreeItemApi,
  fetchPublicCoursesApi,
  type PublicCourseRecord,
} from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { safeJsonLd, SITE_URL } from "@/lib/seo";


const FALLBACK_IMGS = ["/design/coasters.jpg", "/design/tote.jpg", "/design/rabbit.jpg", "/design/shawl.jpg", "/design/shell.jpg", "/design/hooks.jpg"];
const isFreeCourse = (c: PublicCourseRecord) => Boolean(c.isFree || Number(c.priceUSD) === 0);
const priceLabel = (c: PublicCourseRecord) =>
  isFreeCourse(c) ? "Free" : Number(c.pricePKR) > 0 ? `Rs ${Number(c.pricePKR).toLocaleString()} / ${c.priceUSD}` : `${c.priceUSD}`;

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

  const [sort, setSort] = useState<"new" | "low" | "high">("new");
  const sortedCourses = useMemo(() => {
    const list = [...filteredCourses];
    if (sort === "low") list.sort((x, y) => Number(x.priceUSD) - Number(y.priceUSD));
    if (sort === "high") list.sort((x, y) => Number(y.priceUSD) - Number(x.priceUSD));
    return list;
  }, [filteredCourses, sort]);
  const featured = courses[0];

  const renderAction = (course: PublicCourseRecord, cls: string) => {
    const enrolled = unlockedCourses.some((c) => c.slug === course.slug || c.id === course.id);
    if (enrolled) {
      return (
        <Link href={`/dashboard/courses/${encodeURIComponent(course.slug)}`} className="m-btn bg-[#E5EDE1] text-[#4E6248] border-[#E5EDE1]">
          <Check className="w-4 h-4" aria-hidden="true" />
          {isFreeCourse(course) ? "Start lesson" : "In your library"}
        </Link>
      );
    }
    return (
      <button type="button" disabled={claimingSlug === course.slug} onClick={() => void handleEnroll(course)} className={`${cls} disabled:opacity-60`}>
        {isFreeCourse(course) ? (<><PlayCircle className="w-4 h-4" aria-hidden="true" />{claimingSlug === course.slug ? "Opening..." : "Start free"}</>) : "Enroll now"}
      </button>
    );
  };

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
    <div className="min-h-screen flex flex-col bg-white text-[#261A17]">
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
        <section className="relative overflow-hidden bg-[#3A241D]">
          <img src="/design/doily-peach.svg" alt="" aria-hidden="true" className="m-spin absolute max-w-none pointer-events-none w-[900px] left-[-440px] top-[-260px] opacity-[.12]" />
          <div className="m-wrap relative pt-16 pb-20 flex flex-wrap items-center gap-x-16 gap-y-12">
            <div className="m-reveal flex flex-col gap-6 flex-[1_1_440px] min-w-0">
              <h1 className="m-h1 !text-white">Filmed over the shoulder</h1>
              <p className="m-lead text-[#EADCD2] max-w-[520px]">Video courses you can pause, slow down and ask questions under. Buy once, keep for good.</p>
              <div className="flex flex-wrap gap-x-6 gap-y-3 text-white text-[15px] font-semibold">
                {[[Bookmark, "Chapter markers"], [FileText, "Pattern PDFs included"], [MessageSquare, "Ask under any lesson"]].map(([Icon, t]) => { const I = Icon as typeof Bookmark; return (<span key={t as string} className="inline-flex items-center gap-2"><I className="w-[18px] h-[18px] text-[#F8CDB5]" aria-hidden="true" />{t as string}</span>); })}
              </div>
            </div>
            <div className="flex-[1_1_420px] min-w-0">
              <img src="/design/hands.jpg" alt="Hands crocheting" className="block w-full aspect-[4/3] object-cover rounded-[10px]" />
            </div>
          </div>
        </section>
        <Scallop top="#3A241D" bottom="#FFFFFF" />

        <section>
          <div className="m-wrap pt-14 pb-20">
            {featured && (
              <div className="flex flex-wrap bg-[#FBF4EE] rounded-[10px] overflow-hidden mb-14">
                <div className="relative flex-[1.4_1_440px] min-h-[380px]">
                  <img src={featured.thumbnailUrl || "/design/cardigan.jpg"} alt={featured.title} className="absolute inset-0 w-full h-full object-cover" />
                </div>
                <div className="flex-[1_1_340px] min-w-0 p-[clamp(24px,3vw,44px)] flex flex-col gap-4 justify-center">
                  <span className="m-tag bg-[#F8CDB5] self-start"><Sparkles className="w-4 h-4" aria-hidden="true" />New course</span>
                  <h2 className="m-h2">{featured.title}</h2>
                  <p className="m-0 text-[17px] leading-[1.6] text-[#6E5B53] line-clamp-4">{featured.description}</p>
                  <div className="flex flex-wrap items-center gap-5 pt-2">
                    {renderAction(featured, "m-btn m-btn-cocoa m-btn-lg")}
                    <span className="m-serif text-2xl">{priceLabel(featured)}</span>
                  </div>
                </div>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
              <div role="tablist" aria-label="Filter courses" className="flex flex-wrap gap-2">
                {COURSE_FILTER_TABS.map((tab) => {
                  const isActive = activeCategory === tab;
                  return (
                    <button key={tab} type="button" role="tab" aria-selected={isActive} onClick={() => setActiveCategory(tab)}
                      className={`min-h-[44px] px-5 rounded-full text-[15px] font-semibold border transition-colors ${isActive ? "bg-[#B54E30] border-[#B54E30] text-white" : "bg-white border-[#CDB8AC] text-[#261A17] hover:border-[#B54E30]"}`}>
                      {tab === "All Courses" ? "All" : tab}
                    </button>
                  );
                })}
              </div>
              <label className="flex items-center gap-3 text-[15px] font-semibold">
                Sort by
                <select value={sort} onChange={(e) => setSort(e.target.value as "new" | "low" | "high")} className="min-h-[44px] rounded border border-[#CDB8AC] bg-white px-3 text-[15px]">
                  <option value="new">Newest first</option>
                  <option value="low">Price, low to high</option>
                  <option value="high">Price, high to low</option>
                </select>
              </label>
            </div>

            {isLoading ? (
              <div className="grid gap-6" style={{ gridTemplateColumns: "repeat(auto-fill,minmax(min(100%,300px),1fr))" }} aria-busy="true" aria-label="Loading courses">
                {[1, 2, 3].map((i) => (<div key={i} className="h-[440px] rounded-lg bg-[#FBF4EE] animate-pulse" />))}
              </div>
            ) : sortedCourses.length === 0 ? (
              <div className="bg-[#FBF4EE] rounded-[10px] p-12 text-center">
                <h2 className="m-h3">New courses are being filmed</h2>
                <p className="mt-3 mb-0 text-[17px] text-[#6E5B53]">Courses Mimsy publishes will appear here automatically.</p>
              </div>
            ) : (
              <div className="grid gap-6 m-g2" style={{ gridTemplateColumns: "repeat(auto-fill,minmax(min(100%,300px),1fr))" }}>
                {sortedCourses.map((course, i) => (
                  <article key={course.id} className="m-lift flex flex-col bg-white rounded-lg overflow-hidden border border-[#EADCD2]">
                    <div className="relative">
                      <img src={course.thumbnailUrl || FALLBACK_IMGS[i % FALLBACK_IMGS.length]} alt={course.title} className="block w-full aspect-[4/3] object-cover" />
                      <span className="m-tag bg-white absolute left-3 top-3">{course.level}, {course.totalLectures} {course.totalLectures === 1 ? "lesson" : "lessons"}</span>
                    </div>
                    <div className="flex flex-col gap-3 p-6 flex-1">
                      <h3 className="m-serif m-0 text-[26px] leading-[1.25]">{course.title}</h3>
                      <p className="m-0 text-[15px] leading-[1.55] text-[#6E5B53] line-clamp-3">{course.description}</p>
                      <div className="mt-auto pt-3 flex items-center justify-between gap-3 border-t-2 border-dashed border-[#EADCD2]">
                        <span className={`text-[17px] font-semibold ${isFreeCourse(course) ? "text-[#4E6248]" : "text-[#261A17]"}`}>{priceLabel(course)}</span>
                        {renderAction(course, isFreeCourse(course) ? "m-btn m-btn-peach" : "m-btn m-btn-clay")}
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        </section>

        <Scallop top="#FFFFFF" bottom="#3A241D" />
        <section id="live-coaching" className="relative overflow-hidden bg-[#3A241D] scroll-mt-28">
          <img src="/design/doily-peach.svg" alt="" aria-hidden="true" className="m-spin absolute max-w-none pointer-events-none w-[900px] right-[-440px] top-[-200px] opacity-[.12]" />
          <div className="m-wrap relative pt-16 pb-20">
            <div className="flex flex-col gap-5 max-w-[640px] mb-10">
              <h2 className="m-h2 !text-white">Stuck on a lesson? Go live.</h2>
              <p className="m-lead text-[#EADCD2]">Add a private session to any course and bring your piece with you. Google Meet or Zoom, in your timezone.</p>
            </div>
            <div className="bg-[#FBF4EE] rounded-[10px] p-[clamp(12px,2vw,28px)]">
              <LiveSlotBooking />
            </div>
          </div>
        </section>
      </main>

      <Footer above="#3A241D" />
    </div>
  );
}
