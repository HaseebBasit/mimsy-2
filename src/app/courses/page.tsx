"use client";
/* eslint-disable @next/next/no-img-element */

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Check, FileText, MessageSquare, Play, PlayCircle } from "lucide-react";
import { PageHero } from "@/components/PageHero";
import { StickerCover } from "@/components/StickerCover";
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

const isFreeCourse = (c: PublicCourseRecord) => Boolean(c.isFree || Number(c.priceUSD) === 0);
const priceLabel = (c: PublicCourseRecord) =>
  isFreeCourse(c) ? "Free" : Number(c.pricePKR) > 0 ? `Rs ${Number(c.pricePKR).toLocaleString()} / $${c.priceUSD}` : `$${c.priceUSD}`;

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
        <Link href={`/dashboard/courses/${encodeURIComponent(course.slug)}`} className="m-btn bg-[#D5EEDC] text-[#1D5B3F] border-[#D5EEDC]">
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
    <div className="min-h-screen flex flex-col bg-white text-[#240A12]">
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
        <PageHero title="Courses you can pause at 2 am" lead="Video courses you can pause, slow down and ask questions under. Buy once, keep for good." bg="#B5132F" color="#F8CDB5" leadColor="#FFFFFF" sticker="cardigan">
          <div className="flex flex-wrap gap-2.5 text-white text-[16px] font-bold">
            {[{ Icon: Play, t: "Chapter markers" }, { Icon: FileText, t: "Pattern PDFs included" }, { Icon: MessageSquare, t: "Ask under any lesson" }].map(({ Icon, t }) => (
              <span key={t} className="inline-flex items-center gap-2.5 rounded-full bg-white/10 px-[18px] py-2.5"><Icon className="w-[18px] h-[18px] text-[#F8CDB5]" aria-hidden="true" />{t}</span>
            ))}
          </div>
        </PageHero>

        <section>
          <div className="m-wrap pt-[clamp(32px,4vw,56px)] pb-[clamp(64px,7vw,100px)]">
            {featured && (
              <div className="flex flex-wrap bg-[#F8CDB5] rounded-[30px] overflow-hidden mb-14">
                <div className="relative flex-[1.3_1_420px] max-sm:basis-full min-w-0 min-h-[300px] lg:min-h-[430px]">
                  <img src={featured.thumbnailUrl || "/design/cardigan.jpg"} alt={featured.title} className="absolute inset-0 w-full h-full object-cover" />
                </div>
                <div className="flex-[1_1_340px] min-w-0 p-[clamp(24px,3vw,44px)] flex flex-col gap-4 justify-center">
                  <span className="m-tag bg-white self-start">New course</span>
                  <h2 className="m-h2">{featured.title}</h2>
                  <p className="m-0 text-[clamp(18px,1.4vw,20px)] font-medium leading-[1.5] line-clamp-4">{featured.description}</p>
                  <div className="flex flex-wrap items-center gap-5 pt-2">
                    {renderAction(featured, "m-btn m-btn-cocoa m-btn-lg")}
                    <span className="text-[18px] font-bold">{priceLabel(featured)}</span>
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
                      className={`min-h-[46px] px-[18px] rounded-full text-[16px] font-bold border transition-colors ${isActive ? "bg-[#B5132F] border-[#B5132F] text-white" : "bg-white border-[#F2DACD] text-[#240A12] hover:border-[#B5132F]"}`}>
                      {tab === "All Courses" ? "All" : tab}
                    </button>
                  );
                })}
              </div>
              <label className="flex items-center gap-3 text-[15px] font-bold">
                Sort by
                <select value={sort} onChange={(e) => setSort(e.target.value as "new" | "low" | "high")} className="min-h-[48px] rounded-[20px] border border-[#D9B5A5] bg-white px-3.5 text-[16px]">
                  <option value="new">Newest first</option>
                  <option value="low">Price, low to high</option>
                  <option value="high">Price, high to low</option>
                </select>
              </label>
            </div>

            {isLoading ? (
              <div className="grid gap-6" style={{ gridTemplateColumns: "repeat(auto-fill,minmax(min(100%,300px),1fr))" }} aria-busy="true" aria-label="Loading courses">
                {[1, 2, 3].map((i) => (<div key={i} className="h-[440px] rounded-[26px] bg-[#FDEDE2] animate-pulse" />))}
              </div>
            ) : sortedCourses.length === 0 ? (
              <div className="bg-[#FDEDE2] rounded-[30px] p-12 text-center">
                <h2 className="m-h3">New courses are being filmed</h2>
                <p className="mt-3 mb-0 text-[17px] text-[#6B474F]">Courses Mimsy publishes will appear here automatically.</p>
              </div>
            ) : (
              <div className="grid gap-x-6 gap-y-9 m-g2" style={{ gridTemplateColumns: "repeat(auto-fill,minmax(min(100%,330px),1fr))" }}>
                {sortedCourses.map((course, i) => (
                  <article key={course.id} className="m-lift flex flex-col min-w-0">
                    <StickerCover src={course.thumbnailUrl} alt={course.title} hint={course.category} index={i} className="h-[clamp(170px,23vw,330px)]" />
                    <div className="flex flex-col gap-2 px-1.5 pt-4 flex-1">
                      <span className="text-[15px] font-medium text-[#6B474F]">{course.level}, {course.totalLectures} {course.totalLectures === 1 ? "lesson" : "lessons"}</span>
                      <h3 className="m-hs">{course.title}</h3>
                      <p className="m-0 text-[15px] leading-[1.5] text-[#6B474F] line-clamp-2">{course.description}</p>
                      <div className="mt-auto pt-2 flex flex-wrap items-center justify-between gap-2.5">
                        <span className="text-[18px] font-bold text-[#B5132F]">{priceLabel(course)}</span>
                        {renderAction(course, isFreeCourse(course) ? "m-btn m-btn-sm m-btn-peach" : "m-btn m-btn-sm m-btn-clay")}
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        </section>

        <section id="live-coaching" className="bg-[#240A12] scroll-mt-8">
          <div className="m-wrap pt-[clamp(56px,6vw,84px)] pb-[clamp(64px,7.2vw,104px)]">
            <div className="flex flex-col gap-5 max-w-[640px] mb-10">
              <h2 className="m-h2 !text-white">Stuck on a lesson? Go live.</h2>
              <p className="m-lead text-[#F2DACD]">Add a private session to any course and bring your piece with you. Google Meet or Zoom, in your timezone.</p>
            </div>
            <div className="bg-[#FDEDE2] rounded-[30px] p-[clamp(12px,2vw,28px)]">
              <LiveSlotBooking />
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
