"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { useAuth } from "@/context/AuthContext";

const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "About", href: "/about" },
  { label: "Courses", href: "/courses" },
  { label: "Patterns", href: "/patterns" },
  { label: "Tutorials", href: "/tutorials" },
  { label: "Free resources", href: "/free-resources" },
  { label: "Contact", href: "/contact" },
];

function isActive(pathname: string | null, href: string) {
  if (!pathname) return false;
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function Navbar() {
  const pathname = usePathname();
  const { user, isHydrated } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const toggleRef = useRef<HTMLButtonElement | null>(null);
  const isLoggedIn = isHydrated && Boolean(user);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMobileOpen(false);
        toggleRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mobileOpen]);

  useEffect(() => setMobileOpen(false), [pathname]);

  return (
    <>
      <div className="bg-[#3A241D] px-5 py-[9px] text-center">
        <Link href="/free-resources" className="text-sm leading-[1.45] text-[#F8CDB5] no-underline hover:underline">
          New makers start here: free starter patterns and stitch lessons
        </Link>
      </div>
      <header className="sticky top-0 z-50 bg-white/95 backdrop-blur border-b border-[#EADCD2]">
        <div className="m-wrap flex items-center justify-between gap-x-7 gap-y-3 min-h-[84px] py-3.5">
          <Link href="/" aria-label="Mimsy home" className="block shrink-0">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/design/logo.png" alt="Mimsy" className="block w-[150px] sm:w-[176px] h-auto" />
          </Link>

          <nav aria-label="Primary" className="hidden xl:flex flex-wrap gap-x-7">
            {NAV_LINKS.map((item) => {
              const active = isActive(pathname, item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={`text-[15px] leading-[1.4] font-semibold py-3 no-underline transition-colors ${
                    active ? "text-[#B54E30]" : "text-[#261A17] hover:text-[#B54E30]"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="hidden xl:flex items-center gap-[18px]">
            {isLoggedIn ? (
              <Link href="/dashboard" className="m-btn m-btn-clay">
                My dashboard
              </Link>
            ) : (
              <>
                <Link href="/login" className="text-[15px] font-semibold py-3 text-[#261A17] no-underline hover:text-[#B54E30]">
                  Log in
                </Link>
                <Link href="/signup" className="m-btn m-btn-clay">
                  Sign up
                </Link>
              </>
            )}
          </div>

          <button
            ref={toggleRef}
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="xl:hidden inline-flex items-center justify-center w-11 h-11 rounded border border-[#261A17] text-[#261A17]"
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {mobileOpen && (
          <div id="mobile-nav" className="xl:hidden border-t border-[#EADCD2] bg-white animate-fade-up">
            <nav aria-label="Mobile" className="m-wrap py-4 flex flex-col">
              {NAV_LINKS.map((item) => {
                const active = isActive(pathname, item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={`min-h-[48px] flex items-center border-b border-dashed border-[#EADCD2] text-base font-semibold no-underline ${
                      active ? "text-[#B54E30]" : "text-[#261A17]"
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
              <div className="flex gap-3 pt-4">
                {isLoggedIn ? (
                  <Link href="/dashboard" className="m-btn m-btn-clay flex-1">
                    My dashboard
                  </Link>
                ) : (
                  <>
                    <Link href="/login" className="m-btn m-btn-outline flex-1">
                      Log in
                    </Link>
                    <Link href="/signup" className="m-btn m-btn-clay flex-1">
                      Sign up
                    </Link>
                  </>
                )}
              </div>
            </nav>
          </div>
        )}
      </header>
    </>
  );
}
