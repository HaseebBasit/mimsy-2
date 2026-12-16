import type { Metadata } from "next";
import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { buildPageMetadata } from "@/lib/seo";
import { SUPPORT_EMAIL, SUPPORT_HREF } from "@/lib/contact";

export const metadata: Metadata = buildPageMetadata({
  title: "Privacy Policy",
  description:
    "How MIMSY Crochet collects, stores, and protects your account information, order verification proofs, and learning progress.",
  path: "/privacy",
});

export default function PrivacyPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#FAF6F2] text-[#231915]">
      <Navbar />

      <main
        id="main-content"
        tabIndex={-1}
        className="flex-1 max-w-3xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-12 md:py-16"
      >
        <div className="bg-white border border-[#EFE4DD] rounded-2xl p-6 sm:p-10 shadow-card">
          <p className="text-xs font-bold uppercase tracking-wider text-[#9E4427]">
            Privacy &amp; Data Protection
          </p>
          <h1 className="mt-2 font-serif font-bold text-3xl sm:text-4xl text-[#231915]">
            Privacy Policy
          </h1>
          <p className="mt-2 text-xs text-[#5E504A]">
            Effective Date: December 2026 • MIMSY Crafts Studio
          </p>

          <div className="mt-8 space-y-6 text-sm text-[#5E504A] leading-relaxed">
            <section>
              <h2 className="font-serif font-bold text-lg text-[#231915]">
                1. Information We Collect
              </h2>
              <p className="mt-2">
                When you create an account, verify your email via OTP, or submit a
                payment for patterns, courses, or live sessions, we collect your
                name, email address, crochet skill preference, optional timezone,
                course progress, and payment verification details (transaction ID and
                receipt proof image).
              </p>
            </section>

            <section>
              <h2 className="font-serif font-bold text-lg text-[#231915]">
                2. How We Use Your Data
              </h2>
              <p className="mt-2">
                Your data is used strictly to authenticate your account, verify
                Local Bank Transfer / JazzCash / EasyPaisa receipts, deliver your
                unlocked PDFs and video lessons, and coordinate scheduled live 1-on-1
                coaching calls. We never sell or rent your personal information.
              </p>
            </section>

            <section>
              <h2 className="font-serif font-bold text-lg text-[#231915]">
                3. Session Storage &amp; Remember Me
              </h2>
              <p className="mt-2">
                Authentication tokens are stored in browser local storage when
                &ldquo;Remember Me&rdquo; is checked, or cleared automatically when your
                browser session closes if &ldquo;Remember Me&rdquo; is unchecked. You can
                sign out at any time from your dashboard.
              </p>
            </section>

            <section>
              <h2 className="font-serif font-bold text-lg text-[#231915]">
                4. Third-Party Services
              </h2>
              <p className="mt-2">
                Studio assets and verification media are hosted securely with
                Cloudinary, and lesson videos are embedded via YouTube. Payment
                receipt uploads are validated for safe image/PDF formats.
              </p>
            </section>

            <section>
              <h2 className="font-serif font-bold text-lg text-[#231915]">
                5. Account Deletion &amp; Data Requests
              </h2>
              <p className="mt-2">
                To request updates or deletion of your account information,{" "}
                {SUPPORT_EMAIL ? (
                  <>
                    email{" "}
                    <a
                      href={SUPPORT_HREF}
                      className="inline-flex items-center min-h-[44px] py-1 font-bold text-[#9E4427] hover:text-[#85381F] underline underline-offset-2"
                    >
                      {SUPPORT_EMAIL}
                    </a>{" "}
                    or use{" "}
                  </>
                ) : (
                  "use "
                )}
                <Link
                  href="/contact"
                  className="inline-flex items-center min-h-[44px] py-1 font-bold text-[#9E4427] hover:text-[#85381F] underline underline-offset-2"
                >
                  our contact form
                </Link>
                .
              </p>
            </section>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
