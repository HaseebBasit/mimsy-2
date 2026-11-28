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
    apiSource,
    demoPreview,
    setDemoPreview,
    unlockedPatterns,
    unlockedCourses,
    liveBookings,
    dashboardStats,
    refreshDashboard,
    simulateAdminApproval,
  } = useAuth();

  const [downloadToast, setDownloadToast] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      void refreshDashboard();
    }
  }, [user?.email, demoPreview, refreshDashboard]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!user) return null;

  const hasPurchasedCourses = demoPreview || unlockedCourses.length > 1 || (apiSource === "api" && unlockedCourses.length > 0);
  const featuredCourse = demoPreview
    ? unlockedCourses[0]
    : apiSource === "api"
      ? unlockedCourses[0]
      : null;

  const progressPercent =
    featuredCourse?.percentComplete ??
    (featuredCourse
      ? Math.round(
          (featuredCourse.completedLectures /
            Math.max(1, featuredCourse.totalLectures)) *
            100
        )
      : 65);

  const nextBooking = demoPreview
    ? liveBookings[0]
    : apiSource === "api"
      ? liveBookings[0]
      : null;

  const displayedPatterns = unlockedPatterns.slice(0, 2);

  const triggerPdfDownload = (title: string) => {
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
            Level: {user.skillLevel} Maker • {user.activeDays ?? 12} Active Days
          </span>

          <button
            type="button"
            onClick={() => setDemoPreview(!demoPreview)}
            className="px-3 py-1.5 rounded-full text-[11px] font-bold bg-[#F4E7E0] border border-[#EBD7CC] text-[#9E472A] hover:border-[#C86442] transition-colors"
            title="Toggle between Demo Preview Data and New Student Empty State"
          >
            {demoPreview ? "Demo Preview: ON" : "New Student View"}
          </button>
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
              <button
                type="button"
                onClick={() =>
                  void simulateAdminApproval(
                    "course",
                    featuredCourse.id,
                    featuredCourse.orderId
                  )
                }
                className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-[#F7E3DC] text-[#9E472A] hover:bg-[#C86442] hover:text-white transition-colors"
              >
                Pending Verification • Simulate Admin Approval
              </button>
            ) : featuredCourse ? (
              <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-[#DCE3D6] text-[#4D5E46]">
                In Progress
              </span>
            ) : null}
          </div>

          {featuredCourse && hasPurchasedCourses ? (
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

              {/* Status Lines */}
              <div className="bg-[#FAF6F2] border border-[#EFE4DD] rounded-xl p-3.5 space-y-1 text-xs sm:text-sm">
                <p className="font-medium text-[#231915]">
                  Completed: {featuredCourse.completedLectures}/
                  {featuredCourse.totalLectures} lectures • Status: In Progress
                </p>
                <p className="text-[#5E504A]">
                  Last Watched:{" "}
                  <span className="font-medium text-[#231915]">
                    {featuredCourse.lastWatchedTitle}
                  </span>
                </p>
              </div>

              <div className="space-y-3 mt-auto">
                <Link
                  href={`/dashboard/courses/${featuredCourse.id}`}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-[#C86442] hover:bg-[#B25333] text-white font-bold text-sm px-5 py-3 shadow-sm transition-all duration-200 active:scale-[0.98]"
                >
                  <Play className="w-4 h-4 fill-current" aria-hidden="true" />
                  Resume Last Watched Lecture
                </Link>

                {/* Bottom 3 Subtle Status Pills */}
                <div className="flex flex-wrap gap-2 pt-1">
                  <span className="px-3 py-1 rounded-full text-xs font-medium bg-[#F4E7E0] text-[#5E504A]">
                    ✓ {featuredCourse.completedLectures}/
                    {featuredCourse.totalLectures} Lectures Watched
                  </span>
                  <span className="px-3 py-1 rounded-full text-xs font-medium bg-[#F4E7E0] text-[#5E504A]">
                    Last Active: Today
                  </span>
                  <span className="px-3 py-1 rounded-full text-xs font-medium bg-[#F4E7E0] text-[#5E504A]">
                    Est. Completion: {featuredCourse.estimatedCompletion}
                  </span>
                </div>
              </div>
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-center py-8 px-4 bg-[#FAF6F2] rounded-xl border border-dashed border-[#D5C2B7]">
              <BookOpen className="w-8 h-8 text-[#C86442] mb-2" aria-hidden="true" />
              <h3 className="font-serif font-bold text-lg text-[#231915]">
                No courses started yet
              </h3>
              <p className="mt-1.5 text-sm text-[#5E504A] max-w-md">
                Pick a step-by-step video course or browse our starter patterns to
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
              <button
                type="button"
                onClick={() =>
                  void simulateAdminApproval(
                    "live",
                    nextBooking.id,
                    nextBooking.orderId
                  )
                }
                className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#F7E3DC] text-[#9E472A] hover:bg-[#C86442] hover:text-white transition-colors"
              >
                Pending • Approve
              </button>
            ) : nextBooking ? (
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#DCE3D6] text-[#4D5E46]">
                Confirmed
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
                      Synced Time: China (GMT+8) • PKT (GMT+5)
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
                  {nextBooking.platform === "Zoom"
                    ? "Join Zoom"
                    : "Join Google Meet"}
                </Link>

                <div className="text-center">
                  <Link
                    href="/courses#live-coaching"
                    className="text-xs font-bold text-[#C86442] hover:text-[#B25333] hover:underline underline-offset-2"
                  >
                    Reschedule Session
                  </Link>
                </div>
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
                href="/courses#live-coaching"
                className="mt-4 inline-flex items-center justify-center rounded-xl bg-[#C86442] hover:bg-[#B25333] text-white font-bold text-xs px-4 py-2.5 transition-colors"
              >
                Book 1-on-1 Session
              </Link>
            </div>
          )}
        </section>
      </div>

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
                      className="shrink-0 px-2.5 py-1.5 rounded-lg bg-[#F7E3DC] text-[#9E472A] hover:bg-[#C86442] hover:text-white text-[11px] font-bold transition-colors"
                    >
                      Approve
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => triggerPdfDownload(pattern.title)}
                      className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#C86442] hover:bg-[#B25333] text-white text-xs font-bold transition-colors"
                    >
                      <Download className="w-3.5 h-3.5" aria-hidden="true" />
                      Download PDF
                    </button>
                  )}
                </li>
              ))}
            </ul>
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
            Keep going — 7 lectures left in Basic Crochet Masterclass!
          </p>
        </section>

        {/* Card 3 — Recent Achievements & Next Up */}
        <section
          aria-label="Recent Achievements and Next Up"
          className="flex flex-col h-full bg-white border border-[#EFE4DD] rounded-2xl p-5 shadow-[0_4px_20px_rgba(35,25,21,0.04)]"
        >
          <div className="flex-1">
            <h2 className="font-serif font-bold text-lg text-[#231915] mb-4">
              Recent Achievements &amp; Next Up
            </h2>

            <div className="bg-[#FAF6F2] border border-[#EFE4DD] rounded-xl p-3.5">
              <p className="text-xs font-bold uppercase tracking-wider text-[#C86442]">
                Next Lecture
              </p>
              <p className="mt-1 text-sm font-bold text-[#231915] leading-snug">
                Lecture 15 - Shaping the Ears &amp; Embroidering Details (14 mins)
              </p>
              <Link
                href="/dashboard/courses/basic-crochet-masterclass?lecture=15"
                className="mt-2.5 inline-flex items-center gap-1 text-xs font-bold text-[#C86442] hover:text-[#B25333] hover:underline underline-offset-2"
              >
                Watch Next
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </Link>
            </div>
          </div>

          {/* Bottom Blush Milestone Badge */}
          <div className="mt-auto pt-4">
            <div className="bg-[#F4E7E0] border border-[#EBD7CC] rounded-xl p-3 flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full bg-[#C86442] text-white flex items-center justify-center shrink-0">
                <Sparkles className="w-4 h-4" aria-hidden="true" />
              </div>
              <p className="text-xs sm:text-sm font-bold text-[#231915]">
                Magic Ring Mastery Unlocked!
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
