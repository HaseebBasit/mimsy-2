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

export function StudentDashboardShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, isHydrated, logout } = useAuth();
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
      <main id="main-content" tabIndex={-1} aria-busy="true" className="min-h-screen bg-[#FAF6F2] flex items-center justify-center text-sm text-[#5E504A] focus:outline-none">
        Loading your learning studio...
      </main>
    );
  }

  if (!user) {
    return (
      <main id="main-content" tabIndex={-1} className="min-h-screen bg-[#FAF6F2] flex flex-col items-center justify-center p-4 focus:outline-none">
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
              className="w-full min-h-[44px] inline-flex items-center justify-center rounded-xl bg-[#9E4427] hover:bg-[#85381F] text-white font-bold text-sm px-6 py-3 shadow-sm transition-colors"
            >
              Sign In to Account
            </Link>
            <Link
              href="/signup?redirect=/dashboard"
              className="w-full min-h-[44px] inline-flex items-center justify-center rounded-xl border border-[#D9C5B9] bg-[#FAF6F2] hover:border-[#9E4427] text-[#231915] hover:text-[#9E4427] font-bold text-sm px-6 py-3 transition-colors"
            >
              Create Free Account
            </Link>
            <Link
              href="/"
              className="mt-1 min-h-[44px] inline-flex items-center justify-center text-xs font-bold text-[#9E4427] hover:text-[#85381F] hover:underline"
            >
              ← Back to Storefront
            </Link>
          </div>
        </div>
      </main>
    );
  }

  const sidebarContent = (
    <>
      <div className="space-y-4">
        {/* Top MIMSY Logo */}
        <div>
          <MimsyLogo variant="brand" />
        </div>

        {/* Student Profile Card */}
        <div className="bg-white/90 border border-[#EBD7CC] rounded-2xl p-3 flex items-center gap-3 shadow-sm">
          <div className="w-10 h-10 shrink-0">
            <MediaPlaceholder
              type="portrait"
              src={user.avatarUrl || undefined}
              aspectClassName="aspect-square"
              compact
              iconOnly
              label="Avatar"
              className="rounded-full h-full"
            />
          </div>
          <div className="min-w-0">
            <p className="font-serif font-bold text-sm text-[#231915] truncate">
              {user.name}
            </p>
            <p className="text-xs font-medium text-[#5E504A] truncate">
              Student • Level: {user.skillLevel}
            </p>
            <p className="text-xs font-bold text-[#9E4427]">
              Active Days: {user.activeDays ?? 1}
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
                className={`min-h-[44px] flex items-center gap-3 px-3.5 py-2 rounded-xl text-sm transition-all ${
                  active
                    ? "bg-[#9E4427] text-white font-medium shadow-sm"
                    : "text-[#5E504A] hover:bg-white/75 hover:text-[#231915] font-medium"
                }`}
              >
                <Icon
                  className={`w-4 h-4 shrink-0 ${
                    active ? "text-white" : "text-[#5E504A]"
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
      <div className="pt-4 mt-4 border-t border-[#EBD7CC] space-y-1">
        <Link
          href="/"
          className="min-h-[44px] flex items-center gap-2.5 px-3.5 py-2 rounded-xl text-xs font-bold text-[#9E4427] hover:bg-white/75 transition-colors"
        >
          <ArrowLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>← Back to Storefront</span>
        </Link>

        <Link
          href="/courses#live-coaching"
          className="min-h-[44px] flex items-center gap-2.5 px-3.5 py-2 rounded-xl text-xs font-bold text-[#5E504A] hover:bg-white/75 hover:text-[#231915] transition-colors"
        >
          <HelpCircle className="w-4 h-4 text-[#9E4427] shrink-0" aria-hidden="true" />
          <span>Need Help? Contact Support</span>
        </Link>

        <button
          type="button"
          onClick={logout}
          className="w-full min-h-[44px] flex items-center gap-2.5 px-3.5 py-2 rounded-xl text-xs font-bold text-[#5E504A] hover:bg-white/75 hover:text-[#9E4427] transition-colors"
        >
          <LogOut className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Sign Out</span>
        </button>
      </div>
    </>
  );

  return (
    <div className="min-h-screen lg:h-screen lg:overflow-hidden flex flex-col lg:flex-row bg-[#FAF6F2] text-[#231915]">
      {/* Desktop Viewport-Fixed Full-Height Left Sidebar */}
      <aside
        aria-label="Desktop Student Sidebar"
        className="hidden lg:flex lg:flex-col lg:justify-between lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:w-64 lg:shrink-0 lg:h-screen lg:overflow-y-auto border-r border-[#EBD7CC] bg-[#F4E7E0] p-4"
      >
        {sidebarContent}
      </aside>

      {/* Mobile Slide-Over Sidebar Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="fixed inset-0 bg-[#231915]/45 backdrop-blur-[1px]"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="fixed inset-y-0 left-0 z-50 w-72 max-w-[85vw] bg-[#F4E7E0] border-r border-[#EBD7CC] flex flex-col justify-between p-5 overflow-y-auto shadow-2xl">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              aria-label="Close portal menu"
              className="absolute top-3 right-3 min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-full text-[#5E504A] hover:bg-white/70"
            >
              <X className="w-5 h-5" />
            </button>
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Right-Side Independently Scrollable Workspace */}
      <div className="flex-1 min-w-0 lg:pl-64 lg:h-screen lg:overflow-y-auto flex flex-col">
        {/* Top Sticky Utility Bar */}
        <header className="sticky top-0 z-20 shrink-0 bg-[#FAF6F2]/95 backdrop-blur-md border-b border-[#EFE4DD] px-4 sm:px-6 lg:px-8 py-3">
          <div className="max-w-6xl mx-auto flex items-center justify-between gap-3">
            {/* Mobile Drawer Toggle */}
            <div className="flex items-center gap-3 lg:hidden shrink-0">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                aria-label="Open portal menu"
                aria-expanded={mobileMenuOpen}
                className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-xl border border-[#E5D8D0] bg-white text-[#231915] hover:border-[#9E4427]"
              >
                <Menu className="w-5 h-5" />
              </button>
              <span className="font-serif font-bold text-lg text-[#9E4427]">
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
                className="w-full min-h-[44px] bg-white border border-[#E5D8D0] focus:border-[#9E4427] focus-visible:ring-2 focus-visible:ring-[#9E4427] focus-visible:ring-offset-1 rounded-xl pl-10 pr-4 py-2 text-sm text-[#231915] placeholder:text-[#6E5E57]"
              />
            </form>

            {/* Right Utility Controls */}
            <div className="flex items-center gap-2.5 ml-auto relative">
              <Link
                href="/courses#live-coaching"
                className="min-h-[44px] inline-flex items-center gap-1.5 rounded-xl border border-[#E5D8D0] bg-white hover:border-[#9E4427] px-3 py-2 text-xs font-bold text-[#5E504A] hover:text-[#9E4427] transition-colors"
              >
                <HelpCircle className="w-3.5 h-3.5 text-[#9E4427]" aria-hidden="true" />
                Help
              </Link>

              <button
                type="button"
                onClick={() => setBellOpen((prev) => !prev)}
                aria-label="Notifications"
                className="relative min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-xl border border-[#E5D8D0] bg-white text-[#231915] hover:border-[#9E4427] transition-colors"
              >
                <Bell className="w-4 h-4" aria-hidden="true" />
              </button>

              {bellOpen && (
                <div className="absolute right-0 top-12 w-72 bg-white border border-[#EFE4DD] rounded-2xl p-4 shadow-xl z-50 text-xs space-y-2 animate-modal-pop">
                  <p className="font-bold text-[#231915]">Studio Notifications</p>
                  <p className="text-[#5E504A]">
                    Your verified pattern unlocks, course updates, and live 1-on-1 call links appear here automatically.
                  </p>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Scrollable Page Content */}
        <main
          id="main-content"
          tabIndex={-1}
          className="w-full px-4 sm:px-6 lg:px-8 pt-4 sm:pt-6 pb-8 focus:outline-none"
        >
          <div className="max-w-6xl w-full mx-auto">{children}</div>
        </main>
      </div>
    </div>
  );
}
