"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ArrowLeft,
  Bell,
  BookOpen,
  Calendar,
  Clock,
  LayoutDashboard,
  LogOut,
  Menu,
  Receipt,
  Search,
  Settings,
  Users,
  X,
} from "lucide-react";
import { MediaPlaceholder } from "@/components/MediaPlaceholder";
import { MimsyMark } from "@/components/MimsyLogo";
import {
  ADMIN_SESSION_EXPIRED_EVENT,
  type AdminProfile,
  fetchAdminMeApi,
  fetchAdminOverviewApi,
  setStoredAdminToken,
} from "@/lib/api";

const ADMIN_NAV_LINKS = [
  { label: "Overview", href: "/admin", icon: LayoutDashboard, exact: true },
  {
    label: "Patterns & Courses",
    href: "/admin/catalog",
    icon: BookOpen,
    exact: false,
  },
  {
    label: "Live Class Slots",
    href: "/admin/live-slots",
    icon: Calendar,
    exact: false,
  },
  {
    label: "Order Verification",
    href: "/admin/orders",
    icon: Receipt,
    exact: false,
    hasBadge: true,
  },
  {
    label: "Student Progress",
    href: "/admin/student-progress",
    icon: Users,
    exact: false,
  },
  { label: "Settings", href: "/admin/settings", icon: Settings, exact: false },
];

function formatChinaTime(): string {
  try {
    return new Intl.DateTimeFormat("en-US", {
      timeZone: "Asia/Shanghai",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    }).format(new Date());
  } catch {
    return "06:00 PM";
  }
}

export default function AdminPortalGuardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();

  const [authorized, setAuthorized] = useState(false);
  const [admin, setAdmin] = useState<AdminProfile | null>(null);
  const [pendingCount, setPendingCount] = useState<number>(0);
  const [chinaTimeLabel, setChinaTimeLabel] = useState<string>("CST GMT+8");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchInput, setSearchInput] = useState("");
  const [bellNoticeOpen, setBellNoticeOpen] = useState(false);

  useEffect(() => {
    let active = true;

    fetchAdminMeApi().then((res) => {
      if (!active) return;
      if (!res.ok || !res.admin || res.admin.role !== "admin") {
        setStoredAdminToken(null);
        router.replace("/admin/login");
        return;
      }
      setAdmin(res.admin);
      setAuthorized(true);

      fetchAdminOverviewApi().then((overviewRes) => {
        if (!active) return;
        if (overviewRes.source === "api") {
          setPendingCount(overviewRes.data.pendingReceiptsCount);
        }
      });
    });

    setChinaTimeLabel(`${formatChinaTime()} (CST GMT+8)`);
    const timer = setInterval(() => {
      setChinaTimeLabel(`${formatChinaTime()} (CST GMT+8)`);
    }, 30000);

    const handlePendingUpdated = (e: Event) => {
      const custom = e as CustomEvent<number>;
      if (typeof custom.detail === "number") {
        setPendingCount(custom.detail);
      }
    };
    window.addEventListener("mimsy-admin-pending-updated", handlePendingUpdated);

    const handleSessionExpired = () => {
      setStoredAdminToken(null);
      router.replace("/admin/login?expired=1");
    };
    window.addEventListener(ADMIN_SESSION_EXPIRED_EVENT, handleSessionExpired);

    return () => {
      active = false;
      clearInterval(timer);
      window.removeEventListener(ADMIN_SESSION_EXPIRED_EVENT, handleSessionExpired);
      window.removeEventListener(
        "mimsy-admin-pending-updated",
        handlePendingUpdated
      );
    };
  }, [router]);

  const handleSignOut = () => {
    setStoredAdminToken(null);
    router.replace("/admin/login");
  };

  const isRouteActive = (href: string, exact: boolean) => {
    if (exact) return pathname === href;
    return pathname === href || pathname?.startsWith(`${href}/`);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchInput.trim()) return;
    router.push("/admin/orders");
  };

  if (!authorized) {
    return (
      <div className="min-h-screen bg-[#FAF6F2] flex items-center justify-center p-6 text-sm text-[#5E504A]">
        Verifying instructor administrator session...
      </div>
    );
  }

  const sidebarContent = (
    <>
      <div className="space-y-4">
        {/* Top Brand Header */}
        <Link href="/admin" className="flex items-center gap-3 group">
          <MimsyMark
            color="#9E4427"
            size={34}
            className="transition-transform group-hover:scale-105"
          />
          <div>
            <p className="font-serif font-bold text-lg tracking-wide text-[#9E4427] leading-none">
              MIMSY ADMIN
            </p>
            <p className="text-xs font-medium text-[#5E504A] mt-1">
              Crochet Control Portal
            </p>
          </div>
        </Link>

        {/* 6 Admin Sidebar Navigation Links */}
        <nav aria-label="Admin Portal Navigation" className="space-y-1">
          {ADMIN_NAV_LINKS.map((item) => {
            const Icon = item.icon;
            const active = isRouteActive(item.href, item.exact);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className={`min-h-[44px] flex items-center justify-between gap-2 px-3.5 py-2 rounded-xl text-sm transition-all ${
                  active
                    ? "bg-[#F7E3DC] text-[#9E4427] border border-[#EBD7CC] font-semibold"
                    : "text-[#5E504A] hover:bg-white/75 hover:text-[#231915] font-medium border border-transparent"
                }`}
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <Icon
                    className={`w-4 h-4 shrink-0 ${
                      active ? "text-[#9E4427]" : "text-[#5E504A]"
                    }`}
                    aria-hidden="true"
                  />
                  <span className="truncate">{item.label}</span>
                </span>

                {item.hasBadge && pendingCount > 0 && (
                  <span className="rounded-full bg-[#9E4427] text-white px-2 py-0.5 text-xs font-bold shrink-0">
                    {pendingCount}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Bottom Storefront & Sign Out Links */}
      <div className="pt-4 mt-4 border-t border-[#EBD7CC] space-y-1">
        <Link
          href="/"
          className="min-h-[44px] flex items-center gap-2.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-[#9E4427] hover:bg-white/75 transition-colors"
        >
          <ArrowLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>← View Public Storefront</span>
        </Link>

        <button
          type="button"
          onClick={handleSignOut}
          className="w-full min-h-[44px] flex items-center gap-2.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-[#5E504A] hover:bg-white/75 hover:text-[#9E4427] transition-colors"
        >
          <LogOut className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Sign Out Admin</span>
        </button>
      </div>
    </>
  );

  return (
    <div className="min-h-screen lg:h-screen lg:overflow-hidden flex flex-col lg:flex-row bg-[#FAF6F2] text-[#231915]">
      {/* Desktop Viewport-Fixed Full-Height Left Sidebar */}
      <aside
        aria-label="Desktop Admin Sidebar"
        className="hidden lg:flex lg:flex-col lg:justify-between lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:w-64 lg:shrink-0 lg:h-screen lg:overflow-y-auto border-r border-[#EBD7CC] bg-[#F4E7E0] p-4"
      >
        {sidebarContent}
      </aside>

      {/* Mobile Slide-Over Drawer Sidebar */}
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
              aria-label="Close admin sidebar"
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
        {/* Top Sticky Workspace Bar */}
        <header className="sticky top-0 z-20 shrink-0 border-b border-[#EFE4DD] bg-[#FAF6F2]/95 backdrop-blur-xs px-4 sm:px-8 py-3.5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3 flex-1 min-w-[200px] max-w-md">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                aria-label="Open admin navigation"
                className="lg:hidden shrink-0 min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-xl border border-[#EBD7CC] bg-white text-[#231915]"
              >
                <Menu className="w-5 h-5" />
              </button>

              <form onSubmit={handleSearchSubmit} className="relative flex-1">
                <Search className="w-4 h-4 text-[#7D6C63] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  placeholder="Search orders, students, patterns..."
                  className="w-full rounded-full border border-[#E6D6CC] bg-white pl-10 pr-4 py-2 text-xs sm:text-sm text-[#231915] placeholder:text-[#9C8B82] focus:border-[#C86442] focus:outline-none"
                />
              </form>
            </div>

            <div className="flex items-center gap-3">
              {/* China GMT+8 Live Clock Pill */}
              <span className="hidden sm:inline-flex items-center gap-1.5 rounded-full bg-white border border-[#EFE4DD] px-3.5 py-1.5 text-xs font-semibold text-[#231915]">
                <Clock className="w-3.5 h-3.5 text-[#9E4427]" />
                {chinaTimeLabel}
              </span>

              {/* Notification Bell */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setBellNoticeOpen((prev) => !prev)}
                  aria-label="Pending receipt notifications"
                  className="relative h-9 w-9 rounded-full bg-white border border-[#EFE4DD] flex items-center justify-center text-[#5E504A] hover:border-[#C86442] transition-colors"
                >
                  <Bell className="w-4 h-4" />
                  {pendingCount > 0 && (
                    <span className="absolute -top-1 -right-1 h-4 min-w-[16px] px-1 rounded-full bg-[#9E4427] text-white text-[10px] font-bold flex items-center justify-center">
                      {pendingCount}
                    </span>
                  )}
                </button>

                {bellNoticeOpen && (
                  <div className="absolute right-0 mt-2 w-72 rounded-2xl bg-white border border-[#EFE4DD] shadow-xl p-4 text-xs space-y-2 z-50">
                    <p className="font-bold text-[#231915]">
                      Studio Queue Summary
                    </p>
                    <p className="text-[#5E504A]">
                      {pendingCount} manual payment receipts awaiting verification.
                    </p>
                    <Link
                      href="/admin/orders"
                      onClick={() => setBellNoticeOpen(false)}
                      className="inline-block font-semibold text-[#9E4427] hover:underline"
                    >
                      Open Order Verification →
                    </Link>
                  </div>
                )}
              </div>

              {/* Mimsy Admin / Host Avatar Pill */}
              <div className="inline-flex items-center gap-2.5 rounded-full bg-white border border-[#EFE4DD] pl-1.5 pr-3.5 py-1">
                <div className="h-7 w-7 shrink-0">
                  <MediaPlaceholder
                    type="portrait"
                    src={admin?.avatarUrl || undefined}
                    aspectClassName="aspect-square"
                    compact
                    iconOnly
                    label="Mimsy"
                    className="rounded-full h-full w-full"
                  />
                </div>
                <span className="text-xs font-semibold text-[#231915] whitespace-nowrap">
                  {admin?.name || "Mimsy"} • Admin / Host
                </span>
              </div>
            </div>
          </div>
        </header>

        <main
          id="main-content"
          tabIndex={-1}
          className="w-full px-4 sm:px-6 lg:px-8 pt-4 sm:pt-6 pb-8 focus:outline-none"
        >
          <div className="max-w-7xl w-full mx-auto">{children}</div>
        </main>
      </div>
    </div>
  );
}
