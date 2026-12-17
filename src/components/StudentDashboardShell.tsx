"use client";
/* eslint-disable @next/next/no-img-element */

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bell, BookOpen, Calendar, ChevronRight, FileText, FolderOpen, Home, LayoutDashboard, LogOut, Menu, Settings, X } from "lucide-react";
import { useAuth } from "@/context/AuthContext";

const SIDEBAR_LINKS = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard, exact: true },
  { label: "My courses", href: "/dashboard/courses", icon: BookOpen, exact: false },
  { label: "My patterns", href: "/dashboard/patterns", icon: FileText, exact: false },
  { label: "Resources", href: "/dashboard/resources", icon: FolderOpen, exact: false },
  { label: "Live classes", href: "/dashboard/live-class", icon: Calendar, exact: false },
  { label: "Settings", href: "/dashboard/settings", icon: Settings, exact: false },
];

const BOTTOM_LINKS = [
  { label: "Home", href: "/dashboard", icon: Home, exact: true },
  { label: "Courses", href: "/dashboard/courses", icon: BookOpen, exact: false },
  { label: "Patterns", href: "/dashboard/patterns", icon: FileText, exact: false },
  { label: "Live", href: "/dashboard/live-class", icon: Calendar, exact: false },
  { label: "Files", href: "/dashboard/resources", icon: FolderOpen, exact: false },
];

export function StudentDashboardShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const { user, isHydrated, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [bellOpen, setBellOpen] = useState(false);

  const isRouteActive = (href: string, exact: boolean) => {
    if (exact) return pathname === href;
    return pathname === href || pathname?.startsWith(`${href}/`);
  };

  if (!isHydrated) {
    return (
      <main id="main-content" tabIndex={-1} aria-busy="true" className="min-h-screen bg-white flex items-center justify-center text-base text-[#6B474F] focus:outline-none">
        Loading your studio...
      </main>
    );
  }

  if (!user) {
    return (
      <main id="main-content" tabIndex={-1} className="min-h-screen bg-[#F8CDB5] relative overflow-hidden flex items-center justify-center p-4 focus:outline-none">
        <div className="m-reveal relative w-full max-w-[460px] bg-white rounded-[30px] p-8 flex flex-col gap-5">
          <img src="/design/logo.png" alt="Mimsy" className="w-[150px] h-auto" />
          <h1 className="m-h2">Log in to your portal</h1>
          <p className="m-0 text-base leading-[1.55] text-[#6B474F]">Your patterns, courses and place in the row are waiting.</p>
          <Link href="/login?redirect=/dashboard" className="m-btn m-btn-clay w-full">Log in</Link>
          <Link href="/signup?redirect=/dashboard" className="m-btn m-btn-outline w-full">Create an account</Link>
          <Link href="/" className="text-[15px] font-semibold text-[#B5132F]">Back to the website</Link>
        </div>
      </main>
    );
  }

  const initials = (user.name || "M").split(/\s+/).map((w) => w[0]).slice(0, 2).join("").toUpperCase();

  return (
    <div className="min-h-screen bg-[#F8CDB5] text-[#240A12] flex flex-col">
      <header className="hidden xl:block w-full max-w-[1440px] mx-auto px-12 pt-6">
        <div className="relative flex items-center justify-between gap-4 min-h-[76px] pl-7 pr-3 rounded-full bg-white">
          <Link href="/" aria-label="Mimsy home" className="block shrink-0"><img src="/design/logo.png" alt="Mimsy" className="block w-[146px] h-auto" /></Link>
          <nav aria-label="Student portal" className="flex gap-1">
            {SIDEBAR_LINKS.map((item) => {
              const active = isRouteActive(item.href, item.exact);
              return (
                <Link key={item.href} href={item.href} aria-current={active ? "page" : undefined}
                  className={`px-[17px] py-[13px] rounded-full text-[16px] font-bold text-[#240A12] no-underline transition-colors ${active ? "bg-[#FFE48A]" : "hover:bg-[#FDEDE2]"}`}>{item.label}</Link>
              );
            })}
          </nav>
          <div className="flex items-center gap-1">
            <button type="button" onClick={() => setBellOpen((v) => !v)} aria-label="Notifications" aria-expanded={bellOpen} className="w-12 h-12 flex items-center justify-center rounded-full hover:bg-[#FDEDE2]"><Bell className="w-5 h-5" aria-hidden="true" /></button>
            <button type="button" onClick={logout} aria-label="Log out" title="Log out" className="w-12 h-12 flex items-center justify-center rounded-full hover:bg-[#FDEDE2]"><LogOut className="w-5 h-5" aria-hidden="true" /></button>
            <Link href="/dashboard/settings" aria-label={`${user.name}, profile`} className="w-[52px] h-[52px] rounded-full overflow-hidden bg-[#BCDDF5] text-[#240A12] text-[16px] font-bold flex items-center justify-center no-underline">
              {user.avatarUrl ? <img src={user.avatarUrl} alt="" className="w-full h-full object-cover" /> : initials}
            </Link>
          </div>
          {bellOpen && (
            <div className="m-reveal absolute right-3 top-[calc(100%+10px)] w-80 bg-white rounded-[26px] p-5 z-50 text-[15px] flex flex-col gap-2 shadow-[0_20px_40px_rgba(36,10,18,.22)]">
              <p className="m-0 font-bold">Notifications</p>
              <p className="m-0 text-[#6B474F]">Pattern unlocks, course updates and live session links appear here.</p>
            </div>
          )}
        </div>
      </header>

      <div className="xl:hidden sticky top-0 z-40 px-4 pt-3">
        <div className="relative h-[62px] pl-5 pr-[10px] flex items-center justify-between rounded-full bg-white shadow-[0_8px_20px_rgba(36,10,18,.1)]">
          <Link href="/dashboard" aria-label="Mimsy" className="block"><img src="/design/logo.png" alt="Mimsy" className="block w-[130px] h-auto" /></Link>
          <div className="flex items-center gap-0.5">
            <button type="button" onClick={() => { setBellOpen((v) => !v); setMobileMenuOpen(false); }} aria-label="Notifications" aria-expanded={bellOpen} className="flex w-11 h-11 items-center justify-center"><Bell className="w-[22px] h-[22px]" aria-hidden="true" /></button>
            <button type="button" onClick={() => { setMobileMenuOpen((v) => !v); setBellOpen(false); }} aria-label={mobileMenuOpen ? "Close menu" : "Open menu"} aria-expanded={mobileMenuOpen} className="flex w-11 h-11 items-center justify-center">{mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}</button>
          </div>
          {bellOpen && (
            <div className="m-reveal absolute left-0 right-0 top-[calc(100%+10px)] rounded-[30px] z-30 bg-white px-5 pt-4 pb-6 flex flex-col gap-2 text-[15px] shadow-[0_30px_40px_rgba(36,10,18,.28)]">
              <p className="m-0 font-semibold">Notifications</p>
              <p className="m-0 text-[#6B474F]">Pattern unlocks, course updates and live session links appear here.</p>
            </div>
          )}
          {mobileMenuOpen && (
            <nav aria-label="Student portal menu" className="m-reveal absolute left-0 right-0 top-[calc(100%+10px)] rounded-[30px] z-30 bg-white px-5 pt-2 pb-6 shadow-[0_30px_40px_rgba(36,10,18,.28)]">
              {SIDEBAR_LINKS.map((item) => {
                const Icon = item.icon;
                const active = isRouteActive(item.href, item.exact);
                return (
                  <Link key={item.href} href={item.href} onClick={() => setMobileMenuOpen(false)} aria-current={active ? "page" : undefined}
                    className={`flex items-center gap-3.5 min-h-[54px] border-b border-[#F2DACD] text-lg font-semibold no-underline ${active ? "text-[#B5132F]" : "text-[#240A12]"}`}>
                    <Icon className="w-5 h-5" aria-hidden="true" />{item.label}<ChevronRight className="ml-auto w-5 h-5" aria-hidden="true" />
                  </Link>
                );
              })}
              <button type="button" onClick={logout} className="w-full flex items-center gap-3.5 min-h-[54px] border-b border-[#F2DACD] text-lg font-semibold text-[#240A12]">
                <LogOut className="w-5 h-5" aria-hidden="true" />Log out<ChevronRight className="ml-auto w-5 h-5" aria-hidden="true" />
              </button>
              <Link href="/dashboard/live-class" onClick={() => setMobileMenuOpen(false)} className="m-btn m-btn-clay w-full mt-5">Book a session with Mimsy</Link>
            </nav>
          )}
        </div>
      </div>

      <main id="main-content" tabIndex={-1} className="flex-1 w-full max-w-[1440px] mx-auto px-4 pb-9 xl:px-12 xl:pb-14 focus:outline-none">{children}</main>
        <nav aria-label="Main" className="xl:hidden sticky bottom-0 z-[15] flex bg-white border-t border-[#F2DACD] px-1.5 pt-1.5 pb-3.5">
          {BOTTOM_LINKS.map((item) => {
            const Icon = item.icon;
            const active = isRouteActive(item.href, item.exact);
            return (
              <Link key={item.href} href={item.href} aria-current={active ? "page" : undefined}
                className={`flex-1 flex flex-col items-center gap-[3px] py-1.5 text-[13px] font-bold no-underline ${active ? "text-[#B5132F]" : "text-[#6B474F]"}`}>
                <span className={`flex px-3.5 py-1 rounded-[14px] ${active ? "bg-[#FFE48A]" : ""}`}><Icon className="w-5 h-5" aria-hidden="true" /></span>{item.label}
              </Link>
            );
          })}
        </nav>
    </div>
  );
}
