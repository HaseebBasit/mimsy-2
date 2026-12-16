import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Page Not Found",
  robots: { index: false, follow: true },
};

export default function NotFoundPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#FAF6F2] text-[#231915]">
      <Navbar />

      <main id="main-content" tabIndex={-1} className="flex-1 flex items-center justify-center px-4 sm:px-6 lg:px-8 py-14 md:py-20 focus:outline-none">
        <div className="max-w-xl w-full text-center animate-fade-up">
          {/* Custom Cute Tangled Yarn Ball + Wooden Crochet Hook SVG */}
          <div className="mx-auto w-44 h-36 flex items-center justify-center animate-yarn-bob">
            <svg
              width="176"
              height="140"
              viewBox="0 0 176 140"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
            >
              {/* Soft blush shadow pool */}
              <ellipse cx="88" cy="124" rx="52" ry="9" fill="#EBD7CC" opacity="0.65" />

              {/* Tangled trailing yarn loops */}
              <path
                d="M24 106C34 96 42 114 54 106C62 101 58 88 68 85"
                stroke="#C86442"
                strokeWidth="3"
                strokeLinecap="round"
              />
              <path
                d="M118 96C132 108 148 92 154 106C158 115 144 121 134 114"
                stroke="#E4B39D"
                strokeWidth="2.8"
                strokeLinecap="round"
              />

              {/* Blush secondary yarn puff */}
              <circle
                cx="66"
                cy="74"
                r="26"
                fill="#F4E7E0"
                stroke="#C86442"
                strokeWidth="2.4"
              />
              <path
                d="M46 66C57 60 72 62 84 72"
                stroke="#C86442"
                strokeWidth="1.9"
                strokeLinecap="round"
              />
              <path
                d="M44 79C56 74 71 76 85 84"
                stroke="#C86442"
                strokeWidth="1.9"
                strokeLinecap="round"
              />

              {/* Main terracotta yarn ball */}
              <circle
                cx="98"
                cy="68"
                r="34"
                fill="#C86442"
                stroke="#231915"
                strokeWidth="2.2"
              />
              <path
                d="M70 54C84 44 106 46 125 60"
                stroke="#FAF6F2"
                strokeWidth="2.1"
                strokeLinecap="round"
                opacity="0.85"
              />
              <path
                d="M67 70C84 60 107 62 128 76"
                stroke="#FAF6F2"
                strokeWidth="2.1"
                strokeLinecap="round"
                opacity="0.85"
              />
              <path
                d="M84 37C78 55 80 79 92 100"
                stroke="#FAF6F2"
                strokeWidth="2.1"
                strokeLinecap="round"
                opacity="0.85"
              />
              <path
                d="M108 36C101 55 102 78 113 98"
                stroke="#FAF6F2"
                strokeWidth="2.1"
                strokeLinecap="round"
                opacity="0.85"
              />

              {/* Cute subtle sleeping/curious face on main yarn ball */}
              <circle cx="91" cy="67" r="2.2" fill="#231915" />
              <circle cx="107" cy="67" r="2.2" fill="#231915" />
              <path
                d="M96 73C98 75.5 101 75.5 103 73"
                stroke="#231915"
                strokeWidth="2"
                strokeLinecap="round"
              />

              {/* Wooden crochet hook tucked through the tangle */}
              <path
                d="M52 104L138 24C142 20 148 21 150 25C152 29 149 34 144 35L139 36"
                stroke="#8B5E3C"
                strokeWidth="5.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M52 104L138 24C142 20 148 21 150 25C152 29 149 34 144 35L139 36"
                stroke="#C89B74"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>

          <span className="mt-4 inline-block px-3.5 py-1 rounded-full text-xs font-bold bg-[#DCE3D6] text-[#4D5E46]">
            404 • Dropped Stitch
          </span>

          <h1 className="mt-4 font-serif font-bold text-3xl md:text-5xl text-[#231915] leading-tight">
            Oops! Looks like we dropped a stitch.
          </h1>

          <p className="mt-4 text-sm sm:text-base text-[#5E504A] max-w-md mx-auto leading-relaxed">
            The page or pattern you’re looking for seems to have unraveled or moved to another
            row. Let’s get you back to your project!
          </p>

          {/* Recovery Actions */}
          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3.5">
            <Link
              href="/"
              className="w-full sm:w-auto min-h-[44px] inline-flex items-center justify-center rounded-xl bg-[#9E4427] hover:bg-[#85381F] text-white font-bold text-sm sm:text-base px-6 py-3.5 shadow-sm transition-all duration-200 active:scale-[0.98]"
            >
              Back to Home
            </Link>
            <Link
              href="/patterns"
              className="w-full sm:w-auto min-h-[44px] inline-flex items-center justify-center rounded-xl bg-white border border-[#D9C5B9] hover:border-[#9E4427] text-[#231915] hover:text-[#9E4427] font-bold text-sm sm:text-base px-6 py-3.5 transition-all duration-200 active:scale-[0.98]"
            >
              Browse Free Patterns
            </Link>
          </div>

          {/* Quick Popular Links Strip */}
          <div className="mt-8 pt-6 border-t border-[#EFE4DD] flex flex-wrap items-center justify-center gap-x-3 gap-y-2 text-xs sm:text-sm text-[#5E504A]">
            <Link
              href="/free-resources"
              className="inline-flex items-center min-h-[44px] font-medium text-[#9E4427] hover:underline underline-offset-4"
            >
              Free Starter Coasters
            </Link>
            <span aria-hidden="true">•</span>
            <Link
              href="/tutorials"
              className="inline-flex items-center min-h-[44px] font-medium text-[#9E4427] hover:underline underline-offset-4"
            >
              Magic Ring Tutorial
            </Link>
            <span aria-hidden="true">•</span>
            <Link
              href="/courses#live-coaching"
              className="inline-flex items-center min-h-[44px] font-medium text-[#9E4427] hover:underline underline-offset-4"
            >
              Book 1-on-1 Help
            </Link>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
