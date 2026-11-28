"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Award,
  BookOpen,
  Calendar,
  CheckCircle2,
  Clock,
  Download,
  FileText,
  Play,
  Sparkles,
  UserCheck,
  Video,
  X,
} from "lucide-react";
import { MediaPlaceholder } from "@/components/MediaPlaceholder";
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
    simulateAdminApproval,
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
  const displayedPatterns = unlockedPatterns.slice(0, 2);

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
      {/* Welcome Banner */}
      <header className="bg-white border border-[#EFE4DD] rounded-2xl p-6 shadow-[0_4px_20px_rgba(35,25,21,0.04)] flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif font-bold text-2xl sm:text-3xl text-[#231915]">
            Welcome back, {user.name}!
          </h1>
          <p className="mt-1 text-sm sm:text-base text-[#5E504A]">
            Stitch by stitch, you’re doing great.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start md:self-center shrink-0">
          <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-bold bg-[#DCE3D6] text-[#4D5E46]">
            <UserCheck className="w-3.5 h-3.5" aria-hidden="true" />
            Level: {user.skillLevel} Maker • {user.activeDays ?? 1} Active Days
          </span>
        </div>
      </header>

      {/* Top Row (2-Column Asymmetric Split 7/5) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-stretch">
        {/* Left 7 Columns — My Learning Progress Card */}
        <section
          aria-label="My Learning Progress"
          className="xl:col-span-7 bg-white border border-[#EFE4DD] rounded-2xl p-6 shadow-[0_4px_20px_rgba(35,25,21,0.04)] flex flex-col justify-between gap-5"
        >
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-serif font-bold text-xl text-[#231915] inline-flex items-center gap-2">
              <Clock className="w-5 h-5 text-[#C86442]" aria-hidden="true" />
              My Learning Progress
            </h2>
            {featuredCourse?.status === "Pending Verification" ? (
              <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-[#FEF3C7] text-[#92400E]">
                ⏳ Receipt Under Review
              </span>
            ) : featuredCourse ? (
              <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-[#DCE3D6] text-[#4D5E46]">
                In Progress
              </span>
            ) : null}
          </div>

          {featuredCourse ? (
            <>
              <div className="flex flex-col sm:flex-row gap-4 items-start">
                <div className="w-full sm:w-32 shrink-0">
                  <MediaPlaceholder
                    type="video"
                    aspectClassName="aspect-square"
                    showPlayButton
                    playButtonVariant="terracotta"
                    compact
                    label="Course"
                    className="rounded-xl"
                  />
                </div>

                <div className="flex-1 min-w-0 w-full">
                  <h3 className="font-serif font-bold text-lg text-[#231915]">
                    {featuredCourse.title}
                  </h3>
                  <p className="mt-1 text-xs sm:text-sm text-[#5E504A]">
                    Instructor: {featuredCourse.instructor} • Level:{" "}
                    {featuredCourse.levelLabel}
                  </p>

                  {/* Progress Bar */}
                  <div className="mt-4">
                    <div className="flex items-center justify-between text-xs font-bold mb-1.5">
                      <span className="text-[#5E504A]">
                        {progressPercent}% Completed
                      </span>
                      <span className="text-[#C86442]">{progressPercent}%</span>
                    </div>
                    <div className="w-full h-2.5 rounded-full bg-[#EFE4DD] overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[#C86442] transition-all duration-300"
                        style={{ width: `${progressPercent}%` }}
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-[#FAF6F2] border border-[#EFE4DD] rounded-xl p-3.5 space-y-1 text-xs sm:text-sm">
                <p className="font-medium text-[#231915]">
                  Completed: {featuredCourse.completedLectures}/
                  {featuredCourse.totalLectures} lectures • Status:{" "}
                  {featuredCourse.status}
                </p>
                {featuredCourse.lastWatchedTitle && (
                  <p className="text-[#5E504A]">
                    Last Watched:{" "}
                    <span className="font-medium text-[#231915]">
                      {featuredCourse.lastWatchedTitle}
                    </span>
                  </p>
                )}
              </div>

              <div className="space-y-3 mt-auto">
                <Link
                  href={`/dashboard/courses/${featuredCourse.slug || featuredCourse.id}`}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-[#C86442] hover:bg-[#B25333] text-white font-bold text-sm px-5 py-3 shadow-sm transition-all duration-200 active:scale-[0.98]"
                >
                  <Play className="w-4 h-4 fill-current" aria-hidden="true" />
                  Continue Course
                </Link>
              </div>
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-center py-8 px-4 bg-[#FAF6F2] rounded-xl border border-dashed border-[#D5C2B7]">
              <BookOpen className="w-8 h-8 text-[#C86442] mb-2" aria-hidden="true" />
              <h3 className="font-serif font-bold text-lg text-[#231915]">
                No enrolled courses yet — browse available courses
              </h3>
              <p className="mt-1.5 text-sm text-[#5E504A] max-w-md">
                Pick a step-by-step video course or browse starter patterns to
                begin tracking your progress here.
              </p>
              <div className="mt-5 flex flex-wrap justify-center gap-3">
                <Link
                  href="/courses"
                  className="rounded-xl bg-[#C86442] hover:bg-[#B25333] text-white font-bold text-sm px-5 py-2.5 shadow-sm transition-colors"
                >
                  Browse Courses
                </Link>
                <Link
                  href="/patterns"
                  className="rounded-xl bg-white border border-[#D9C5B9] hover:border-[#C86442] text-[#231915] font-bold text-sm px-5 py-2.5 transition-colors"
                >
                  Explore Patterns
                </Link>
              </div>
            </div>
          )}
        </section>

        {/* Right 5 Columns — Upcoming 1-on-1 Live Session Card */}
        <section
          aria-label="Upcoming 1-on-1 Live Session"
          className="xl:col-span-5 bg-white border border-[#EFE4DD] rounded-2xl p-6 shadow-[0_4px_20px_rgba(35,25,21,0.04)] flex flex-col justify-between gap-5"
        >
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-serif font-bold text-xl text-[#231915] inline-flex items-center gap-2">
              <Video className="w-5 h-5 text-[#C86442]" aria-hidden="true" />
              Upcoming 1-on-1 Live Session
            </h2>
            {nextBooking?.status === "Pending Verification" ? (
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#FEF3C7] text-[#92400E]">
                Pending
              </span>
            ) : nextBooking ? (
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#DCE3D6] text-[#4D5E46]">
                {nextBooking.status}
              </span>
            ) : null}
          </div>

          {nextBooking ? (
            <>
              <div className="bg-[#FAF6F2] border border-[#EFE4DD] rounded-xl p-4 space-y-2.5 text-sm">
                <p className="font-serif font-bold text-lg text-[#231915]">
                  {nextBooking.title}
                </p>

                <div className="flex items-start gap-2 text-xs sm:text-sm text-[#5E504A]">
                  <Calendar
                    className="w-4 h-4 text-[#C86442] shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="font-bold text-[#231915]">
                      {nextBooking.dateLabel} • {nextBooking.gmt8Time}
                    </p>
                    <p className="text-xs text-[#5E504A] mt-0.5">
                      Synced Time: China (GMT+8) • {nextBooking.pktTime}
                    </p>
                  </div>
                </div>

                <p className="text-xs sm:text-sm text-[#5E504A] pt-2 border-t border-[#EFE4DD]">
                  <strong className="text-[#231915]">Mentor:</strong>{" "}
                  {nextBooking.mentor}
                </p>
                <p className="text-xs sm:text-sm text-[#5E504A]">
                  <strong className="text-[#231915]">Topic:</strong>{" "}
                  {nextBooking.topic}
                </p>
              </div>

              <div className="space-y-2.5 mt-auto">
                <Link
                  href={`/dashboard/live-class/${nextBooking.id}`}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#C86442] hover:bg-[#B25333] text-white font-bold text-sm px-5 py-3 shadow-sm transition-all duration-200 active:scale-[0.98]"
                >
                  <Video className="w-4 h-4" aria-hidden="true" />
                  Open Classroom Details
                </Link>
              </div>
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-center py-6 px-4 bg-[#FAF6F2] rounded-xl border border-dashed border-[#D5C2B7]">
              <p className="text-sm font-bold text-[#231915]">
                No live coaching booked yet
              </p>
              <p className="mt-1 text-xs text-[#5E504A]">
                Need help with stitch counts or sweater shaping? Book a 45-min
                call with Mimsy.
              </p>
              <Link
                href="/dashboard/live-class"
                className="mt-4 inline-flex items-center justify-center rounded-xl bg-[#C86442] hover:bg-[#B25333] text-white font-bold text-xs px-4 py-2.5 transition-colors"
              >
                Book 1-on-1 Session
              </Link>
            </div>
          )}
        </section>
      </div>

      {/* Dedicated Admin-Uploaded LMS Platform Tutorial Video */}
      {lmsTutorialVideo?.youtubeId && (
        <section
          aria-label="LMS Platform Tutorial Video"
          className="bg-white border border-[#EFE4DD] rounded-2xl p-6 shadow-[0_4px_20px_rgba(35,25,21,0.04)] grid grid-cols-1 lg:grid-cols-12 gap-6 items-center"
        >
          <div className="lg:col-span-5 space-y-2.5">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F4E7E0] px-3 py-1 text-xs font-bold text-[#C86442]">
              <Video className="w-3.5 h-3.5" aria-hidden="true" />
              MIMSY Studio Walkthrough
            </span>
            <h2 className="font-serif font-bold text-xl sm:text-2xl text-[#231915]">
              {lmsTutorialVideo.title || "How to Use MIMSY Crochet Portal"}
            </h2>
            <p className="text-sm text-[#5E504A] leading-relaxed">
              {lmsTutorialVideo.description ||
                "Watch this walkthrough from Mimsy to explore patterns, stitch progress tracking, courses, and 1-on-1 coaching."}
            </p>
          </div>
          <div className="lg:col-span-7">
            <MediaPlaceholder
              type="video"
              youtubeId={lmsTutorialVideo.youtubeId}
              aspectClassName="aspect-video"
              label={lmsTutorialVideo.title || "LMS Walkthrough Video"}
              className="rounded-xl"
            />
          </div>
        </section>
      )}

      {/* Bottom Row (3-Column Equal-Height Grid) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
        {/* Card 1 — Unlocked PDF Patterns */}
        <section
          aria-label="Unlocked PDF Patterns"
          className="flex flex-col h-full bg-white border border-[#EFE4DD] rounded-2xl p-5 shadow-[0_4px_20px_rgba(35,25,21,0.04)]"
        >
          <div className="flex-1">
            <div className="flex items-center justify-between gap-2 mb-4">
              <h2 className="font-serif font-bold text-lg text-[#231915]">
                Unlocked PDF Patterns
              </h2>
            </div>

            {displayedPatterns.length === 0 ? (
              <div className="bg-[#FAF6F2] border border-dashed border-[#D5C2B7] rounded-xl p-5 text-center space-y-2">
                <FileText className="w-6 h-6 text-[#C86442] mx-auto" aria-hidden="true" />
                <p className="text-xs font-bold text-[#231915]">
                  No paid patterns unlocked yet
                </p>
                <p className="text-[11px] text-[#5E504A]">
                  Explore free &amp; dual-tier patterns to start building your library.
                </p>
              </div>
            ) : (
              <ul className="space-y-3">
                {displayedPatterns.map((pattern) => (
                  <li
                    key={`${pattern.slug}-${pattern.purchasedAt}`}
                    className="bg-[#FAF6F2] border border-[#EFE4DD] rounded-xl p-2.5 flex items-center justify-between gap-2.5"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-11 h-11 shrink-0">
                        <MediaPlaceholder
                          type="pdf"
                          aspectClassName="aspect-square"
                          compact
                          label="PDF"
                          className="rounded-lg h-full"
                        />
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs sm:text-sm font-bold text-[#231915] truncate">
                          {pattern.title}
                        </p>
                        <p className="text-[11px] text-[#5E504A] truncate">
                          {pattern.status === "Pending Verification"
                            ? "Pending Verification"
                            : pattern.tierLabel}
                        </p>
                      </div>
                    </div>

                    {pattern.status === "Pending Verification" ? (
                      <button
                        type="button"
                        onClick={() =>
                          void simulateAdminApproval(
                            "pattern",
                            pattern.slug,
                            pattern.orderId
                          )
                        }
                        className="shrink-0 px-2.5 py-1.5 rounded-lg bg-[#FEF3C7] text-[#92400E] text-[11px] font-bold"
                      >
                        Pending
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => triggerPdfDownload(pattern.title, pattern.pdfUrl)}
                        className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#C86442] hover:bg-[#B25333] text-white text-xs font-bold transition-colors"
                      >
                        <Download className="w-3.5 h-3.5" aria-hidden="true" />
                        PDF
                      </button>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="mt-auto pt-4 border-t border-[#EFE4DD]">
            <Link
              href="/dashboard/patterns"
              className="inline-flex items-center gap-1 text-xs font-bold text-[#C86442] hover:text-[#B25333] hover:underline underline-offset-2"
            >
              View All Patterns →
            </Link>
          </div>
        </section>

        {/* Card 2 — Learning Stats */}
        <section
          aria-label="Learning Stats"
          className="flex flex-col h-full bg-white border border-[#EFE4DD] rounded-2xl p-5 shadow-[0_4px_20px_rgba(35,25,21,0.04)]"
        >
          <div className="flex-1">
            <h2 className="font-serif font-bold text-lg text-[#231915] mb-4">
              Learning Stats
            </h2>

            <dl className="divide-y divide-[#EFE4DD] text-sm">
              <div className="py-2.5 flex items-center justify-between">
                <dt className="text-[#5E504A]">Courses in Progress</dt>
                <dd className="font-bold text-[#231915]">
                  {dashboardStats.coursesInProgress}
                </dd>
              </div>
              <div className="py-2.5 flex items-center justify-between">
                <dt className="text-[#5E504A]">Completed Courses</dt>
                <dd className="font-bold text-[#231915]">
                  {dashboardStats.completedCourses}
                </dd>
              </div>
              <div className="py-2.5 flex items-center justify-between">
                <dt className="text-[#5E504A]">Total Hours Watched</dt>
                <dd className="font-bold text-[#C86442]">
                  {dashboardStats.totalHoursWatched} hrs
                </dd>
              </div>
              <div className="py-2.5 flex items-center justify-between">
                <dt className="text-[#5E504A]">Certificates Earned</dt>
                <dd className="font-bold text-[#4D5E46] inline-flex items-center gap-1">
                  <Award className="w-4 h-4" aria-hidden="true" />
                  {dashboardStats.certificatesEarned}
                </dd>
              </div>
            </dl>
          </div>

          <p className="mt-auto pt-3 text-xs text-[#5E504A] border-t border-[#EFE4DD]">
            {featuredCourse
              ? `Keep going in ${featuredCourse.title}!`
              : "Start a pattern or course to see your live progress stats."}
          </p>
        </section>

        {/* Card 3 — Next Up & Milestones */}
        <section
          aria-label="Next Up and Milestones"
          className="flex flex-col h-full bg-white border border-[#EFE4DD] rounded-2xl p-5 shadow-[0_4px_20px_rgba(35,25,21,0.04)]"
        >
          <div className="flex-1">
            <h2 className="font-serif font-bold text-lg text-[#231915] mb-4">
              Next Up &amp; Milestones
            </h2>

            {featuredCourse ? (
              <div className="bg-[#FAF6F2] border border-[#EFE4DD] rounded-xl p-3.5">
                <p className="text-xs font-bold uppercase tracking-wider text-[#C86442]">
                  Resume Learning
                </p>
                <p className="mt-1 text-sm font-bold text-[#231915] leading-snug">
                  {featuredCourse.title}
                </p>
                <Link
                  href={`/dashboard/courses/${featuredCourse.slug || featuredCourse.id}`}
                  className="mt-2.5 inline-flex items-center gap-1 text-xs font-bold text-[#C86442] hover:text-[#B25333] hover:underline underline-offset-2"
                >
                  Open Video Player
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </Link>
              </div>
            ) : (
              <div className="bg-[#FAF6F2] border border-[#EFE4DD] rounded-xl p-3.5">
                <p className="text-xs font-bold uppercase tracking-wider text-[#C86442]">
                  Studio Quick Start
                </p>
                <p className="mt-1 text-sm font-bold text-[#231915] leading-snug">
                  Explore free starter guides &amp; crochet hook charts
                </p>
                <Link
                  href="/dashboard/resources"
                  className="mt-2.5 inline-flex items-center gap-1 text-xs font-bold text-[#C86442] hover:text-[#B25333] hover:underline underline-offset-2"
                >
                  Open Resource Library
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </Link>
              </div>
            )}
          </div>

          <div className="mt-auto pt-4">
            <div className="bg-[#F4E7E0] border border-[#EBD7CC] rounded-xl p-3 flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full bg-[#C86442] text-white flex items-center justify-center shrink-0">
                <Sparkles className="w-4 h-4" aria-hidden="true" />
              </div>
              <p className="text-xs sm:text-sm font-bold text-[#231915]">
                {unlockedPatterns.length > 0 || unlockedCourses.length > 0
                  ? `${unlockedPatterns.length + unlockedCourses.length} Studio Items Unlocked`
                  : "Welcome to MIMSY Studio!"}
              </p>
            </div>
          </div>
        </section>
      </div>

      {/* Download Confirmation Toast */}
      {downloadToast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 bg-white border border-[#DCE3D6] rounded-2xl px-4 py-3 shadow-xl flex items-center gap-3 max-w-sm"
        >
          <CheckCircle2
            className="w-5 h-5 text-[#4D5E46] shrink-0"
            aria-hidden="true"
          />
          <p className="text-xs sm:text-sm font-bold text-[#231915]">
            {downloadToast}
          </p>
          <button
            type="button"
            onClick={() => setDownloadToast(null)}
            aria-label="Close download toast"
            className="p-1 text-[#5E504A] hover:text-[#231915]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
}
