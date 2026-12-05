import type { Metadata } from "next";
import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { buildPageMetadata } from "@/lib/seo";
import { SUPPORT_HREF, SUPPORT_LABEL } from "@/lib/contact";

export const metadata: Metadata = buildPageMetadata({
  title: "Terms of Service",
  description:
    "Terms of Service for purchasing digital crochet PDF patterns, video courses, and live 1-on-1 coaching sessions on MIMSY Crochet.",
  path: "/terms",
});

export default function TermsPage() {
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
            Legal &amp; Studio Policies
          </p>
          <h1 className="mt-2 font-serif font-bold text-3xl sm:text-4xl text-[#231915]">
            Terms of Service
          </h1>
          <p className="mt-2 text-xs text-[#5E504A]">
            Effective Date: December 2026 • MIMSY Crafts Studio
          </p>

          <div className="mt-8 space-y-6 text-sm text-[#5E504A] leading-relaxed">
            <section>
              <h2 className="font-serif font-bold text-lg text-[#231915]">
                1. Digital Crochet Patterns &amp; Licensing
              </h2>
              <p className="mt-2">
                All paid and free PDF crochet patterns, stitch charts, and video
                walkthroughs available on MIMSY Crochet are for personal,
                non-commercial craft use. You may sell finished physical handmade
                items made in small batches with pattern credit to MIMSY Crafts,
                but you may not redistribute, resell, upload, or share our digital
                PDF files, course videos, or written pattern text.
              </p>
            </section>

            <section>
              <h2 className="font-serif font-bold text-lg text-[#231915]">
                2. Courses &amp; Live 1-on-1 Coaching
              </h2>
              <p className="mt-2">
                Course enrollments grant personal access through your verified
                student account. Live 1-on-1 coaching slots are scheduled in
                Asia/Shanghai (GMT+8) with Pakistan Standard Time (PKT) previews
                for convenience. Rescheduling is free up to 12 hours before the
                scheduled call start time.
              </p>
            </section>

            <section>
              <h2 className="font-serif font-bold text-lg text-[#231915]">
                3. Manual Payment Verification &amp; Refunds
              </h2>
              <p className="mt-2">
                Orders placed via Local Bank Transfer, JazzCash, or EasyPaisa are
                verified by our studio team after inspecting your transaction
                reference and uploaded payment proof. Because digital pattern PDFs
                and unlocked video libraries cannot be returned once delivered,
                completed digital purchases are non-refundable unless duplicate
                billing occurred or technical access cannot be restored.
              </p>
            </section>

            <section>
              <h2 className="font-serif font-bold text-lg text-[#231915]">
                4. Student Accounts &amp; Conduct
              </h2>
              <p className="mt-2">
                Account credentials are for single-learner use. Accounts found
                attempting unauthorized access, tampering with verification flows,
                or sharing paid studio assets may be suspended.
              </p>
            </section>

            <section>
              <h2 className="font-serif font-bold text-lg text-[#231915]">
                5. Questions &amp; Contact
              </h2>
              <p className="mt-2">
                Questions about these terms? Email{" "}
                <a
                  href={SUPPORT_HREF}
                  className="inline-flex items-center min-h-[44px] py-1 font-bold text-[#9E4427] hover:text-[#85381F] underline underline-offset-2"
                >
                  {SUPPORT_LABEL}
                </a>{" "}
                or visit our{" "}
                <Link
                  href="/contact"
                  className="inline-flex items-center min-h-[44px] py-1 font-bold text-[#9E4427] hover:text-[#85381F] underline underline-offset-2"
                >
                  Contact page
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
