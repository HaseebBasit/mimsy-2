import type { Metadata } from "next";
import Link from "next/link";
import { Calendar, Clock, Mail, MessageSquareHeart, ShieldCheck } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { ContactForm } from "@/components/ContactForm";
import { buildPageMetadata } from "@/lib/seo";
import { SUPPORT_EMAIL, SUPPORT_HREF } from "@/lib/contact";

export const metadata: Metadata = buildPageMetadata({
  title: "Contact Mimsy Crafts Studio",
  description:
    "Reach out to Mimsy Crafts for pattern support, Local Bank/JazzCash/EasyPaisa receipt verification help, or 1-on-1 live crochet coaching inquiries.",
  path: "/contact",
});

export default function ContactPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#FAF6F2] text-[#231915]">
      <Navbar />

      <main
        id="main-content"
        tabIndex={-1}
        className="flex-1 max-w-5xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-12 md:py-16"
      >
        <div className="max-w-2xl">
          <span className="inline-block px-3.5 py-1.5 rounded-full text-xs font-bold bg-[#F4E7E0] text-[#9E4427]">
            Studio Support &amp; Inquiries
          </span>
          <h1 className="mt-4 font-serif font-bold text-3xl sm:text-4xl text-[#231915] leading-tight">
            We&apos;d Love to Hear From You
          </h1>
          <p className="mt-3 text-base text-[#5E504A] leading-relaxed">
            Whether you need help reading a pattern row, verifying a Local Bank,
            JazzCash, or EasyPaisa receipt, or scheduling a 1-on-1 stitch review,
            our studio team is ready to help.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white border border-[#EFE4DD] rounded-2xl p-6 sm:p-7 shadow-card flex flex-col justify-between">
            <div>
              <div className="w-11 h-11 rounded-xl bg-[#F4E7E0] text-[#9E4427] flex items-center justify-center">
                <Mail className="w-5 h-5" aria-hidden="true" />
              </div>
              <h2 className="mt-4 font-serif font-bold text-xl text-[#231915]">
                Email Studio Support
              </h2>
              <p className="mt-2 text-sm text-[#5E504A] leading-relaxed">
                For order verification updates, account recovery, or general crochet
                pattern questions, send us an email with your account address or
                receipt reference.
              </p>
            </div>

            <div className="mt-6">
              <a
                href={
                  SUPPORT_EMAIL
                    ? `${SUPPORT_HREF}?subject=MIMSY%20Crochet%20Support%20Inquiry`
                    : "#contact-form-heading"
                }
                className="inline-flex items-center justify-center gap-2 min-h-[44px] rounded-xl bg-[#9E4427] hover:bg-[#85381F] text-white font-bold text-sm px-5 py-2.5 transition-colors break-all"
              >
                <Mail className="w-4 h-4 shrink-0" aria-hidden="true" />
                {SUPPORT_EMAIL || "Use the message form below"}
              </a>
            </div>
          </div>

          <div className="bg-white border border-[#EFE4DD] rounded-2xl p-6 sm:p-7 shadow-card flex flex-col justify-between">
            <div>
              <div className="w-11 h-11 rounded-xl bg-[#DCE3D6] text-[#4D5E46] flex items-center justify-center">
                <Calendar className="w-5 h-5" aria-hidden="true" />
              </div>
              <h2 className="mt-4 font-serif font-bold text-xl text-[#231915]">
                Book Live 1-on-1 Stitch Help
              </h2>
              <p className="mt-2 text-sm text-[#5E504A] leading-relaxed">
                Stuck on amigurumi shaping, tension, or pattern reading? Book a
                private 45-minute video call via Google Meet or Zoom directly with
                Mimsy.
              </p>
            </div>

            <div className="mt-6">
              <Link
                href="/courses#live-coaching"
                className="inline-flex items-center justify-center gap-2 min-h-[44px] rounded-xl border border-[#D9C5B9] bg-[#FAF6F2] hover:border-[#9E4427] text-[#231915] hover:text-[#9E4427] font-bold text-sm px-5 py-2.5 transition-colors"
              >
                <MessageSquareHeart className="w-4 h-4" aria-hidden="true" />
                View Live Slot Calendar
              </Link>
            </div>
          </div>
        </div>

        <ContactForm />

        <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-[#F9EFEA] border border-[#EBD7CC] rounded-2xl p-6">
            <div className="flex items-center gap-2.5 text-[#231915]">
              <Clock className="w-5 h-5 text-[#9E4427]" aria-hidden="true" />
              <h2 className="font-serif font-bold text-lg">
                Studio Hours &amp; Response Time
              </h2>
            </div>
            <ul className="mt-3 space-y-2 text-sm text-[#5E504A]">
              <li>Typical email reply window: within 24 hours (Monday–Saturday)</li>
              <li>Instructor primary timezone: Asia/Shanghai (GMT+8)</li>
              <li>Pakistan maker support hours: 10:00 AM – 8:00 PM PKT (GMT+5)</li>
            </ul>
          </div>

          <div className="bg-[#F9EFEA] border border-[#EBD7CC] rounded-2xl p-6">
            <div className="flex items-center gap-2.5 text-[#231915]">
              <ShieldCheck className="w-5 h-5 text-[#4D5E46]" aria-hidden="true" />
              <h2 className="font-serif font-bold text-lg">
                Payment Verification Help
              </h2>
            </div>
            <p className="mt-3 text-sm text-[#5E504A] leading-relaxed">
              Orders paid via Local Bank Transfer, JazzCash, or EasyPaisa are
              verified manually against your receipt reference and uploaded proof.
              Include your Transaction ID when emailing for fastest review.
            </p>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
