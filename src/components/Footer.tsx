import Link from "next/link";
import { Instagram, Mail, Youtube } from "lucide-react";
import { MimsyLogo } from "./MimsyLogo";
import { SUPPORT_EMAIL, SUPPORT_HREF } from "@/lib/contact";

const FOOTER_LINKS = [
  { label: "About", href: "/about" },
  { label: "Courses", href: "/courses" },
  { label: "Patterns", href: "/patterns" },
  { label: "Free Resources", href: "/free-resources" },
  { label: "Contact", href: "/contact" },
  { label: "Terms", href: "/terms" },
  { label: "Privacy", href: "/privacy" },
];

const INSTAGRAM_URL = (process.env.NEXT_PUBLIC_INSTAGRAM_URL || "").trim();
const YOUTUBE_URL = (process.env.NEXT_PUBLIC_YOUTUBE_URL || "").trim();

export function Footer() {
  return (
    <footer className="bg-[#9E4427] text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-9">
        <div className="flex flex-col xl:flex-row items-center justify-between gap-8">
          {/* Left: White MIMSY Lockup */}
          <MimsyLogo variant="white" />

          {/* Center: Footer Navigation Links */}
          <nav aria-label="Footer Navigation">
            <ul className="flex flex-wrap items-center justify-center gap-x-5 gap-y-1 text-sm font-medium text-white">
              {FOOTER_LINKS.map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="inline-flex items-center min-h-[44px] px-1.5 hover:underline underline-offset-4 transition-colors rounded"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Right: Configured Social / Mail Links + Copyright */}
          <div className="flex flex-col sm:flex-row items-center gap-4">
            <div className="flex items-center gap-2.5">
              {INSTAGRAM_URL && (
                <a
                  href={INSTAGRAM_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Mimsy on Instagram"
                  className="w-11 h-11 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center transition-colors"
                >
                  <Instagram className="w-4 h-4" aria-hidden="true" />
                </a>
              )}
              {YOUTUBE_URL && (
                <a
                  href={YOUTUBE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Mimsy on YouTube"
                  className="w-11 h-11 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center transition-colors"
                >
                  <Youtube className="w-4 h-4" aria-hidden="true" />
                </a>
              )}
              <a
                href={SUPPORT_HREF}
                aria-label={SUPPORT_EMAIL ? "Email Mimsy Crafts" : "Contact Mimsy Crafts"}
                className="w-11 h-11 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center transition-colors"
              >
                <Mail className="w-4 h-4" aria-hidden="true" />
              </a>
            </div>
            <p className="text-xs text-white/95 text-center sm:text-left">
              © 2026 Mimsy Crafts. All rights reserved.
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
