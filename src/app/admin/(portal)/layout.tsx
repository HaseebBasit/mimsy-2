"use client";
/* eslint-disable @next/next/no-img-element */

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  BookOpen,
  Calendar,
  ChevronRight,
  Home,
  ExternalLink,
  LayoutDashboard,
  LogOut,
  Menu,
  Receipt,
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
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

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

  if (!authorized) {
    return (
      <div className="min-h-screen bg-[#FBE6DA] flex items-center justify-center p-6 text-base text-[#6B474F]">Checking your admin session...</div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FBE6DA] text-[#240A12] flex flex-col">
      <header className="hidden xl:block w-full max-w-[1440px] mx-auto px-12 pt-6">
        <div className="relative flex items-center justify-between gap-4 min-h-[76px] pl-7 pr-3 rounded-full bg-[#B5132F]">
          <Link href="/admin" aria-label="Mimsy admin" className="block shrink-0"><img src="/design/wordmark-peach.svg" alt="Mimsy" className="block w-[112px] h-auto" /></Link>
          <nav aria-label="Admin portal" className="flex gap-1">
            {ADMIN_NAV_LINKS.map((item) => {
              const active = isRouteActive(item.href, item.exact);
              return (
                <Link key={item.href} href={item.href} aria-current={active ? "page" : undefined}
                  className={`flex items-center gap-2 px-[17px] py-[13px] rounded-full text-[16px] font-bold no-underline transition-colors ${active ? "bg-[#FFE48A] text-[#240A12]" : "text-white hover:bg-white/15"}`}>
                  {item.label}
                  {item.hasBadge && pendingCount > 0 && <span className={`rounded-full px-2 text-[14px] ${active ? "bg-[#B5132F] text-white" : "bg-[#FFE48A] text-[#240A12]"}`}>{pendingCount}<span className="sr-only"> waiting</span></span>}
                </Link>
              );
            })}
          </nav>
          <div className="flex items-center gap-1 text-white">
            <Link href="/" aria-label="View website" title="View website" className="w-12 h-12 flex items-center justify-center rounded-full text-white hover:bg-white/15"><ExternalLink className="w-5 h-5" aria-hidden="true" /></Link>
            <button type="button" onClick={handleSignOut} aria-label="Log out" title="Log out" className="w-12 h-12 flex items-center justify-center rounded-full hover:bg-white/15"><LogOut className="w-5 h-5" aria-hidden="true" /></button>
            <img src={admin?.avatarUrl || "/design/badge.png"} alt="" title={admin?.name || "Mimsy"} className="w-[52px] h-[52px] rounded-full object-cover bg-[#FDEDE2]" />
          </div>
        </div>
      </header>
      <div className="xl:hidden sticky top-0 z-40 px-4 pt-3">
        <div className="relative h-[62px] pl-5 pr-[10px] flex items-center justify-between rounded-full bg-[#B5132F]">
          <Link href="/admin" aria-label="Mimsy admin" className="block"><img src="/design/wordmark-peach.svg" alt="Mimsy" className="block w-[130px] h-auto" /></Link>
          <button type="button" onClick={() => setMobileMenuOpen((v) => !v)} aria-label={mobileMenuOpen ? "Close menu" : "Open menu"} aria-expanded={mobileMenuOpen} className="flex w-11 h-11 items-center justify-center text-white">{mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}</button>
          {mobileMenuOpen && (
            <nav aria-label="Admin portal menu" className="m-reveal absolute left-0 right-0 top-[calc(100%+10px)] rounded-[30px] z-30 bg-white px-5 pt-2 pb-6 shadow-[0_30px_40px_rgba(36,10,18,.28)]">
              {ADMIN_NAV_LINKS.map((item) => {
                const Icon = item.icon;
                const active = isRouteActive(item.href, item.exact);
                return (
                  <Link key={item.href} href={item.href} onClick={() => setMobileMenuOpen(false)} aria-current={active ? "page" : undefined}
                    className={`flex items-center gap-3.5 min-h-[54px] border-b border-[#F2DACD] text-lg font-semibold no-underline ${active ? "text-[#B5132F]" : "text-[#240A12]"}`}>
                    <Icon className="w-5 h-5" aria-hidden="true" />{item.label}
                    {item.hasBadge && pendingCount > 0 && <span className="rounded-full bg-[#B5132F] text-white px-2 py-0.5 text-[13px] font-semibold">{pendingCount}</span>}
                    <ChevronRight className="ml-auto w-5 h-5" aria-hidden="true" />
                  </Link>
                );
              })}
              <Link href="/" className="flex items-center gap-3.5 min-h-[54px] border-b border-[#F2DACD] text-lg font-semibold no-underline text-[#240A12]">
                <ExternalLink className="w-5 h-5" aria-hidden="true" />View website<ChevronRight className="ml-auto w-5 h-5" aria-hidden="true" />
              </Link>
              <button type="button" onClick={handleSignOut} className="w-full flex items-center gap-3.5 min-h-[54px] border-b border-[#F2DACD] text-lg font-semibold text-[#240A12]">
                <LogOut className="w-5 h-5" aria-hidden="true" />Log out<ChevronRight className="ml-auto w-5 h-5" aria-hidden="true" />
              </button>
            </nav>
          )}
        </div>
      </div>

      <main id="main-content" tabIndex={-1} className="flex-1 w-full max-w-[1440px] mx-auto px-4 pb-9 xl:px-12 xl:pb-14 focus:outline-none">{children}</main>
        <nav aria-label="Main" className="xl:hidden sticky bottom-0 z-[15] flex bg-[#B5132F] px-1.5 pt-1.5 pb-3.5">
          {ADMIN_BOTTOM_LINKS.map((item) => {
            const Icon = item.icon;
            const active = isRouteActive(item.href, item.exact);
            return (
              <Link key={item.href} href={item.href} aria-current={active ? "page" : undefined}
                className={`flex-1 flex flex-col items-center gap-[3px] py-1.5 text-[13px] font-bold no-underline ${active ? "text-[#FFE48A]" : "text-white"}`}>
                <span className={`flex px-3.5 py-1 rounded-[14px] ${active ? "bg-white/15" : ""}`}><Icon className="w-5 h-5" aria-hidden="true" /></span>{item.label}
              </Link>
            );
          })}
        </nav>
    </div>
  );
}
