"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Award,
  BookOpen,
  Calendar,
  CheckCircle2,
  Clock,
  Download,
  FileText,
  FolderOpen,
  HelpCircle,
  LayoutDashboard,
  LogOut,
  Menu,
  Play,
  Settings,
  Sparkles,
  UserCheck,
  Video,
  X,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { MediaPlaceholder } from "@/components/MediaPlaceholder";
import { useAuth } from "@/context/AuthContext";

type DashboardTab =
  | "My Dashboard"
  | "My Learning Progress"
  | "Purchased Patterns"
  | "Live Bookings"
  | "Profile & Settings";

export default function StudentDashboardPage() {
  const {
    user,
    isHydrated,
    unlockedPatterns,
    unlockedCourses,
    liveBookings,
    logout,
    login,
    simulateAdminApproval,
  } = useAuth();

  const [activeTab, setActiveTab] = useState<DashboardTab>("My Dashboard");
  const [sidebarMobileOpen, setSidebarMobileOpen] = useState(false);
  const [downloadToast, setDownloadToast] = useState<string | null>(null);

  if (!isHydrated) {
    return (
      <div className="min-h-screen flex flex-col bg-[#FAF6F2] text-[#231915]">
        <Navbar />
        <main className="flex-1 flex items-center justify-center p-8 text-sm text-[#5E504A]">
          Loading your learning studio...
        </main>
        <Footer />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen flex flex-col bg-[#FAF6F2] text-[#231915]">
        <Navbar />
        <main className="flex-1 max-w-xl mx-auto w-full px-4 py-16 flex items-center">
          <div className="w-full bg-white border border-[#EFE4DD] rounded-2xl p-8 text-center shadow-card">
            <h1 className="font-serif font-bold text-3xl text-[#231915]">
              Sign In to View Your Dashboard
            </h1>
            <p className="mt-3 text-sm sm:text-base text-[#5E504A]">
              Access your unlocked crochet PDF patterns, resume video lessons, and join your
              live 1-on-1 calls with Mimsy.
            </p>
            <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-3">
              <Link
                href="/login?redirect=/dashboard"
                className="w-full sm:w-auto inline-flex items-center justify-center rounded-xl bg-[#C86442] hover:bg-[#B25333] text-white font-bold text-sm px-6 py-3 shadow-sm transition-colors"
              >
                Sign In to Account
              </Link>
              <button
                type="button"
                onClick={() => login("haseeb@mimsy.crafts", "Haseeb Basit", "Beginner")}
                className="w-full sm:w-auto inline-flex items-center justify-center rounded-xl border border-[#D9C5B9] bg-[#FAF6F2] hover:border-[#C86442] text-[#231915] font-bold text-sm px-6 py-3 transition-colors"
              >
                Quick Demo Sign In
              </button>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  const featuredCourse = unlockedCourses[0];
  const progressPercent = featuredCourse
    ? Math.round(
        (featuredCourse.completedLectures / featuredCourse.totalLectures) * 100
      )
    : 65;

  const nextBooking = liveBookings[0];

  const sidebarItems: {
    label: DashboardTab;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    { label: "My Dashboard", icon: LayoutDashboard },
    { label: "My Learning Progress", icon: BookOpen },
    { label: "Purchased Patterns", icon: FileText },
    { label: "Live Bookings", icon: Calendar },
    { label: "Profile & Settings", icon: Settings },
  ];

  const triggerPdfDownload = (title: string) => {
    setDownloadToast(`Downloading "${title}.pdf" to your device!`);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF6F2] text-[#231915]">
      <Navbar />

      <div className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-6 md:py-8">
        {/* Mobile Sidebar Toggle */}
        <div className="lg:hidden mb-4 flex items-center justify-between bg-white border border-[#EFE4DD] rounded-xl px-4 py-3">
          <span className="font-serif font-bold text-base text-[#231915]">
            {activeTab}
          </span>
          <button
            type="button"
            onClick={() => setSidebarMobileOpen((prev) => !prev)}
            className="inline-flex items-center gap-1.5 text-sm font-bold text-[#C86442]"
          >
            {sidebarMobileOpen ? (
              <>
                <X className="w-4 h-4" /> Close Menu
              </>
            ) : (
              <>
                <Menu className="w-4 h-4" /> Dashboard Menu
              </>
            )}
          </button>
        </div>

        <div className="flex flex-col lg:flex-row gap-8 items-start">
          {/* Left Navigation Sidebar (w-64 on desktop) */}
          <aside
            aria-label="Student Dashboard Navigation"
            className={`${
              sidebarMobileOpen ? "block" : "hidden"
            } lg:flex w-full lg:w-64 shrink-0 bg-white border border-[#EFE4DD] rounded-2xl p-4 shadow-card flex-col justify-between lg:min-h-[640px] lg:sticky lg:top-28`}
          >
            <nav className="space-y-1">
              {sidebarItems.map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.label;
                return (
                  <button
                    key={item.label}
                    type="button"
                    onClick={() => {
                      setActiveTab(item.label);
                      setSidebarMobileOpen(false);
                    }}
                    className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm transition-colors text-left ${
                      active
                        ? "bg-[#F4E7E0] text-[#C86442] font-bold"
                        : "text-[#5E504A] hover:bg-[#FAF6F2] hover:text-[#231915] font-medium"
                    }`}
                  >
                    <Icon
                      className={`w-4 h-4 shrink-0 ${
                        active ? "text-[#C86442]" : "text-[#8A7B74]"
                      }`}
                    />
                    <span>{item.label}</span>
                  </button>
                );
              })}

              <Link
                href="/free-resources"
                className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-[#5E504A] hover:bg-[#FAF6F2] hover:text-[#231915] transition-colors"
              >
                <FolderOpen className="w-4 h-4 shrink-0 text-[#8A7B74]" aria-hidden="true" />
                <span>Resource Library</span>
              </Link>
            </nav>

            {/* Bottom Support & Sign Out */}
            <div className="pt-4 mt-6 border-t border-[#EFE4DD] space-y-2">
              <Link
                href="/courses#live-coaching"
                className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-bold text-[#5E504A] hover:bg-[#F4E7E0]/70 hover:text-[#C86442] transition-colors"
              >
                <HelpCircle className="w-4 h-4 text-[#C86442] shrink-0" aria-hidden="true" />
                <span>Need Help? Contact Support</span>
              </Link>

              <button
                type="button"
                onClick={logout}
                className="w-full flex items-center gap-2.5 px-3.5 py-2 rounded-xl text-xs font-bold text-[#5E504A] hover:bg-[#FAF6F2] hover:text-[#9E472A] transition-colors"
              >
                <LogOut className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Sign Out</span>
              </button>
            </div>
          </aside>

          {/* Main Dashboard Content */}
          <main className="flex-1 w-full space-y-6">
            {/* Welcome Header */}
            <header className="bg-white border border-[#EFE4DD] rounded-2xl p-6 shadow-card flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h1 className="font-serif font-bold text-2xl sm:text-3xl text-[#231915]">
                  Welcome back, {user.name}!
                </h1>
                <p className="mt-1 text-sm sm:text-base text-[#5E504A]">
                  Stitch by stitch, you’re doing great.
                </p>
              </div>

              <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-bold bg-[#DCE3D6] text-[#4D5E46] self-start sm:self-center shrink-0">
                <UserCheck className="w-3.5 h-3.5" aria-hidden="true" />
                Level: {user.skillLevel} • Active Learner
              </span>
            </header>

            {activeTab === "Profile & Settings" ? (
              <section className="bg-white border border-[#EFE4DD] rounded-2xl p-6 shadow-card space-y-4">
                <h2 className="font-serif font-bold text-xl text-[#231915]">
                  Profile &amp; Account Details
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                  <div className="bg-[#FAF6F2] border border-[#EFE4DD] rounded-xl p-4">
                    <span className="text-xs text-[#5E504A] block">Full Name</span>
                    <span className="font-bold text-[#231915]">{user.name}</span>
                  </div>
                  <div className="bg-[#FAF6F2] border border-[#EFE4DD] rounded-xl p-4">
                    <span className="text-xs text-[#5E504A] block">Email Address</span>
                    <span className="font-bold text-[#231915]">{user.email}</span>
                  </div>
                  <div className="bg-[#FAF6F2] border border-[#EFE4DD] rounded-xl p-4">
                    <span className="text-xs text-[#5E504A] block">Selected Skill Track</span>
                    <span className="font-bold text-[#C86442]">{user.skillLevel}</span>
                  </div>
                  <div className="bg-[#FAF6F2] border border-[#EFE4DD] rounded-xl p-4">
                    <span className="text-xs text-[#5E504A] block">Timezone Sync</span>
                    <span className="font-bold text-[#231915]">
                      Asia/Shanghai (GMT+8) &amp; Local PKT
                    </span>
                  </div>
                </div>
              </section>
            ) : (
              <>
                {/* Main Top Row (2-Column Asymmetric Split) */}
                {(activeTab === "My Dashboard" ||
                  activeTab === "My Learning Progress" ||
                  activeTab === "Live Bookings") && (
                  <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-stretch">
                    {/* Left Card — My Learning Progress */}
                    {(activeTab === "My Dashboard" ||
                      activeTab === "My Learning Progress") &&
                      featuredCourse && (
                        <section
                          aria-label="My Learning Progress"
                          className={`${
                            activeTab === "My Learning Progress"
                              ? "xl:col-span-12"
                              : "xl:col-span-7"
                          } bg-white border border-[#EFE4DD] rounded-2xl p-6 shadow-card flex flex-col justify-between gap-5`}
                        >
                          <div>
                            <div className="flex items-center justify-between gap-2 mb-4">
                              <h2 className="font-serif font-bold text-xl text-[#231915]">
                                My Learning Progress
                              </h2>
                              {featuredCourse.status === "Pending Verification" ? (
                                <button
                                  type="button"
                                  onClick={() =>
                                    simulateAdminApproval("course", featuredCourse.id)
                                  }
                                  className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-[#F7E3DC] text-[#9E472A] hover:bg-[#C86442] hover:text-white transition-colors"
                                >
                                  Pending Verification • Simulate Admin Approval
                                </button>
                              ) : (
                                <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-[#DCE3D6] text-[#4D5E46]">
                                  In Progress
                                </span>
                              )}
                            </div>

                            <div className="flex flex-col sm:flex-row gap-4 items-start">
                              <div className="w-full sm:w-44 shrink-0">
                                <MediaPlaceholder
                                  type="video"
                                  aspectClassName="aspect-[16/10]"
                                  showPlayButton
                                  playButtonVariant="terracotta"
                                  compact
                                  label="Basic Crochet Masterclass Thumbnail"
                                  className="rounded-xl"
                                />
                              </div>

                              <div className="flex-1 min-w-0">
                                <h3 className="font-serif font-bold text-lg text-[#231915]">
                                  {featuredCourse.title}
                                </h3>
                                <p className="mt-1 text-xs sm:text-sm text-[#5E504A]">
                                  Instructor: {featuredCourse.instructor} • Level:{" "}
                                  {featuredCourse.levelLabel}
                                </p>

                                {/* Visual Progress Bar */}
                                <div className="mt-4">
                                  <div className="flex items-center justify-between text-xs font-bold mb-1.5">
                                    <span className="text-[#5E504A]">Course Progress</span>
                                    <span className="text-[#C86442]">
                                      {progressPercent}% Completed
                                    </span>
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

                            {/* Exact Status Lines */}
                            <div className="mt-4 bg-[#FAF6F2] border border-[#EFE4DD] rounded-xl p-3.5 space-y-1 text-xs sm:text-sm">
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
                          </div>

                          <div className="space-y-3">
                            <Link
                              href={`/dashboard/courses/${featuredCourse.id}`}
                              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-[#C86442] hover:bg-[#B25333] text-white font-bold text-sm px-5 py-3 shadow-sm transition-colors"
                            >
                              <Play className="w-4 h-4 fill-current" aria-hidden="true" />
                              Resume Last Watched Lecture
                            </Link>

                            {/* Bottom Metadata Pills */}
                            <div className="flex flex-wrap gap-2 pt-1">
                              <span className="px-3 py-1 rounded-full text-xs font-medium bg-[#F4E7E0] text-[#5E504A]">
                                Lectures Watched: {featuredCourse.completedLectures}/
                                {featuredCourse.totalLectures}
                              </span>
                              <span className="px-3 py-1 rounded-full text-xs font-medium bg-[#F4E7E0] text-[#5E504A]">
                                Last Active: Today
                              </span>
                              <span className="px-3 py-1 rounded-full text-xs font-medium bg-[#F4E7E0] text-[#5E504A]">
                                Estimated Completion: {featuredCourse.estimatedCompletion}
                              </span>
                            </div>
                          </div>
                        </section>
                      )}

                    {/* Right Card — Upcoming 1-on-1 Live Session */}
                    {(activeTab === "My Dashboard" ||
                      activeTab === "Live Bookings") &&
                      nextBooking && (
                        <section
                          aria-label="Upcoming 1-on-1 Live Session"
                          className={`${
                            activeTab === "Live Bookings"
                              ? "xl:col-span-12"
                              : "xl:col-span-5"
                          } bg-[#F4E7E0] border border-[#EBD7CC] rounded-2xl p-6 shadow-card flex flex-col justify-between gap-5`}
                        >
                          <div>
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-xs font-bold uppercase tracking-wider text-[#9E472A]">
                                Upcoming 1-on-1 Live Session
                              </span>

                              {nextBooking.status === "Pending Verification" ? (
                                <button
                                  type="button"
                                  onClick={() =>
                                    simulateAdminApproval("live", nextBooking.id)
                                  }
                                  className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-white text-[#9E472A] border border-[#E4C7B9] hover:bg-[#C86442] hover:text-white transition-colors"
                                >
                                  Pending Verification • Approve
                                </button>
                              ) : (
                                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#DCE3D6] text-[#4D5E46]">
                                  Confirmed
                                </span>
                              )}
                            </div>

                            <h2 className="mt-2 font-serif font-bold text-xl text-[#231915]">
                              {nextBooking.title}
                            </h2>

                            <div className="mt-4 bg-white/90 border border-[#EBD7CC] rounded-xl p-4 space-y-2.5 text-sm">
                              <div className="flex items-start gap-2.5">
                                <Calendar
                                  className="w-4 h-4 text-[#C86442] shrink-0 mt-0.5"
                                  aria-hidden="true"
                                />
                                <div>
                                  <p className="font-bold text-[#231915]">
                                    {nextBooking.dateLabel}
                                  </p>
                                  <p className="text-xs text-[#5E504A]">
                                    {nextBooking.gmt8Time} ({nextBooking.pktTime})
                                  </p>
                                </div>
                              </div>

                              <div className="flex items-center gap-2.5 text-xs sm:text-sm text-[#5E504A]">
                                <Video
                                  className="w-4 h-4 text-[#C86442] shrink-0"
                                  aria-hidden="true"
                                />
                                <span>
                                  Mentor:{" "}
                                  <strong className="text-[#231915]">
                                    {nextBooking.mentor}
                                  </strong>{" "}
                                  • via {nextBooking.platform}
                                </span>
                              </div>

                              <p className="text-xs sm:text-sm text-[#5E504A] pt-1 border-t border-[#EFE4DD]">
                                Topic:{" "}
                                <span className="font-medium text-[#231915]">
                                  {nextBooking.topic}
                                </span>
                              </p>
                            </div>
                          </div>

                          <div className="space-y-2.5">
                            <Link
                              href={`/dashboard/live-class/${nextBooking.id}`}
                              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#C86442] hover:bg-[#B25333] text-white font-bold text-sm px-5 py-3 shadow-sm transition-colors"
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
                        </section>
                      )}
                  </div>
                )}

                {/* Extra Courses List when user adds more courses */}
                {activeTab === "My Learning Progress" &&
                  unlockedCourses.length > 1 && (
                    <section className="bg-white border border-[#EFE4DD] rounded-2xl p-6 shadow-card">
                      <h2 className="font-serif font-bold text-xl text-[#231915] mb-4">
                        All Enrolled Courses ({unlockedCourses.length})
                      </h2>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {unlockedCourses.map((course) => (
                          <div
                            key={course.id}
                            className="border border-[#EFE4DD] rounded-xl p-4 flex items-center justify-between gap-3 bg-[#FAF6F2]"
                          >
                            <div>
                              <p className="font-serif font-bold text-base text-[#231915]">
                                {course.title}
                              </p>
                              <p className="text-xs text-[#5E504A] mt-0.5">
                                {course.completedLectures}/{course.totalLectures}{" "}
                                lectures • {course.status}
                              </p>
                            </div>
                            {course.status === "Pending Verification" ? (
                              <button
                                type="button"
                                onClick={() =>
                                  simulateAdminApproval("course", course.id)
                                }
                                className="px-3 py-1.5 rounded-lg text-xs font-bold bg-[#F7E3DC] text-[#9E472A] hover:bg-[#C86442] hover:text-white transition-colors shrink-0"
                              >
                                Simulate Admin Approval
                              </button>
                            ) : (
                              <Link
                                href={`/dashboard/courses/${course.id}`}
                                className="px-3 py-1.5 rounded-lg text-xs font-bold bg-[#C86442] text-white hover:bg-[#B25333] shrink-0"
                              >
                                Open
                              </Link>
                            )}
                          </div>
                        ))}
                      </div>
                    </section>
                  )}

                {/* Main Bottom Row (3-Column Grid) */}
                {(activeTab === "My Dashboard" ||
                  activeTab === "Purchased Patterns") && (
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
                    {/* Card 1 — Unlocked PDF Patterns */}
                    <section
                      aria-label="Unlocked PDF Patterns"
                      className={`${
                        activeTab === "Purchased Patterns" ? "lg:col-span-3" : ""
                      } bg-white border border-[#EFE4DD] rounded-2xl p-5 shadow-card flex flex-col justify-between gap-4`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2 mb-4">
                          <h2 className="font-serif font-bold text-lg text-[#231915]">
                            Unlocked PDF Patterns
                          </h2>
                          <Link
                            href="/patterns"
                            className="text-xs font-bold text-[#C86442] hover:underline"
                          >
                            Browse More
                          </Link>
                        </div>

                        <ul className="space-y-3">
                          {unlockedPatterns.map((pattern) => (
                            <li
                              key={`${pattern.slug}-${pattern.purchasedAt}`}
                              className="bg-[#FAF6F2] border border-[#EFE4DD] rounded-xl p-3 flex items-center justify-between gap-3"
                            >
                              <div className="min-w-0">
                                <p className="text-sm font-bold text-[#231915] truncate">
                                  {pattern.title}
                                </p>
                                <div className="mt-1 flex flex-wrap items-center gap-1.5">
                                  <span className="text-[11px] text-[#5E504A]">
                                    {pattern.tierLabel}
                                  </span>
                                  {pattern.status === "Pending Verification" && (
                                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#F7E3DC] text-[#9E472A]">
                                      Pending Verification
                                    </span>
                                  )}
                                </div>
                              </div>

                              {pattern.status === "Pending Verification" ? (
                                <button
                                  type="button"
                                  onClick={() =>
                                    simulateAdminApproval("pattern", pattern.slug)
                                  }
                                  className="shrink-0 px-2.5 py-1.5 rounded-lg bg-[#F7E3DC] text-[#9E472A] hover:bg-[#C86442] hover:text-white text-[11px] font-bold transition-colors"
                                >
                                  Simulate Admin Approval
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => triggerPdfDownload(pattern.title)}
                                  className="shrink-0 inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#C86442] hover:bg-[#B25333] text-white text-xs font-bold transition-colors"
                                >
                                  <Download className="w-3.5 h-3.5" aria-hidden="true" />
                                  Download PDF
                                </button>
                              )}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </section>

                    {activeTab === "My Dashboard" && (
                      <>
                        {/* Card 2 — Learning Stats */}
                        <section
                          aria-label="Learning Stats"
                          className="bg-white border border-[#EFE4DD] rounded-2xl p-5 shadow-card flex flex-col justify-between"
                        >
                          <div>
                            <h2 className="font-serif font-bold text-lg text-[#231915] mb-4">
                              Learning Stats
                            </h2>

                            <dl className="divide-y divide-[#EFE4DD] text-sm">
                              <div className="py-3 flex items-center justify-between">
                                <dt className="text-[#5E504A]">Courses in Progress</dt>
                                <dd className="font-bold text-[#231915]">
                                  {unlockedCourses.length}
                                </dd>
                              </div>
                              <div className="py-3 flex items-center justify-between">
                                <dt className="text-[#5E504A]">Completed Courses</dt>
                                <dd className="font-bold text-[#231915]">3</dd>
                              </div>
                              <div className="py-3 flex items-center justify-between">
                                <dt className="text-[#5E504A]">Total Hours Watched</dt>
                                <dd className="font-bold text-[#C86442]">18.5 hrs</dd>
                              </div>
                              <div className="py-3 flex items-center justify-between">
                                <dt className="text-[#5E504A]">Certificates Earned</dt>
                                <dd className="font-bold text-[#4D5E46] inline-flex items-center gap-1">
                                  <Award className="w-4 h-4" aria-hidden="true" />2
                                </dd>
                              </div>
                            </dl>
                          </div>

                          <p className="mt-4 text-xs text-[#5E504A] bg-[#F9EFEA] rounded-xl px-3 py-2.5">
                            You kept your stitch streak going 4 days this week!
                          </p>
                        </section>

                        {/* Card 3 — My Recent Achievements & Next Up */}
                        <section
                          aria-label="My Recent Achievements and Next Up"
                          className="bg-white border border-[#EFE4DD] rounded-2xl p-5 shadow-card flex flex-col justify-between gap-4"
                        >
                          <div>
                            <h2 className="font-serif font-bold text-lg text-[#231915] mb-4">
                              My Recent Achievements &amp; Next Up
                            </h2>

                            {/* Milestone Badge */}
                            <div className="bg-[#DCE3D6]/70 border border-[#DCE3D6] rounded-xl p-3.5 flex items-center gap-3">
                              <div className="w-9 h-9 rounded-full bg-[#4D5E46] text-white flex items-center justify-center shrink-0">
                                <Sparkles className="w-4 h-4" aria-hidden="true" />
                              </div>
                              <div>
                                <p className="text-xs font-bold uppercase tracking-wider text-[#4D5E46]">
                                  Milestone Badge
                                </p>
                                <p className="text-sm font-bold text-[#231915]">
                                  Magic Ring Badge Unlocked!
                                </p>
                              </div>
                            </div>

                            {/* Next Lecture Box */}
                            <div className="mt-4 bg-[#FAF6F2] border border-[#EFE4DD] rounded-xl p-4">
                              <p className="text-xs font-bold uppercase tracking-wider text-[#C86442]">
                                Next Lecture
                              </p>
                              <p className="mt-1 text-sm font-bold text-[#231915] leading-snug">
                                Lecture 15 - Shaping the Ears &amp; Embroidering Details
                              </p>
                              <p className="mt-1.5 inline-flex items-center gap-1 text-xs text-[#5E504A]">
                                <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                                14 mins • Step-by-step video
                              </p>
                            </div>
                          </div>

                          <Link
                            href="/dashboard/courses/basic-crochet-masterclass?lecture=15"
                            className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-[#C86442] text-[#C86442] hover:bg-[#C86442] hover:text-white font-bold text-sm px-4 py-2.5 transition-colors"
                          >
                            <Play className="w-4 h-4" aria-hidden="true" />
                            Watch Next
                          </Link>
                        </section>
                      </>
                    )}
                  </div>
                )}
              </>
            )}
          </main>
        </div>
      </div>

      <Footer />

      {/* Download Confirmation Toast */}
      {downloadToast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 bg-white border border-[#DCE3D6] rounded-2xl px-4 py-3 shadow-xl flex items-center gap-3 max-w-sm"
        >
          <CheckCircle2 className="w-5 h-5 text-[#4D5E46] shrink-0" aria-hidden="true" />
          <p className="text-xs sm:text-sm font-bold text-[#231915]">{downloadToast}</p>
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
