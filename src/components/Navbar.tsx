"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronRight, Menu, ShoppingBag, X } from "lucide-react";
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

/** `bg` is the colour of the hero right below, so the white pill floats on it. */
export function Navbar({ bg = "#F8CDB5" }: { bg?: string }) {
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
    <div className="relative z-40 pt-3 sm:pt-6" style={{ background: bg }}>
      <header className="m-wrap">
        <div className="relative flex items-center justify-between min-h-[62px] xl:min-h-[76px] pl-5 pr-2 xl:pl-7 xl:pr-3 rounded-full bg-white">
          <Link href="/" aria-label="Mimsy home" className="block shrink-0">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/design/logo.png" alt="Mimsy" className="block w-[126px] xl:w-[146px] h-auto" />
          </Link>

          <nav aria-label="Primary" className="hidden xl:flex gap-[26px]">
            {NAV_LINKS.map((item) => {
              const active = isActive(pathname, item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={`text-[16px] font-bold py-3 no-underline transition-colors ${active ? "text-[#B5132F]" : "text-[#240A12] hover:text-[#B5132F]"}`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-1 xl:gap-2">
            <Link href="/checkout" aria-label="Bag" className="flex w-11 h-11 items-center justify-center text-[#240A12] hover:text-[#B5132F]">
              <ShoppingBag className="w-[22px] h-[22px]" strokeWidth={1.7} />
            </Link>
            <div className="hidden xl:flex items-center gap-2">
              {isLoggedIn ? (
                <Link href="/dashboard" className="m-btn m-btn-clay !min-h-[52px]">My dashboard</Link>
              ) : (
                <>
                  <Link href="/login" className="text-[16px] font-bold px-2 py-3 text-[#240A12] no-underline hover:text-[#B5132F]">Log in</Link>
                  <Link href="/signup" className="m-btn m-btn-clay !min-h-[52px] !px-7">Sign up</Link>
                </>
              )}
            </div>
            <button
              ref={toggleRef}
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              className="xl:hidden inline-flex items-center justify-center w-12 h-12 rounded-full bg-[#FFE48A] text-[#240A12]"
              aria-expanded={mobileOpen}
              aria-controls="mobile-nav"
              aria-label={mobileOpen ? "Close menu" : "Open menu"}
            >
              {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>

          {mobileOpen && (
            <div id="mobile-nav" className="xl:hidden absolute z-30 left-0 right-0 top-[calc(100%+10px)] rounded-[30px] bg-white shadow-[0_30px_60px_rgba(36,10,18,.3)] animate-fade-up">
              <nav aria-label="Mobile" className="px-6 pt-3 pb-6 flex flex-col">
                {NAV_LINKS.map((item) => {
                  const active = isActive(pathname, item.href);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      aria-current={active ? "page" : undefined}
                      className={`min-h-[54px] flex items-center border-b border-[#F2DACD] text-lg font-bold no-underline ${active ? "text-[#B5132F]" : "text-[#240A12]"}`}
                    >
                      {item.label}
                      <ChevronRight className="ml-auto w-5 h-5" aria-hidden="true" />
                    </Link>
                  );
                })}
                <div className="flex gap-2.5 pt-5">
                  {isLoggedIn ? (
                    <Link href="/dashboard" className="m-btn m-btn-clay flex-1">My dashboard</Link>
                  ) : (
                    <>
                      <Link href="/login" className="m-btn m-btn-outline flex-1">Log in</Link>
                      <Link href="/signup" className="m-btn m-btn-clay flex-1">Sign up</Link>
                    </>
                  )}
                </div>
              </nav>
            </div>
          )}
        </div>
      </header>
    </div>
  );
}
