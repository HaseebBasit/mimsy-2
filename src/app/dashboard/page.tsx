"use client";
/* eslint-disable @next/next/no-img-element */

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Award,
  Calendar,
  CheckCircle2,
  Download,
  Play,
  Video,
  X,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";

export default function StudentDashboardPage() {
  const {
    user,
    unlockedPatterns,
    unlockedCourses,
    liveBookings,
    lmsTutorialVideo,
    dashboardStats,
    refreshDashboard,
  } = useAuth();

  const [downloadToast, setDownloadToast] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      void refreshDashboard();
    }
  }, [user?.email, refreshDashboard]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!user) return null;

  const featuredCourse = unlockedCourses[0] || null;
  const progressPercent = featuredCourse
    ? (featuredCourse.percentComplete ??
      Math.round(
        (featuredCourse.completedLectures /
          Math.max(1, featuredCourse.totalLectures)) *
          100
      ))
    : 0;

  const nextBooking = liveBookings[0] || null;

  const triggerPdfDownload = (title: string, pdfUrl?: string) => {
    const cleanUrl = String(pdfUrl || "").trim();
    if (
      cleanUrl &&
      (cleanUrl.startsWith("https://") ||
        cleanUrl.startsWith("http://") ||
        cleanUrl.startsWith("/uploads/"))
    ) {
      const apiOrigin = (
        process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api"
      ).replace(/\/api\/?$/, "");
      const resolvedUrl = cleanUrl.startsWith("/")
        ? `${apiOrigin}${cleanUrl}`
        : cleanUrl;
      window.open(resolvedUrl, "_blank", "noopener,noreferrer");
      setDownloadToast(`Opening "${title}" in a new tab!`);
      return;
    }
    setDownloadToast(`Downloading "${title}" to your device!`);
  };

  return (
    <div className="space-y-6">
      <h1 className="sr-only">Dashboard</h1>
      <div className="flex flex-wrap gap-5">
        <section aria-label="Continue course" className="relative overflow-hidden flex-[2_1_500px] min-w-0 rounded-[10px] bg-[#3A241D] flex flex-wrap">
          <img src="/design/doily-peach.svg" alt="" aria-hidden="true" className="m-spin absolute max-w-none pointer-events-none w-[560px] left-[-240px] bottom-[-320px] opacity-[.16]" />
          <div className="relative flex-[1_1_300px] min-w-0 flex flex-col gap-4 justify-center px-[34px] py-9">
            {featuredCourse ? (
              <>
                <span className="m-tag bg-[#F8CDB5] self-start">{featuredCourse.status === "Pending Verification" ? "Receipt under review" : "Continue course"}</span>
                <h2 className="m-0 m-serif text-[clamp(34px,3.6vw,50px)] leading-[1.14] tracking-[-0.015em] text-white">{featuredCourse.title}</h2>
                <p className="m-0 text-base leading-[1.55] text-[#EADCD2]">{featuredCourse.lastWatchedTitle ? `Last watched: ${featuredCourse.lastWatchedTitle}` : `${featuredCourse.levelLabel} course with ${featuredCourse.instructor}`}</p>
                <div className="flex items-center gap-[14px]">
                  <div className="flex-1 h-2 rounded bg-white/20" role="progressbar" aria-valuenow={progressPercent} aria-valuemin={0} aria-valuemax={100} aria-label="Course progress">
                    <div className="h-2 rounded bg-[#F8CDB5] transition-all duration-500" style={{ width: `${progressPercent}%` }} />
                  </div>
                  <span className="text-[15px] font-semibold text-white">{featuredCourse.completedLectures} of {featuredCourse.totalLectures}</span>
                </div>
                <div className="mt-1.5"><Link href={`/dashboard/courses/${featuredCourse.slug || featuredCourse.id}`} className="m-btn m-btn-peach m-btn-lg"><Play className="w-4 h-4 fill-current" aria-hidden="true" />Resume learning</Link></div>
              </>
            ) : (
              <>
                <span className="m-tag bg-[#F8CDB5] self-start">Start here</span>
                <h2 className="m-0 m-serif text-[clamp(34px,3.6vw,50px)] leading-[1.14] text-white">Pick your first course</h2>
                <p className="m-0 text-base leading-[1.55] text-[#EADCD2]">Choose a video course or a starter pattern and your progress shows up here.</p>
                <div className="flex flex-wrap gap-3 mt-1.5">
                  <Link href="/courses" className="m-btn m-btn-peach m-btn-lg">Browse courses</Link>
                  <Link href="/patterns" className="m-btn m-btn-lg border border-white/40 text-white">Explore patterns</Link>
                </div>
              </>
            )}
          </div>
          <div className="relative flex-[1_1_260px] min-w-0 min-h-[340px]">
            <img src="/design/cardigan.jpg" alt="" className="absolute inset-0 w-full h-full object-cover" style={{ objectPosition: "center 40%" }} />
            {featuredCourse && (
              <Link href={`/dashboard/courses/${featuredCourse.slug || featuredCourse.id}`} aria-label="Play course" className="absolute inset-0 flex items-center justify-center">
                <span className="w-[76px] h-[76px] rounded-full bg-white flex items-center justify-center transition-transform hover:scale-110"><Play className="w-7 h-7 text-[#B54E30] fill-current ml-1" aria-hidden="true" /></span>
              </Link>
            )}
          </div>
        </section>

        <section aria-label="Next live session" className="flex-[1_1_290px] min-w-0 rounded-[10px] bg-[#F8CDB5] p-[30px] flex flex-col gap-[14px] outline-2 outline-dashed outline-[#B54E30] -outline-offset-[10px]">
          <div className="flex items-center justify-between gap-[10px]">
            <span className="text-[15px] font-semibold">Next live session</span>
            {nextBooking && <span className={`m-tag ${nextBooking.status === "Pending Verification" ? "bg-[#FBF4EE]" : "bg-[#E5EDE1] text-[#4E6248]"}`}>{nextBooking.status === "Pending Verification" ? "Pending" : nextBooking.status}</span>}
          </div>
          {nextBooking ? (
            <>
              <div className="flex items-center gap-4">
                <div className="bg-white rounded-lg overflow-hidden text-center w-[74px] flex-none">
                  <div className="bg-[#B54E30] text-white text-[13px] font-semibold p-[5px]">{nextBooking.dateLabel.split(" ")[0]}</div>
                  <div className="m-serif text-[22px] pt-1.5 pb-2 px-1 leading-tight">{nextBooking.dateLabel.split(" ").slice(1).join(" ") || "—"}</div>
                </div>
                <div className="flex flex-col gap-[2px] min-w-0">
                  <span className="m-serif text-[24px] leading-[1.3]">{nextBooking.title}</span>
                  <span className="text-base leading-[1.55]">{nextBooking.pktTime}</span>
                </div>
              </div>
              <p className="m-0 text-base leading-[1.55]">{nextBooking.topic ? `Topic: ${nextBooking.topic}. ` : ""}With {nextBooking.mentor}.</p>
              <div className="mt-auto flex flex-col gap-2">
                <Link href={`/dashboard/live-class/${nextBooking.id}`} className="m-btn m-btn-cocoa m-btn-lg w-full"><Video className="w-4 h-4" aria-hidden="true" />Open session</Link>
              </div>
            </>
          ) : (
            <>
              <p className="m-0 m-serif text-[24px] leading-[1.3]">Nothing booked yet</p>
              <p className="m-0 text-base leading-[1.55]">Stuck on stitch counts or shaping? Book a live session with Mimsy.</p>
              <div className="mt-auto"><Link href="/dashboard/live-class" className="m-btn m-btn-cocoa m-btn-lg w-full"><Calendar className="w-4 h-4" aria-hidden="true" />Book a session</Link></div>
            </>
          )}
        </section>
      </div>

      <div className="flex flex-wrap gap-4">
        {[
          { label: "Courses in progress", n: dashboardStats.coursesInProgress, sub: unlockedCourses.map((c) => c.title).slice(0, 2).join(" and ") || "None yet", Icon: Play, cls: "bg-white border border-[#EADCD2]" },
          { label: "Courses completed", n: dashboardStats.completedCourses, sub: "Well done", Icon: CheckCircle2, cls: "bg-white border border-[#EADCD2]" },
          { label: "Hours watched", n: dashboardStats.totalHoursWatched, sub: "Across every course", Icon: Video, cls: "bg-white border border-[#EADCD2]" },
          { label: "Certificates", n: dashboardStats.certificatesEarned, sub: dashboardStats.certificatesEarned ? "Ready to download" : "Finish a course to earn one", Icon: Award, cls: "bg-[#3A241D] text-white", dark: true },
        ].map((t) => (
          <div key={t.label} className={`relative overflow-hidden flex-[1_1_200px] min-w-0 rounded-lg p-[22px] flex flex-col gap-1.5 ${t.cls}`}>
            {t.dark && <img src="/design/doily-peach.svg" alt="" aria-hidden="true" className="m-spin absolute max-w-none pointer-events-none w-[260px] right-[-110px] bottom-[-130px] opacity-30" />}
            <span className="relative flex items-center justify-between gap-3 text-[15px] font-semibold">{t.label}<t.Icon className={`w-5 h-5 ${t.dark ? "text-[#F8CDB5]" : "text-[#B54E30]"}`} aria-hidden="true" /></span>
            <span className="relative m-serif text-[38px] leading-[1.25]">{t.n}</span>
            <span className={`relative text-[14px] truncate ${t.dark ? "text-[#EADCD2]" : "text-[#6E5B53]"}`}>{t.sub}</span>
          </div>
        ))}
      </div>

      <section className="flex flex-col gap-4">
        <div className="flex items-center justify-between gap-3">
          <h2 className="m-h3">Unlocked PDF patterns</h2>
          <Link href="/dashboard/patterns" className="text-[15px] font-semibold text-[#B54E30]">Open library</Link>
        </div>
        {unlockedPatterns.length === 0 ? (
          <div className="rounded-lg bg-[#FBF4EE] px-6 py-8 flex flex-wrap items-center justify-between gap-4">
            <p className="m-0 text-[16px] text-[#6E5B53]">No patterns yet. Free ones are a good place to start.</p>
            <Link href="/patterns" className="m-btn m-btn-clay">Browse patterns<ArrowRight className="w-4 h-4" aria-hidden="true" /></Link>
          </div>
        ) : (
          <div className="grid gap-4 m-car" style={{ gridTemplateColumns: "repeat(auto-fill,minmax(min(100%,220px),1fr))" }}>
            {unlockedPatterns.slice(0, 4).map((pattern, i) => {
              const pending = pattern.status === "Pending Verification";
              return (
                <article key={`${pattern.slug}-${pattern.purchasedAt}`} className="m-lift bg-white border border-[#EADCD2] rounded-lg overflow-hidden flex flex-col">
                  <img src={["/design/tote.jpg", "/design/coasters.jpg", "/design/shawl.jpg", "/design/rabbit.jpg"][i % 4]} alt="" className="w-full aspect-[4/3] object-cover" />
                  <div className="p-4 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="m-0 text-[16px] font-semibold truncate">{pattern.title}</p>
                      <p className="m-0 text-[14px] text-[#6E5B53]">{pending ? "Receipt being checked" : pattern.tierLabel}</p>
                    </div>
                    {pending ? <Calendar className="w-5 h-5 text-[#6E5B53] flex-none" aria-label="Waiting" /> : (
                      <button type="button" onClick={() => triggerPdfDownload(pattern.title, pattern.pdfUrl)} aria-label={`Download ${pattern.title}`} className="w-10 h-10 flex-none rounded-full border border-[#EADCD2] flex items-center justify-center text-[#B54E30]"><Download className="w-4 h-4" aria-hidden="true" /></button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      <div className="flex flex-wrap gap-6 items-start">
        <section className="flex-[1.4_1_420px] min-w-0 relative overflow-hidden rounded-[10px] bg-[#3A241D] aspect-video">
          {lmsTutorialVideo?.youtubeId ? (
            <iframe src={`https://www.youtube-nocookie.com/embed/${lmsTutorialVideo.youtubeId}`} title={lmsTutorialVideo.title || "Studio walkthrough"} className="absolute inset-0 w-full h-full" allow="accelerometer; encrypted-media; picture-in-picture" allowFullScreen />
          ) : (
            <>
              <img src="/design/studio.jpg" alt="" className="absolute inset-0 w-full h-full object-cover opacity-70" />
              <div className="absolute left-5 bottom-5 right-5 text-white">
                <p className="m-0 m-serif text-[24px]">Studio walkthrough</p>
                <p className="m-0 text-[15px] text-[#EADCD2]">Mimsy is recording it now.</p>
              </div>
            </>
          )}
        </section>
        <section className="flex-[1_1_300px] min-w-0 bg-[#FBF4EE] rounded-[10px] p-6 flex flex-col gap-3">
          <h2 className="m-h3">Quick start</h2>
          <ul className="m-0 p-0 list-none flex flex-col">
            {[
              { label: "Watch the walkthrough", done: false, href: "/tutorials" },
              { label: "Download a free pattern", done: unlockedPatterns.length > 0, href: "/free-resources" },
              { label: "Bookmark a stitch lesson", done: false, href: "/dashboard/resources" },
              { label: "Set your timezone", done: Boolean(user.timezone), href: "/dashboard/settings" },
            ].map((step) => (
              <li key={step.label} className="border-b-2 border-dashed border-[#EADCD2] last:border-b-0">
                <Link href={step.href} className="flex items-center gap-3 min-h-[52px] text-[16px]">
                  {step.done ? <CheckCircle2 className="w-5 h-5 text-[#4E6248]" aria-hidden="true" /> : <span className="w-5 h-5 rounded-full border-2 border-[#CDB8AC]" aria-hidden="true" />}
                  <span className={step.done ? "text-[#6E5B53] line-through" : ""}>{step.label}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </div>

      {/* Download Confirmation Toast */}
      {downloadToast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 bg-white border border-[#E5EDE1] rounded-[10px] px-4 py-3 shadow-xl flex items-center gap-3 max-w-sm"
        >
          <CheckCircle2
            className="w-5 h-5 text-[#4E6248] shrink-0"
            aria-hidden="true"
          />
          <p className="text-xs sm:text-sm font-semibold text-[#261A17]">
            {downloadToast}
          </p>
          <button
            type="button"
            onClick={() => setDownloadToast(null)}
            aria-label="Close download toast"
            className="p-1 text-[#6E5B53] hover:text-[#261A17]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
}
