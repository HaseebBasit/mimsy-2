"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { HelpCircle, LayoutDashboard, Menu, Search, X } from "lucide-react";
import { MimsyLogo } from "./MimsyLogo";
import { useAuth } from "@/context/AuthContext";

interface NavItem {
  label: string;
  href: string;
}

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, isHydrated } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [selectedAnchor, setSelectedAnchor] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const mobileToggleRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!mobileOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMobileOpen(false);
        mobileToggleRef.current?.focus();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [mobileOpen]);

  const isLoggedIn = isHydrated && Boolean(user);

  const navLinks: NavItem[] = [
    { label: "Home", href: "/" },
    { label: "Patterns", href: "/patterns" },
    { label: "Courses", href: "/courses" },
    { label: "Free Resources", href: "/free-resources" },
    { label: "Tutorials", href: "/tutorials" },
    { label: "About Mimsy", href: "/about" },
    isLoggedIn
      ? { label: "My Dashboard", href: "/dashboard" }
      : { label: "My Account / Login", href: "/login" },
  ];

  const isPatternsRoute = pathname?.startsWith("/patterns");
  const isCoursesRoute = pathname?.startsWith("/courses");
  const isFreeResourcesRoute = pathname?.startsWith("/free-resources");
  const isTutorialsRoute = pathname?.startsWith("/tutorials");
  const isAboutRoute = pathname?.startsWith("/about");
  const isDashboardRoute = pathname?.startsWith("/dashboard");
  const isAuthRoute =
    pathname?.startsWith("/login") || pathname?.startsWith("/signup");

  const getIsActive = (item: NavItem) => {
    if (isPatternsRoute) return item.label === "Patterns";
    if (isCoursesRoute) return item.label === "Courses";
    if (isFreeResourcesRoute) return item.label === "Free Resources";
    if (isTutorialsRoute) return item.label === "Tutorials";
    if (isAboutRoute) return item.label === "About Mimsy";
    if (isDashboardRoute) return item.label === "My Dashboard";
    if (isAuthRoute) return item.label === "My Account / Login";
    if (selectedAnchor) return item.label === selectedAnchor;
    return item.label === "Home" && pathname === "/";
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setMobileOpen(false);
    const trimmed = searchQuery.trim();
    if (trimmed) {
      router.push(`/patterns?q=${encodeURIComponent(trimmed)}`);
    } else {
      router.push("/patterns");
    }
  };

  return (
    <header className="sticky top-0 z-50 w-full bg-[#FAF6F2]/95 backdrop-blur-md border-b border-[#EFE4DD]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Desktop & Mobile Top Row */}
        <div className="flex items-center justify-between gap-4 xl:gap-8 py-3 xl:py-3.5">
          {/* Left: Brand Lockup */}
          <div className="shrink-0" onClick={() => setSelectedAnchor("Home")}>
            <MimsyLogo variant="brand" />
          </div>

          {/* Center Stack (Desktop >= xl 1280px to prevent 1024x768 overflow): Search Bar + 7 Nav Links */}
          <div className="hidden xl:flex flex-col flex-1 max-w-2xl items-center gap-2">
            {/* Center-Top: Full-width rounded search bar */}
            <form onSubmit={handleSearchSubmit} className="w-full relative">
              <Search
                className="w-4 h-4 text-[#5E504A] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search patterns, courses, techniques..."
                aria-label="Search patterns, courses, techniques"
                className="w-full min-h-[44px] bg-white border border-[#E5D8D0] focus:border-[#9E4427] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9E4427]/30 rounded-lg pl-10 pr-4 py-2 text-sm text-[#231915] placeholder:text-[#6E5E57] transition-colors"
              />
            </form>

            {/* Center-Bottom: 7 Navigation Links */}
            <nav aria-label="Primary Navigation" className="w-full">
              <ul className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-[13px] font-medium">
                {navLinks.map((item) => {
                  const isActive = getIsActive(item);
                  return (
                    <li key={item.label}>
                      <Link
                        href={item.href}
                        aria-current={isActive ? "page" : undefined}
                        onClick={() =>
                          setSelectedAnchor(
                            item.href.startsWith("/#") ? item.label : null
                          )
                        }
                        className={`inline-flex items-center min-h-[44px] px-1 transition-colors border-b-2 rounded-sm ${
                          isActive
                            ? "text-[#9E4427] border-[#9E4427] font-bold"
                            : "text-[#5E504A] border-transparent hover:text-[#9E4427]"
                        }`}
                      >
                        {item.label}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </nav>
          </div>

          {/* Right: Support Link on Auth Screens, Dashboard when Logged In, or Join CTA */}
          <div className="hidden xl:block shrink-0">
            {isAuthRoute ? (
              <Link
                href="/contact"
                className="inline-flex items-center gap-2 min-h-[44px] rounded-lg border border-[#E5D8D0] bg-white hover:border-[#9E4427] text-[#5E504A] hover:text-[#9E4427] font-semibold text-sm px-4 py-2.5 transition-colors"
              >
                <HelpCircle
                  className="w-4 h-4 text-[#9E4427]"
                  aria-hidden="true"
                />
                Need Help? Support
              </Link>
            ) : isLoggedIn ? (
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-2 min-h-[44px] rounded-lg bg-[#9E4427] hover:bg-[#85381F] text-white font-bold text-sm px-5 py-2.5 shadow-sm transition-colors"
              >
                <LayoutDashboard className="w-4 h-4" aria-hidden="true" />
                My Dashboard
              </Link>
            ) : (
              <Link
                href="/signup"
                className="inline-flex items-center justify-center min-h-[44px] rounded-xl bg-[#9E4427] hover:bg-[#85381F] text-white font-bold text-sm px-5 py-2.5 shadow-sm transition-all duration-200 active:scale-[0.98]"
              >
                Join Mimsy / Get Started
              </Link>
            )}
          </div>

          {/* Mobile & Tablet Hamburger Button (< xl 1280px) */}
          <button
            ref={mobileToggleRef}
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="xl:hidden inline-flex items-center justify-center min-w-[44px] min-h-[44px] p-2.5 rounded-lg border border-[#E5D8D0] bg-white text-[#231915] hover:border-[#9E4427] hover:text-[#9E4427] transition-colors"
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={
              mobileOpen ? "Close navigation menu" : "Open navigation menu"
            }
          >
            {mobileOpen ? (
              <X className="w-5 h-5" />
            ) : (
              <Menu className="w-5 h-5" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile & Tablet Collapsible Drawer */}
      {mobileOpen && (
        <div
          id="mobile-nav-drawer"
          className="xl:hidden border-t border-[#EFE4DD] bg-[#FAF6F2] px-4 py-4 space-y-4 shadow-md animate-fade-up"
        >
          {/* Mobile Search */}
          <form onSubmit={handleSearchSubmit} className="relative">
            <Search
              className="w-4 h-4 text-[#5E504A] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search patterns, courses, techniques..."
              aria-label="Search patterns, courses, techniques"
              className="w-full min-h-[44px] bg-white border border-[#E5D8D0] focus:border-[#9E4427] rounded-lg pl-10 pr-4 py-2.5 text-sm text-[#231915] placeholder:text-[#6E5E57]"
            />
          </form>

          {/* All 7 Mobile Links */}
          <nav aria-label="Mobile Navigation">
            <ul className="flex flex-col space-y-1">
              {navLinks.map((item) => {
                const isActive = getIsActive(item);
                return (
                  <li key={item.label}>
                    <Link
                      href={item.href}
                      aria-current={isActive ? "page" : undefined}
                      onClick={() => {
                        setSelectedAnchor(
                          item.href.startsWith("/#") ? item.label : null
                        );
                        setMobileOpen(false);
                      }}
                      className={`flex items-center min-h-[44px] px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                        isActive
                          ? "bg-[#F4E7E0] text-[#9E4427] font-bold border-l-2 border-[#9E4427]"
                          : "text-[#231915] hover:bg-[#F4E7E0]/60 hover:text-[#9E4427]"
                      }`}
                    >
                      {item.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          {/* Mobile Right Action */}
          <div className="pt-2">
            {isAuthRoute ? (
              <Link
                href="/contact"
                onClick={() => setMobileOpen(false)}
                className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 rounded-lg border border-[#E5D8D0] bg-white hover:border-[#9E4427] text-[#231915] font-semibold text-sm px-5 py-3 transition-colors"
              >
                <HelpCircle
                  className="w-4 h-4 text-[#9E4427]"
                  aria-hidden="true"
                />
                Need Help? Support
              </Link>
            ) : isLoggedIn ? (
              <Link
                href="/dashboard"
                onClick={() => setMobileOpen(false)}
                className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 rounded-lg bg-[#9E4427] hover:bg-[#85381F] text-white font-bold text-sm px-5 py-3 shadow-sm transition-colors"
              >
                <LayoutDashboard className="w-4 h-4" aria-hidden="true" />
                My Dashboard
              </Link>
            ) : (
              <Link
                href="/signup"
                onClick={() => setMobileOpen(false)}
                className="w-full min-h-[44px] inline-flex items-center justify-center rounded-lg bg-[#9E4427] hover:bg-[#85381F] text-white font-bold text-sm px-5 py-3 shadow-sm transition-colors"
              >
                Join Mimsy / Get Started
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
