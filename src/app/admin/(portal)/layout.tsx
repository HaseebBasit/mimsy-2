"use client";
/* eslint-disable @next/next/no-img-element */

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ArrowLeft,
  Bell,
  BookOpen,
  Calendar,
  ChevronRight,
  Home,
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
import {
  ADMIN_SESSION_EXPIRED_EVENT,
  type AdminProfile,
  fetchAdminMeApi,
  fetchAdminOverviewApi,
  setStoredAdminToken,
} from "@/lib/api";

const ADMIN_NAV_LINKS = [
  { label: "Overview", href: "/admin", icon: LayoutDashboard, exact: true },
  { label: "Catalog", href: "/admin/catalog", icon: BookOpen, exact: false },
  { label: "Orders", href: "/admin/orders", icon: Receipt, exact: false, hasBadge: true },
  { label: "Live slots", href: "/admin/live-slots", icon: Calendar, exact: false },
  { label: "Student progress", href: "/admin/student-progress", icon: Users, exact: false },
  { label: "Settings", href: "/admin/settings", icon: Settings, exact: false },
];

const ADMIN_BOTTOM_LINKS = [
  { label: "Home", href: "/admin", icon: Home, exact: true },
  { label: "Catalog", href: "/admin/catalog", icon: BookOpen, exact: false },
  { label: "Orders", href: "/admin/orders", icon: Receipt, exact: false },
  { label: "Slots", href: "/admin/live-slots", icon: Calendar, exact: false },
  { label: "Students", href: "/admin/student-progress", icon: Users, exact: false },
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
      <div className="min-h-screen bg-[#FBF4EE] flex items-center justify-center p-6 text-base text-[#6E5B53]">Checking your admin session...</div>
    );
  }

  const current = ADMIN_NAV_LINKS.find((l) => isRouteActive(l.href, l.exact));
  const today = new Intl.DateTimeFormat("en-GB", { weekday: "long", day: "numeric", month: "long" }).format(new Date());

  const sidebarContent = (
    <>
      <Link href="/admin" aria-label="Mimsy admin" className="block px-2"><img src="/design/wordmark-peach.svg" alt="Mimsy" className="block w-[152px] h-auto" /></Link>
      <nav aria-label="Admin portal" className="flex flex-col gap-[2px] flex-1">
        {ADMIN_NAV_LINKS.map((item) => {
          const Icon = item.icon;
          const active = isRouteActive(item.href, item.exact);
          return (
            <Link key={item.href} href={item.href} onClick={() => setMobileMenuOpen(false)} aria-current={active ? "page" : undefined}
              className={`flex items-center justify-between gap-3 min-h-[44px] px-3 rounded text-[15px] font-semibold no-underline transition-colors ${active ? "bg-[#F8CDB5] text-[#261A17]" : "text-[#EADCD2] hover:bg-white/10"}`}>
              <span className="flex items-center gap-3"><Icon className="w-[18px] h-[18px] shrink-0" aria-hidden="true" />{item.label}</span>
              {item.hasBadge && pendingCount > 0 && <span className="rounded-full bg-[#B54E30] text-white px-2 py-0.5 text-[12px] font-semibold">{pendingCount}</span>}
            </Link>
          );
        })}
        <Link href="/" className="mt-auto flex items-center gap-3 min-h-[44px] px-3 text-[15px] font-semibold text-[#EADCD2] no-underline hover:bg-white/10 rounded"><ArrowLeft className="w-[18px] h-[18px]" aria-hidden="true" />View website</Link>
        <button type="button" onClick={handleSignOut} className="flex items-center gap-3 min-h-[44px] px-3 text-[15px] font-semibold text-[#EADCD2] hover:bg-white/10 rounded"><LogOut className="w-[18px] h-[18px]" aria-hidden="true" />Log out</button>
      </nav>
    </>
  );

  return (
    <div className="min-h-screen bg-white text-[#261A17]">
      <aside aria-label="Admin sidebar" className="hidden lg:flex fixed inset-y-0 left-0 z-30 w-[240px] flex-col gap-[30px] overflow-y-auto bg-[#3A241D] px-4 py-[26px]">
        {sidebarContent}
      </aside>
      <div className="lg:hidden sticky top-0 z-40 bg-[#3A241D]">
        <div className="relative h-[62px] pl-5 pr-[10px] flex items-center justify-between">
          <Link href="/admin" aria-label="Mimsy admin" className="block"><img src="/design/wordmark-peach.svg" alt="Mimsy" className="block w-[130px] h-auto" /></Link>
          <button type="button" onClick={() => setMobileMenuOpen((v) => !v)} aria-label={mobileMenuOpen ? "Close menu" : "Open menu"} aria-expanded={mobileMenuOpen} className="flex w-11 h-11 items-center justify-center text-white">{mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}</button>
          {mobileMenuOpen && (
            <nav aria-label="Admin portal menu" className="m-reveal absolute left-0 right-0 top-full z-30 bg-white px-5 pt-2 pb-6 shadow-[0_30px_40px_rgba(38,26,23,.28)]">
              {ADMIN_NAV_LINKS.map((item) => {
                const Icon = item.icon;
                const active = isRouteActive(item.href, item.exact);
                return (
                  <Link key={item.href} href={item.href} onClick={() => setMobileMenuOpen(false)} aria-current={active ? "page" : undefined}
                    className={`flex items-center gap-3.5 min-h-[54px] border-b border-[#EADCD2] text-lg font-semibold no-underline ${active ? "text-[#B54E30]" : "text-[#261A17]"}`}>
                    <Icon className="w-5 h-5" aria-hidden="true" />{item.label}
                    {item.hasBadge && pendingCount > 0 && <span className="rounded-full bg-[#B54E30] text-white px-2 py-0.5 text-[12px] font-semibold">{pendingCount}</span>}
                    <ChevronRight className="ml-auto w-5 h-5" aria-hidden="true" />
                  </Link>
                );
              })}
              <button type="button" onClick={handleSignOut} className="w-full flex items-center gap-3.5 min-h-[54px] border-b border-[#EADCD2] text-lg font-semibold text-[#261A17]">
                <LogOut className="w-5 h-5" aria-hidden="true" />Log out<ChevronRight className="ml-auto w-5 h-5" aria-hidden="true" />
              </button>
            </nav>
          )}
        </div>
      </div>

      <div className="lg:pl-[240px] min-w-0 flex flex-col">
        <header className="relative overflow-hidden bg-[#FBF4EE] border-b-2 border-dashed border-[#DDBFAE] px-5 py-[22px] lg:px-[clamp(20px,3.4vw,48px)] lg:py-[26px]">
          <img src="/design/doily-clay.svg" alt="" aria-hidden="true" className="m-spin absolute max-w-none pointer-events-none right-[-130px] top-[-120px] w-[330px] lg:right-[9%] lg:top-[-190px] lg:w-[420px] opacity-[.28]" />
          <div className="relative flex flex-wrap items-center justify-between gap-5">
            <div className="flex items-center gap-3 min-w-0">
                            <div className="min-w-0">
                <p className="m-0 text-[25px] lg:text-[28px] leading-[1.25] font-semibold tracking-[-0.01em]">{current?.label ?? "Admin"}</p>
                <p className="m-0 text-base leading-[1.55] text-[#6E5B53]">{today}.{pendingCount > 0 ? ` ${pendingCount} ${pendingCount === 1 ? "receipt needs" : "receipts need"} you first.` : ""}</p>
              </div>
            </div>
            <div className="hidden lg:flex items-center gap-[10px] relative">
              <form onSubmit={handleSearchSubmit} className="relative hidden md:block">
                <Search className="w-4 h-4 text-[#6E5B53] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
                <input type="search" value={searchInput} onChange={(e) => setSearchInput(e.target.value)} placeholder="Search orders" aria-label="Search orders" className="w-[220px] min-h-[44px] rounded border border-[#EADCD2] bg-white pl-9 pr-3 text-[15px] focus-visible:outline-none focus:border-[#B54E30]" />
              </form>
              <span className="hidden xl:inline-flex items-center gap-2 min-h-[44px] px-3 rounded border border-[#EADCD2] bg-white text-[14px] font-semibold"><Clock className="w-4 h-4 text-[#B54E30]" aria-hidden="true" />{chinaTimeLabel}</span>
              <button type="button" onClick={() => setBellNoticeOpen((v) => !v)} aria-label="Pending receipts" aria-expanded={bellNoticeOpen} className="relative w-11 h-11 flex-none rounded border border-[#EADCD2] bg-white flex items-center justify-center">
                <Bell className="w-5 h-5" aria-hidden="true" />
                {pendingCount > 0 && <span className="absolute -top-1.5 -right-1.5 min-w-[20px] h-5 px-1 rounded-full bg-[#B54E30] text-white text-[11px] font-semibold flex items-center justify-center">{pendingCount}</span>}
              </button>
              {bellNoticeOpen && (
                <div className="m-reveal absolute right-0 top-14 w-72 bg-white border border-[#EADCD2] rounded-md p-4 z-50 text-[15px] flex flex-col gap-2 shadow-[0_20px_40px_rgba(58,36,29,.18)]">
                  <p className="m-0 font-semibold">Receipts waiting</p>
                  <p className="m-0 text-[#6E5B53]">{pendingCount} {pendingCount === 1 ? "receipt is" : "receipts are"} waiting for you.</p>
                  <Link href="/admin/orders" onClick={() => setBellNoticeOpen(false)} className="font-semibold text-[#B54E30]">Open orders</Link>
                </div>
              )}
              <span className="w-11 h-11 rounded-full overflow-hidden bg-[#B54E30] text-white text-[13px] font-semibold flex items-center justify-center" title={admin?.name || "Mimsy"}>
                {admin?.avatarUrl ? <img src={admin.avatarUrl} alt="" className="w-full h-full object-cover" /> : (admin?.name || "M").slice(0, 1).toUpperCase()}
              </span>
            </div>
          </div>
          {pathname === "/admin" && pendingCount > 0 && <Link href="/admin/orders" className="lg:hidden relative m-btn m-btn-clay w-full mt-3.5">Verify receipts</Link>}
        </header>
        <main id="main-content" tabIndex={-1} className="w-full px-5 pt-5 pb-9 lg:px-[clamp(20px,3.4vw,48px)] lg:pt-8 lg:pb-14 focus:outline-none">
          <div className="max-w-[1320px] w-full">{children}</div>
        </main>
        <nav aria-label="Main" className="lg:hidden sticky bottom-0 z-[15] flex bg-[#3A241D] border-t border-[#3A241D] px-1.5 pt-1.5 pb-3.5">
          {ADMIN_BOTTOM_LINKS.map((item) => {
            const Icon = item.icon;
            const active = isRouteActive(item.href, item.exact);
            return (
              <Link key={item.href} href={item.href} aria-current={active ? "page" : undefined}
                className={`flex-1 flex flex-col items-center gap-[3px] py-1.5 text-xs font-semibold no-underline ${active ? "text-[#F8CDB5]" : "text-[#D9C3B8]"}`}>
                <span className={`flex px-3.5 py-1 rounded-[14px] ${active ? "bg-[rgba(248,205,181,.16)]" : ""}`}><Icon className="w-5 h-5" aria-hidden="true" /></span>{item.label}
              </Link>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
