"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ArrowLeft,
  Bell,
  BookOpen,
  Calendar,
  FileText,
  FolderOpen,
  HelpCircle,
  LayoutDashboard,
  LogOut,
  Menu,
  Search,
  Settings,
  X,
} from "lucide-react";
import { MimsyLogo } from "@/components/MimsyLogo";
import { MediaPlaceholder } from "@/components/MediaPlaceholder";
import { useAuth } from "@/context/AuthContext";

const SIDEBAR_LINKS = [
  { label: "My Dashboard", href: "/dashboard", icon: LayoutDashboard, exact: true },
  { label: "My Courses", href: "/dashboard/courses", icon: BookOpen, exact: false },
  {
    label: "Purchased Patterns",
    href: "/dashboard/patterns",
    icon: FileText,
    exact: false,
  },
  {
    label: "Live 1-on-1 Classes",
    href: "/dashboard/live-class",
    icon: Calendar,
    exact: false,
  },
  {
    label: "Resource Library",
    href: "/dashboard/resources",
    icon: FolderOpen,
    exact: false,
  },
  {
    label: "Profile & Settings",
    href: "/dashboard/settings",
    icon: Settings,
    exact: false,
  },
];

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, isHydrated, logout, login } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [bellOpen, setBellOpen] = useState(false);
  const [portalSearch, setPortalSearch] = useState("");

  const isRouteActive = (href: string, exact: boolean) => {
    if (exact) return pathname === href;
    return pathname === href || pathname?.startsWith(`${href}/`);
  };

  const handlePortalSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = portalSearch.trim();
    if (!q) return;
    if (q.toLowerCase().includes("course") || q.toLowerCase().includes("lecture")) {
      router.push("/dashboard/courses");
    } else {
      router.push("/dashboard/patterns");
    }
  };

  if (!isHydrated) {
    return (
      <div className="min-h-screen bg-[#FAF6F2] flex items-center justify-center text-sm text-[#5E504A]">
        Loading your learning studio...
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-[#FAF6F2] flex flex-col items-center justify-center p-4">
        <div className="mb-6">
          <MimsyLogo variant="brand" />
        </div>
        <div className="w-full max-w-md bg-white border border-[#EFE4DD] rounded-2xl p-8 text-center shadow-card">
          <h1 className="font-serif font-bold text-3xl text-[#231915]">
            Sign In to Your Portal
          </h1>
          <p className="mt-3 text-sm sm:text-base text-[#5E504A]">
            Access your unlocked crochet PDF patterns, resume video lessons, and
            join your live 1-on-1 calls with Mimsy.
          </p>
          <div className="mt-6 flex flex-col gap-3">
            <Link
              href="/login?redirect=/dashboard"
              className="w-full inline-flex items-center justify-center rounded-xl bg-[#C86442] hover:bg-[#B25333] text-white font-bold text-sm px-6 py-3 shadow-sm transition-colors"
            >
              Sign In to Account
            </Link>
            <button
              type="button"
              onClick={() =>
                void login(
                  "haseeb@mimsy.crafts",
                  "demo-password",
                  "Haseeb Basit",
                  "Beginner"
                )
              }
              className="w-full inline-flex items-center justify-center rounded-xl border border-[#D9C5B9] bg-[#FAF6F2] hover:border-[#C86442] text-[#231915] font-bold text-sm px-6 py-3 transition-colors"
            >
              Quick Demo Sign In
            </button>
            <Link
              href="/"
              className="mt-1 text-xs font-bold text-[#C86442] hover:underline"
            >
              ← Back to Storefront
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const sidebarContent = (
    <>
      <div className="space-y-6">
        {/* Top MIMSY Logo */}
        <div>
          <MimsyLogo variant="brand" />
        </div>

        {/* Student Profile Card */}
        <div className="bg-white/90 border border-[#EBD7CC] rounded-2xl p-3.5 flex items-center gap-3 shadow-sm">
          <div className="w-11 h-11 shrink-0">
            <MediaPlaceholder
              type="portrait"
              src={user.avatarUrl || undefined}
              aspectClassName="aspect-square"
              compact
              label="Avatar"
              className="rounded-full h-full"
            />
          </div>
          <div className="min-w-0">
            <p className="font-serif font-bold text-sm text-[#231915] truncate">
              {user.name}
            </p>
            <p className="text-[11px] font-medium text-[#5E504A] truncate">
              Student • Level: {user.skillLevel}
            </p>
            <p className="text-[11px] font-bold text-[#C86442]">
              Active Days: {user.activeDays ?? 12}
            </p>
          </div>
        </div>

        {/* 6 Portal Navigation Links */}
        <nav aria-label="Student Portal Navigation" className="space-y-1">
          {SIDEBAR_LINKS.map((item) => {
            const Icon = item.icon;
            const active = isRouteActive(item.href, item.exact);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm transition-all ${
                  active
                    ? "bg-[#C86442] text-white font-medium shadow-sm"
                    : "text-[#5E504A] hover:bg-white/75 hover:text-[#231915] font-medium"
                }`}
              >
                <Icon
                  className={`w-4 h-4 shrink-0 ${
                    active ? "text-white" : "text-[#8A7B74]"
                  }`}
                  aria-hidden="true"
                />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Bottom Storefront & Support Links */}
      <div className="pt-5 mt-6 border-t border-[#EBD7CC] space-y-1.5">
        <Link
          href="/"
          className="flex items-center gap-2.5 px-3.5 py-2 rounded-xl text-xs font-bold text-[#C86442] hover:bg-white/75 transition-colors"
        >
          <ArrowLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>← Back to Storefront</span>
        </Link>

        <Link
          href="/courses#live-coaching"
          className="flex items-center gap-2.5 px-3.5 py-2 rounded-xl text-xs font-bold text-[#5E504A] hover:bg-white/75 hover:text-[#231915] transition-colors"
        >
          <HelpCircle className="w-4 h-4 text-[#C86442] shrink-0" aria-hidden="true" />
          <span>Need Help? Contact Support</span>
        </Link>

        <button
          type="button"
          onClick={logout}
          className="w-full flex items-center gap-2.5 px-3.5 py-2 rounded-xl text-xs font-bold text-[#5E504A] hover:bg-white/75 hover:text-[#9E472A] transition-colors"
        >
          <LogOut className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Sign Out</span>
        </button>
      </div>
    </>
  );

  return (
    <div className="min-h-screen flex bg-[#FAF6F2] text-[#231915]">
      {/* Desktop Persistent Left Sidebar */}
      <aside
        aria-label="Desktop Student Sidebar"
        className="w-64 shrink-0 bg-[#F4E7E0]/90 border-r border-[#EBD7CC] hidden lg:flex flex-col justify-between p-5 sticky top-0 h-screen overflow-y-auto"
      >
        {sidebarContent}
      </aside>

      {/* Main Workspace Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Utility Bar inside Workspace */}
        <header className="sticky top-0 z-40 bg-[#FAF6F2]/95 backdrop-blur-md border-b border-[#EFE4DD] px-4 sm:px-6 lg:px-8 py-3">
          <div className="max-w-6xl mx-auto flex items-center justify-between gap-3">
            {/* Mobile Drawer Toggle */}
            <div className="flex items-center gap-3 lg:hidden">
              <button
                type="button"
                onClick={() => setMobileMenuOpen((prev) => !prev)}
                aria-label={mobileMenuOpen ? "Close portal menu" : "Open portal menu"}
                aria-expanded={mobileMenuOpen}
                className="p-2 rounded-xl border border-[#E5D8D0] bg-white text-[#231915] hover:border-[#C86442]"
              >
                {mobileMenuOpen ? (
                  <X className="w-5 h-5" />
                ) : (
                  <Menu className="w-5 h-5" />
                )}
              </button>
              <span className="font-serif font-bold text-lg text-[#C86442]">
                MIMSY
              </span>
            </div>

            {/* Quick Search Bar */}
            <form
              onSubmit={handlePortalSearch}
              className="relative flex-1 max-w-md hidden sm:block"
            >
              <Search
                className="w-4 h-4 text-[#5E504A] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={portalSearch}
                onChange={(e) => setPortalSearch(e.target.value)}
                placeholder="Search your courses, patterns, or lessons..."
                aria-label="Search your portal library"
                className="w-full bg-white border border-[#E5D8D0] focus:border-[#C86442] focus:outline-none rounded-xl pl-10 pr-4 py-2 text-sm text-[#231915] placeholder:text-[#8A7B74]"
              />
            </form>

            {/* Right Utility Controls */}
            <div className="flex items-center gap-2.5 ml-auto relative">
              <Link
                href="/courses#live-coaching"
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#E5D8D0] bg-white hover:border-[#C86442] px-3 py-2 text-xs font-bold text-[#5E504A] hover:text-[#C86442] transition-colors"
              >
                <HelpCircle className="w-3.5 h-3.5 text-[#C86442]" aria-hidden="true" />
                Help
              </Link>

              <button
                type="button"
                onClick={() => setBellOpen((prev) => !prev)}
                aria-label="Notifications"
                className="relative p-2 rounded-xl border border-[#E5D8D0] bg-white text-[#231915] hover:border-[#C86442] transition-colors"
              >
                <Bell className="w-4 h-4" aria-hidden="true" />
                <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#C86442]" />
              </button>

              {bellOpen && (
                <div className="absolute right-0 top-12 w-72 bg-white border border-[#EFE4DD] rounded-2xl p-4 shadow-xl z-50 text-xs space-y-2.5 animate-modal-pop">
                  <p className="font-bold text-[#231915]">Recent Updates</p>
                  <div className="bg-[#FAF6F2] rounded-xl p-2.5 text-[#5E504A]">
                    <span className="font-bold text-[#231915] block">
                      Upcoming 1-on-1 Session
                    </span>
                    Thursday, Dec 17 • 2:30 PM (GMT+8) with Mimsy
                  </div>
                  <div className="bg-[#FAF6F2] rounded-xl p-2.5 text-[#5E504A]">
                    <span className="font-bold text-[#231915] block">
                      New Free Stitch Guide
                    </span>
                    Invisible Decrease notes added to Resource Library.
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Mobile Drawer */}
          {mobileMenuOpen && (
            <div className="lg:hidden mt-3 bg-[#F4E7E0] border border-[#EBD7CC] rounded-2xl p-5 space-y-5 animate-fade-up">
              {sidebarContent}
            </div>
          )}
        </header>

        {/* Main Portal Content */}
        <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 md:py-8">
          {children}
        </main>
      </div>
    </div>
  );
}
