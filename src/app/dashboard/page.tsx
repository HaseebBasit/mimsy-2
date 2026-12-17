"use client";
/* eslint-disable @next/next/no-img-element */

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Calendar,
  Check,
  CheckCircle2,
  Download,
  Play,
  X,
} from "lucide-react";
import { StickerCover } from "@/components/StickerCover";
import { useAuth } from "@/context/AuthContext";
import type { StudentPatternItem } from "@/data/studentPatterns";
import type { SavedStitchNote } from "@/data/studentResources";
import { fetchStudentPatternsLibrary, fetchStudentResourceLibrary, togglePatternRowApi } from "@/lib/api";
import { resolvePatternCoverUrl } from "@/lib/patternMedia";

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

  const [library, setLibrary] = useState<StudentPatternItem[]>([]);
  const [lastReply, setLastReply] = useState<SavedStitchNote | null>(null);
  const [hasBookmark, setHasBookmark] = useState(false);
  const [savingRow, setSavingRow] = useState(false);
  const [rowError, setRowError] = useState("");

  const userEmail = user?.email;
  useEffect(() => {
    if (!userEmail) return;
    let active = true;
    void fetchStudentPatternsLibrary().then((res) => {
      if (active && res.source === "api") setLibrary(res.patterns);
    });
    void fetchStudentResourceLibrary().then((res) => {
      if (!active || res.source !== "api") return;
      setHasBookmark(res.resources.some((r) => r.isBookmarked));
      const replied = res.savedStitchNotes
        .filter((n) => n.instructorReply)
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      setLastReply(replied[0] ?? null);
    });
    return () => {
      active = false;
    };
  }, [userEmail]);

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

  const nextBooking = liveBookings.find((b) => b.status !== "Completed") || null;
  const firstName = (user.name || "").split(" ")[0] || "there";

  // The pattern being worked on: one with rows ticked but not finished, else the first unlocked one.
  const trackable = library.filter((p) => (p.accessStatus === "unlocked" || p.accessStatus === "free") && p.progress.totalRows > 0);
  const currentPattern =
    trackable.find((p) => p.progress.completedRows.length > 0 && p.progress.completedRows.length < p.progress.totalRows) ?? trackable[0] ?? null;
  const rowsDone = currentPattern?.progress.completedRows.length ?? 0;
  const rowsTotal = Math.max(1, currentPattern?.progress.totalRows ?? 1);
  const nextRow = currentPattern
    ? Array.from({ length: rowsTotal }, (_, i) => i + 1).find((n) => !currentPattern.progress.completedRows.includes(n)) ?? null
    : null;
  const coverOf = (p?: StudentPatternItem | null) => resolvePatternCoverUrl(p?.coverImage || p?.thumbnailUrl, "");

  const toggleRow = async (row: number) => {
    if (!currentPattern) return;
    const slug = currentPattern.slug;
    setSavingRow(true);
    setRowError("");
    const res = await togglePatternRowApi(slug, row);
    setSavingRow(false);
    if (res.source !== "api") {
      setRowError("That row did not save. Check your connection and try again.");
      return;
    }
    setLibrary((prev) => prev.map((p) => (p.slug === slug ? { ...p, progress: res.progress } : p)));
  };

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
    <div>
      <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4 px-1 pt-7 pb-6 xl:pt-11 xl:pb-[30px]">
        <h1 className="m-serif m-0 text-[clamp(38px,5.8vw,84px)] leading-[1.08] tracking-[-0.03em] text-[#B5132F]">Hey {firstName},<br />the sleeves miss you</h1>
        <p className="m-0 text-[17px] font-semibold leading-[1.5] xl:text-right">
          {nextBooking ? `Next session: ${nextBooking.dateLabel}.` : "No session booked."}<br />
          {dashboardStats.coursesInProgress} {dashboardStats.coursesInProgress === 1 ? "course" : "courses"} in progress.
        </p>
      </div>

      <div className="m-bento">
        <section aria-label="Continue course" className="relative overflow-hidden rounded-[36px] bg-[#B5132F] text-white p-6 xl:p-[30px] flex flex-col gap-3 xl:min-h-[400px]" style={{ gridColumn: "span 8" }}>
          {featuredCourse ? (
            <>
              <p className="m-0 text-[17px] font-semibold text-[#F8CDB5]">{featuredCourse.status === "Pending Verification" ? "Receipt under review" : "Continue course"}: {featuredCourse.title}</p>
              <h2 className="m-h2 !text-white xl:max-w-[56%]">{featuredCourse.lastWatchedTitle || featuredCourse.title}</h2>
              <p className="m-0 text-[17px] font-medium xl:max-w-[54%]">{featuredCourse.completedLectures} of {featuredCourse.totalLectures} lectures watched, with {featuredCourse.instructor}.</p>
              <div className="relative z-[1] mt-auto pt-6 w-full xl:w-[54%] flex flex-col items-start gap-5">
                <div className="w-full h-3.5 rounded-full bg-white/25" role="progressbar" aria-valuenow={progressPercent} aria-valuemin={0} aria-valuemax={100} aria-label="Course progress">
                  <div className="h-full rounded-full bg-[#FFE48A] m-fill transition-all duration-500" style={{ width: `${progressPercent}%` }} />
                </div>
                <Link href={`/dashboard/courses/${featuredCourse.slug || featuredCourse.id}`} className="m-btn m-btn-butter m-btn-lg"><Play className="w-4 h-4" aria-hidden="true" />Resume learning</Link>
              </div>
            </>
          ) : (
            <>
              <p className="m-0 text-[17px] font-semibold text-[#F8CDB5]">Start here</p>
              <h2 className="m-h2 !text-white xl:max-w-[56%]">Pick your first course</h2>
              <p className="m-0 text-[17px] font-medium xl:max-w-[50%]">Choose a video course or a starter pattern and your progress shows up here.</p>
              <div className="relative z-[1] mt-auto pt-6 flex flex-wrap gap-3">
                <Link href="/courses" className="m-btn m-btn-butter m-btn-lg">Browse courses</Link>
                <Link href="/patterns" className="m-btn m-btn-lg bg-white text-[#240A12] hover:bg-[#FDEDE2]">Explore patterns</Link>
              </div>
            </>
          )}
          <img src="/design/st-cardigan.webp" alt="" className="m-sticker !hidden xl:!block absolute right-[5%] top-[34px] w-[330px]" />
        </section>

        <section aria-label="Next live session" className="rounded-[36px] bg-[#240A12] text-white p-6 xl:p-[30px] flex flex-col gap-2.5" style={{ gridColumn: "span 4" }}>
          <div className="flex items-center justify-between gap-3">
            <span className="text-[17px] font-semibold text-[#BCDDF5]">Next live session</span>
            {nextBooking && <span className={`m-tag ${nextBooking.status === "Pending Verification" ? "bg-[#FFE48A] text-[#6B4700]" : "bg-[#D5EEDC] text-[#1D5B3F]"}`}>{nextBooking.status === "Pending Verification" ? "Pending" : nextBooking.status}</span>}
          </div>
          {nextBooking ? (
            <>
              <p className="m-serif mt-2 text-[clamp(32px,3.4vw,50px)] leading-[1.05] text-[#BCDDF5]">{nextBooking.dateLabel}</p>
              <p className="m-serif text-[clamp(20px,1.9vw,27px)] leading-[1.15]">{nextBooking.pktTime}</p>
              <p className="m-0 text-[17px] font-medium leading-[1.45]">{nextBooking.topic ? `${nextBooking.topic} on ` : "On "}{nextBooking.platform}, with {nextBooking.mentor}.</p>
              <Link href={`/dashboard/live-class/${nextBooking.id}`} className="m-btn m-btn-sky m-btn-lg w-full mt-auto">Open session</Link>
            </>
          ) : (
            <>
              <p className="m-serif mt-2 text-[clamp(28px,2.8vw,40px)] leading-[1.08] text-[#BCDDF5]">Nothing booked yet</p>
              <p className="m-0 text-[17px] font-medium leading-[1.45]">Stuck on stitch counts or shaping? Book a live session with Mimsy.</p>
              <Link href="/dashboard/live-class" className="m-btn m-btn-sky m-btn-lg w-full mt-auto"><Calendar className="w-4 h-4" aria-hidden="true" />Book a session</Link>
            </>
          )}
        </section>

        {[
          { label: "Courses in progress", n: dashboardStats.coursesInProgress, sub: unlockedCourses.map((c) => c.title).slice(0, 2).join(" and ") || "None yet", bg: "#FFFFFF" },
          { label: "Courses completed", n: dashboardStats.completedCourses, sub: dashboardStats.completedCourses ? "Well done" : "None yet", bg: "#FFE48A" },
          { label: "Hours watched", n: dashboardStats.totalHoursWatched, sub: "Across every course", bg: "#BCDDF5" },
          { label: "Certificates", n: dashboardStats.certificatesEarned, sub: dashboardStats.certificatesEarned ? "Earned so far" : "Finish a course to earn one", bg: "#FFFFFF" },
        ].map((t) => (
          <div key={t.label} className="m-half min-w-0 rounded-[34px] p-5 xl:px-7 xl:py-6 flex flex-col gap-1.5" style={{ gridColumn: "span 3", background: t.bg }}>
            <span className="text-[16px] font-bold">{t.label}</span>
            <span className="m-num">{t.n}</span>
            <span className="text-[15px] font-medium truncate">{t.sub}</span>
          </div>
        ))}

        <section className="min-w-0 rounded-[36px] bg-white p-6 xl:p-[30px] flex flex-col" style={{ gridColumn: currentPattern ? "span 6" : "span 12" }}>
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4">
            <h2 className="m-serif text-[clamp(23px,2.1vw,31px)] leading-[1.15]">Unlocked PDF patterns</h2>
            <Link href="/dashboard/patterns" className="m-link text-[16px]">Open library</Link>
          </div>
          {unlockedPatterns.length === 0 ? (
            <div className="rounded-[26px] bg-[#FDEDE2] px-6 py-7 flex flex-wrap items-center justify-between gap-4">
              <p className="m-0 text-[16px]">No patterns yet. Free ones are a good place to start.</p>
              <Link href="/patterns" className="m-btn m-btn-clay">Browse patterns</Link>
            </div>
          ) : (
            <ul className="m-0 p-0 list-none">
              {unlockedPatterns.slice(0, 3).map((pattern, i) => {
                const pending = pattern.status === "Pending Verification";
                const lib = library.find((p) => p.slug === pattern.slug);
                return (
                  <li key={`${pattern.slug}-${pattern.purchasedAt}`} className="flex items-center gap-4 py-4 border-t-2 border-[#F6DCD0]">
                    <StickerCover src={coverOf(lib)} alt="" hint={`${pattern.title} ${lib?.category ?? ""}`} index={i} className="w-[60px] h-[60px] flex-none !rounded-[20px]" />
                    <span className="flex-1 min-w-0 flex flex-col">
                      <span className="text-[17px] font-bold truncate">{pattern.title}</span>
                      <span className="text-[15px] font-medium truncate">{pending ? "Receipt being checked" : lib && lib.progress.totalRows > 0 ? `Row ${lib.progress.currentRow} of ${lib.progress.totalRows}` : pattern.tierLabel}</span>
                    </span>
                    {pending ? <span className="m-tag bg-[#FFE48A] text-[#6B4700]">Pending</span> : (
                      <button type="button" onClick={() => triggerPdfDownload(pattern.title, pattern.pdfUrl)} aria-label={`Download ${pattern.title}`} className="m-btn bg-[#FDEDE2] hover:bg-[#F8CDB5] !px-5 !text-[16px]"><Download className="w-4 h-4" aria-hidden="true" />PDF</button>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        {currentPattern && (
          <section aria-label={`Row tracker for ${currentPattern.title}`} className="min-w-0 rounded-[36px] bg-white p-6 xl:p-[30px] flex flex-col gap-4" style={{ gridColumn: "span 6" }}>
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0">
                <h2 className="m-serif text-[clamp(23px,2.1vw,31px)] leading-[1.15]">{currentPattern.title}</h2>
                <p className="m-0 mt-1 text-[17px] font-medium">{rowsDone > 0 ? "Your place is saved." : "Ready when you are."}</p>
              </div>
              <StickerCover src={coverOf(currentPattern)} alt="" hint={`${currentPattern.title} ${currentPattern.category}`} className="w-[84px] h-[84px] flex-none !rounded-[24px]" />
            </div>
            <p className="m-0 mt-auto flex items-baseline gap-3" aria-live="polite">
              <span key={rowsDone} className="m-tick m-serif text-[clamp(72px,7.6vw,110px)] leading-[1] tracking-[-0.05em] text-[#B5132F]">{rowsDone}</span>
              <span className="text-[19px] font-bold">of {rowsTotal} rows</span>
            </p>
            <div className="h-3.5 rounded-full bg-[#F6DCD0]"><div className="h-full rounded-full bg-[#B5132F] m-fill transition-all duration-500" style={{ width: `${(rowsDone / rowsTotal) * 100}%` }} /></div>
            {rowError && <p role="alert" className="m-0 text-[15px] font-semibold text-[#7C0C1F]">{rowError}</p>}
            <div className="flex gap-3">
              <button type="button" disabled={savingRow || rowsDone === 0} onClick={() => void toggleRow(Math.max(...currentPattern.progress.completedRows))} className="m-btn m-btn-lg bg-[#F6DCD0] hover:bg-[#F8CDB5] disabled:opacity-50">Undo</button>
              <button type="button" disabled={savingRow || !nextRow} onClick={() => nextRow && void toggleRow(nextRow)} className="m-btn m-btn-cocoa m-btn-lg flex-1 disabled:opacity-50">{nextRow ? `Row ${nextRow} done` : "All rows done"}</button>
            </div>
          </section>
        )}

        <section aria-label="Studio walkthrough" className="relative overflow-hidden rounded-[36px] bg-[#240A12] min-h-[280px] xl:min-h-[330px]" style={{ gridColumn: lastReply ? "span 5" : "span 7" }}>
          {lmsTutorialVideo?.youtubeId ? (
            <iframe src={`https://www.youtube-nocookie.com/embed/${lmsTutorialVideo.youtubeId}`} title={lmsTutorialVideo.title || "Studio walkthrough"} className="absolute inset-0 w-full h-full" allow="accelerometer; encrypted-media; picture-in-picture" allowFullScreen />
          ) : (
            <>
              <img src="/design/studio.jpg" alt="" className="absolute inset-0 w-full h-full object-cover" />
              <div className="absolute left-4 right-4 bottom-4 rounded-[26px] bg-[#FFE48A] px-6 py-4">
                <h2 className="m-serif text-[clamp(21px,1.8vw,26px)] leading-[1.15]">Studio walkthrough</h2>
                <p className="m-0 mt-1 text-[16px] font-medium">Mimsy is recording it now.</p>
              </div>
            </>
          )}
        </section>

        <section className="rounded-[36px] bg-[#FFE48A] p-6 xl:p-[30px] flex flex-col gap-2" style={{ gridColumn: lastReply ? "span 3" : "span 5" }}>
          <h2 className="m-serif text-[clamp(23px,2vw,29px)] leading-[1.15]">Quick start</h2>
          <ul className="m-0 p-0 list-none flex flex-col">
            {[
              { label: "Browse the tutorials", done: false, href: "/tutorials" },
              { label: "Download a free pattern", done: unlockedPatterns.length > 0, href: "/free-resources" },
              { label: "Bookmark a stitch lesson", done: hasBookmark, href: "/dashboard/resources" },
              { label: "Set your timezone", done: Boolean(user.timezone), href: "/dashboard/settings" },
            ].map((step) => (
              <li key={step.label}>
                <Link href={step.href} className="flex items-center gap-3 min-h-[50px] text-[17px] font-semibold leading-[1.3] text-[#240A12] no-underline hover:underline underline-offset-4">
                  <span className={`w-7 h-7 flex-none rounded-full flex items-center justify-center ${step.done ? "bg-[#B5132F] text-white" : "border-2 border-[#240A12]"}`} aria-hidden="true">{step.done && <Check className="w-4 h-4" />}</span>
                  <span>{step.label}{step.done && <span className="sr-only"> (done)</span>}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        {lastReply && (
          <section className="rounded-[36px] bg-[#BCDDF5] p-6 xl:p-[30px] flex flex-col gap-3" style={{ gridColumn: "span 4" }}>
            <h2 className="m-serif text-[clamp(23px,2vw,29px)] leading-[1.15] mb-1">Mimsy replied</h2>
            <p className="m-0 self-end max-w-[90%] rounded-[24px_24px_6px_24px] bg-[#B5132F] text-white px-5 py-3 text-[17px] font-medium leading-[1.4]">{lastReply.questionOrNote}</p>
            <p className="m-0 self-start max-w-[92%] rounded-[24px_24px_24px_6px] bg-white px-5 py-3 text-[17px] font-medium leading-[1.4]">{lastReply.instructorReply}</p>
            <Link href="/dashboard/resources" className="m-btn m-btn-cocoa self-start mt-auto">Read the answer</Link>
          </section>
        )}
      </div>

      {/* Download Confirmation Toast */}
      {downloadToast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 bg-white border border-[#D5EEDC] rounded-[30px] px-4 py-3 shadow-xl flex items-center gap-3 max-w-sm"
        >
          <CheckCircle2
            className="w-5 h-5 text-[#1D5B3F] shrink-0"
            aria-hidden="true"
          />
          <p className="text-xs sm:text-sm font-semibold text-[#240A12]">
            {downloadToast}
          </p>
          <button
            type="button"
            onClick={() => setDownloadToast(null)}
            aria-label="Close download toast"
            className="p-1 text-[#6B474F] hover:text-[#240A12]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
}
