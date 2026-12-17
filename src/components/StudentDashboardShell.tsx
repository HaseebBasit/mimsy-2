"use client";
/* eslint-disable @next/next/no-img-element */

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Bell, BookOpen, Calendar, ChevronRight, FileText, FolderOpen, Home, LayoutDashboard, LogOut, Menu, Search, Settings, X } from "lucide-react";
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
      <main id="main-content" tabIndex={-1} aria-busy="true" className="min-h-screen bg-white flex items-center justify-center text-base text-[#6E5B53] focus:outline-none">
        Loading your studio...
      </main>
    );
  }

  if (!user) {
    return (
      <main id="main-content" tabIndex={-1} className="min-h-screen bg-[#F8CDB5] relative overflow-hidden flex items-center justify-center p-4 focus:outline-none">
        <img src="/design/doily-dark.svg" alt="" aria-hidden="true" className="m-spin absolute max-w-none w-[900px] opacity-10" />
        <div className="m-reveal relative w-full max-w-[460px] bg-white rounded-[10px] p-8 flex flex-col gap-5">
          <img src="/design/logo.png" alt="Mimsy" className="w-[150px] h-auto" />
          <h1 className="m-h2">Log in to your portal</h1>
          <p className="m-0 text-base leading-[1.55] text-[#6E5B53]">Your patterns, courses and place in the row are waiting.</p>
          <Link href="/login?redirect=/dashboard" className="m-btn m-btn-clay w-full">Log in</Link>
          <Link href="/signup?redirect=/dashboard" className="m-btn m-btn-outline w-full">Create an account</Link>
          <Link href="/" className="text-[15px] font-semibold text-[#B54E30]">Back to the website</Link>
        </div>
      </main>
    );
  }

  const initials = (user.name || "M").split(/\s+/).map((w) => w[0]).slice(0, 2).join("").toUpperCase();
  const current = SIDEBAR_LINKS.find((l) => isRouteActive(l.href, l.exact));
  const hour = new Date().getHours();
  const greeting = `${hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening"}, ${(user.name || "").split(" ")[0]}`;

  const sidebarContent = (
    <>
      <Link href="/" aria-label="Mimsy home" className="block px-2"><img src="/design/logo.png" alt="Mimsy" className="block w-[152px] h-auto" /></Link>
      <nav aria-label="Student portal" className="flex flex-col gap-[2px] flex-1">
        {SIDEBAR_LINKS.map((item) => {
          const Icon = item.icon;
          const active = isRouteActive(item.href, item.exact);
          return (
            <Link key={item.href} href={item.href} onClick={() => setMobileMenuOpen(false)} aria-current={active ? "page" : undefined}
              className={`flex items-center gap-3 min-h-[44px] px-3 rounded text-[15px] font-semibold no-underline transition-colors ${active ? "bg-[#FBF4EE] text-[#B54E30]" : "text-[#261A17] hover:bg-[#FBF4EE]"}`}>
              <Icon className="w-[18px] h-[18px] shrink-0" aria-hidden="true" />{item.label}
            </Link>
          );
        })}
        <div className="mt-auto relative overflow-hidden rounded-md bg-[#3A241D]">
          <img src="/design/hands.jpg" alt="" className="block w-full h-[110px] object-cover" />
          <div className="flex flex-col gap-2 p-4">
            <p className="m-0 text-[17px] font-semibold text-white">Stuck on a row?</p>
            <p className="m-0 text-sm text-[#EADCD2]">Book a live session with Mimsy.</p>
            <Link href="/dashboard/live-class" onClick={() => setMobileMenuOpen(false)} className="m-btn m-btn-peach m-btn-sm w-full">Book a session</Link>
          </div>
        </div>
        <button type="button" onClick={logout} className="flex items-center gap-3 min-h-[44px] px-3 text-[15px] font-semibold text-[#6E5B53] hover:text-[#B54E30]">
          <LogOut className="w-[18px] h-[18px]" aria-hidden="true" />Log out
        </button>
      </nav>
    </>
  );

  return (
    <div className="min-h-screen bg-white text-[#261A17]">
      <aside aria-label="Student sidebar" className="hidden lg:flex fixed inset-y-0 left-0 z-30 w-[240px] flex-col gap-[30px] overflow-y-auto bg-white border-r border-[#EADCD2] px-4 py-[26px]">
        {sidebarContent}
      </aside>

      <div className="lg:hidden sticky top-0 z-40 bg-white">
        <div className="relative h-[62px] pl-5 pr-[10px] flex items-center justify-between border-b border-[#EADCD2]">
          <Link href="/dashboard" aria-label="Mimsy" className="block"><img src="/design/logo.png" alt="Mimsy" className="block w-[130px] h-auto" /></Link>
          <div className="flex items-center gap-0.5">
            <button type="button" onClick={() => { setBellOpen((v) => !v); setMobileMenuOpen(false); }} aria-label="Notifications" aria-expanded={bellOpen} className="flex w-11 h-11 items-center justify-center"><Bell className="w-[22px] h-[22px]" aria-hidden="true" /></button>
            <button type="button" onClick={() => { setMobileMenuOpen((v) => !v); setBellOpen(false); }} aria-label={mobileMenuOpen ? "Close menu" : "Open menu"} aria-expanded={mobileMenuOpen} className="flex w-11 h-11 items-center justify-center">{mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}</button>
          </div>
          {bellOpen && (
            <div className="m-reveal absolute left-0 right-0 top-full z-30 bg-white px-5 pt-4 pb-6 flex flex-col gap-2 text-[15px] shadow-[0_30px_40px_rgba(38,26,23,.28)]">
              <p className="m-0 font-semibold">Notifications</p>
              <p className="m-0 text-[#6E5B53]">Pattern unlocks, course updates and live session links appear here.</p>
            </div>
          )}
          {mobileMenuOpen && (
            <nav aria-label="Student portal menu" className="m-reveal absolute left-0 right-0 top-full z-30 bg-white px-5 pt-2 pb-6 shadow-[0_30px_40px_rgba(38,26,23,.28)]">
              {SIDEBAR_LINKS.map((item) => {
                const Icon = item.icon;
                const active = isRouteActive(item.href, item.exact);
                return (
                  <Link key={item.href} href={item.href} onClick={() => setMobileMenuOpen(false)} aria-current={active ? "page" : undefined}
                    className={`flex items-center gap-3.5 min-h-[54px] border-b border-[#EADCD2] text-lg font-semibold no-underline ${active ? "text-[#B54E30]" : "text-[#261A17]"}`}>
                    <Icon className="w-5 h-5" aria-hidden="true" />{item.label}<ChevronRight className="ml-auto w-5 h-5" aria-hidden="true" />
                  </Link>
                );
              })}
              <button type="button" onClick={logout} className="w-full flex items-center gap-3.5 min-h-[54px] border-b border-[#EADCD2] text-lg font-semibold text-[#261A17]">
                <LogOut className="w-5 h-5" aria-hidden="true" />Log out<ChevronRight className="ml-auto w-5 h-5" aria-hidden="true" />
              </button>
              <Link href="/dashboard/live-class" onClick={() => setMobileMenuOpen(false)} className="m-btn m-btn-clay w-full mt-5">Book a session with Mimsy</Link>
            </nav>
          )}
        </div>
      </div>

      <div className="lg:pl-[240px] min-w-0 flex flex-col">
        <header className="relative overflow-hidden bg-[#F8CDB5] border-b-2 border-dashed border-[#B54E30] px-5 py-[22px] lg:px-[clamp(20px,3.4vw,48px)] lg:py-[26px]">
          <img src="/design/doily-dark.svg" alt="" aria-hidden="true" className="m-spin absolute max-w-none pointer-events-none right-[-130px] top-[-120px] w-[330px] lg:right-[9%] lg:top-[-190px] lg:w-[420px] opacity-20" />
          <div className="relative flex flex-wrap items-center justify-between gap-5">
            <div className="flex items-center gap-3 min-w-0">
                            <div className="min-w-0">
                <p className="m-0 text-[25px] lg:text-[28px] leading-[1.25] font-semibold tracking-[-0.01em]">{pathname === "/dashboard" ? greeting : current?.label ?? "Your studio"}</p>
                {pathname === "/dashboard" && <p className="m-0 text-base leading-[1.55]">Level: {user.skillLevel}</p>}
              </div>
            </div>
            <div className="hidden lg:flex items-center gap-[10px] relative">
              <form onSubmit={handlePortalSearch} className="relative hidden md:block">
                <Search className="w-4 h-4 text-[#6E5B53] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
                <input type="search" value={portalSearch} onChange={(e) => setPortalSearch(e.target.value)} placeholder="Search your library" aria-label="Search your library" className="w-[240px] min-h-[44px] rounded border border-[#EADCD2] bg-white pl-9 pr-3 text-[15px] focus-visible:outline-none focus:border-[#B54E30]" />
              </form>
              <button type="button" onClick={() => setBellOpen((v) => !v)} aria-label="Notifications" aria-expanded={bellOpen} className="w-11 h-11 flex-none rounded border border-[#EADCD2] bg-white flex items-center justify-center"><Bell className="w-5 h-5" aria-hidden="true" /></button>
              {bellOpen && (
                <div className="m-reveal absolute right-0 top-14 w-72 bg-white border border-[#EADCD2] rounded-md p-4 z-50 text-[15px] flex flex-col gap-2 shadow-[0_20px_40px_rgba(58,36,29,.18)]">
                  <p className="m-0 font-semibold">Notifications</p>
                  <p className="m-0 text-[#6E5B53]">Pattern unlocks, course updates and live session links appear here.</p>
                </div>
              )}
              <Link href="/dashboard/settings" aria-label={`${user.name}, profile`} className="w-11 h-11 rounded-full overflow-hidden bg-[#3A241D] text-white text-[13px] font-semibold flex items-center justify-center no-underline">
                {user.avatarUrl ? <img src={user.avatarUrl} alt="" className="w-full h-full object-cover" /> : initials}
              </Link>
            </div>
          </div>
        </header>
        <main id="main-content" tabIndex={-1} className="w-full px-5 pt-5 pb-9 lg:px-[clamp(20px,3.4vw,48px)] lg:pt-8 lg:pb-14 focus:outline-none">
          <div className="max-w-[1280px] w-full">{children}</div>
        </main>
        <nav aria-label="Main" className="lg:hidden sticky bottom-0 z-[15] flex bg-white border-t border-[#EADCD2] px-1.5 pt-1.5 pb-3.5">
          {BOTTOM_LINKS.map((item) => {
            const Icon = item.icon;
            const active = isRouteActive(item.href, item.exact);
            return (
              <Link key={item.href} href={item.href} aria-current={active ? "page" : undefined}
                className={`flex-1 flex flex-col items-center gap-[3px] py-1.5 text-xs font-semibold no-underline ${active ? "text-[#B54E30]" : "text-[#6E5B53]"}`}>
                <span className={`flex px-3.5 py-1 rounded-[14px] ${active ? "bg-[#F8CDB5]" : ""}`}><Icon className="w-5 h-5" aria-hidden="true" /></span>{item.label}
              </Link>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
