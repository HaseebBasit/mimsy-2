/* eslint-disable @next/next/no-img-element */
import type { Metadata } from "next";
import Link from "next/link";
import { CalendarDays, ChevronDown, Clock, Hash, Mail, Timer, User, ShoppingBag } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { Scallop } from "@/components/Scallop";
import { ContactForm } from "@/components/ContactForm";
import { buildPageMetadata } from "@/lib/seo";
import { SUPPORT_EMAIL, SUPPORT_HREF } from "@/lib/contact";

export const metadata: Metadata = buildPageMetadata({
  title: "Contact Mimsy Crafts Studio",
  description:
    "Reach out to Mimsy Crafts for pattern support, Local Bank/JazzCash/EasyPaisa receipt verification help, or 1-on-1 live crochet coaching inquiries.",
  path: "/contact",
});

const FAQ = [
  { q: "How long does payment approval take?", a: "Receipts are checked by hand, usually the same day. Your portal shows “Verification pending” until then." },
  { q: "Do I need to know how to read charts?", a: "No. Beginner tiers are written out in full, and the free tutorials teach the symbols." },
  { q: "What if my timezone is different?", a: "Set it once in your portal settings. Every session time follows it." },
  { q: "Can I sell what I make?", a: "Yes, in small batches with credit to Mimsy. The PDFs and videos stay personal to you." },
];

export default function ContactPage() {
  const cards = [
    { Icon: Mail, title: "Email support", body: SUPPORT_EMAIL ? <a href={SUPPORT_HREF} className="text-[#B54E30] font-semibold">{SUPPORT_EMAIL}</a> : <span>Use the form on this page</span> },
    { Icon: Clock, title: "Studio hours", body: <span>Monday to Saturday, 10:00 am to 6:00 pm PKT</span> },
    { Icon: Timer, title: "Response time", body: <span>Within one working day</span> },
    { Icon: CalendarDays, title: "Live 1-on-1", body: <span>For help while you work. <Link href="/dashboard/live-class" className="text-[#B54E30] font-semibold">Book a session</Link></span> },
  ];
  return (
    <div className="min-h-screen flex flex-col bg-white text-[#261A17]">
      <Navbar />
      <main id="main-content" tabIndex={-1} className="flex-1 focus:outline-none">
        <section className="relative overflow-hidden bg-[#3A241D]">
          <img src="/design/doily-peach.svg" alt="" aria-hidden="true" className="m-spin absolute max-w-none pointer-events-none w-[900px] left-[-440px] top-[-240px] opacity-[.12]" />
          <div className="m-wrap relative pt-16 pb-20 flex flex-wrap items-center gap-x-16 gap-y-12">
            <div className="m-reveal flex flex-col gap-6 flex-[1_1_440px] min-w-0">
              <h1 className="m-h1 !text-white">Tell us which row you are on</h1>
              <p className="m-lead text-[#EADCD2] max-w-[520px]">Questions about a stitch, a payment or a session all come to the same small studio.</p>
            </div>
            <div className="flex-[1_1_420px] min-w-0">
              <img src="/design/studio.jpg" alt="The studio" className="block w-full aspect-[4/3] object-cover rounded-[10px]" />
            </div>
          </div>
        </section>
        <Scallop top="#3A241D" bottom="#FFFFFF" />

        <section>
          <div className="m-wrap pt-14 pb-16 grid gap-5" style={{ gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,240px),1fr))" }}>
            {cards.map(({ Icon, title, body }) => (
              <div key={title} className="m-lift bg-[#FBF4EE] rounded-lg p-6 flex flex-col gap-3">
                <div className="w-12 h-12 rounded-full bg-[#F8CDB5] flex items-center justify-center text-[#B54E30]"><Icon className="w-[22px] h-[22px]" aria-hidden="true" /></div>
                <span className="text-[17px] font-semibold">{title}</span>
                <div className="text-base leading-[1.55] text-[#6E5B53]">{body}</div>
              </div>
            ))}
          </div>
          <div className="m-wrap pb-20 flex flex-wrap gap-x-14 gap-y-10 items-start">
            <div className="flex-[1.4_1_480px] min-w-0"><ContactForm /></div>
            <aside className="flex-[1_1_340px] min-w-0 relative overflow-hidden bg-[#B54E30] text-white rounded-[10px] p-8 flex flex-col gap-4">
              <img src="/design/doily-peach.svg" alt="" aria-hidden="true" className="m-spin absolute max-w-none pointer-events-none w-[520px] right-[-260px] bottom-[-260px] opacity-30" />
              <h2 className="m-h3 !text-white relative">Paid, but still locked?</h2>
              <p className="m-0 relative text-[17px] leading-[1.6]">Receipts are checked by hand, usually the same day. If it has been longer, send us:</p>
              {[[Hash, "Your Transaction ID"], [User, "The name on the sending account"], [ShoppingBag, "What you bought"]].map(([Icon, t]) => {
                const I = Icon as typeof Hash;
                return (
                  <div key={t as string} className="relative flex items-center gap-3 bg-white/10 rounded-md px-4 py-3">
                    <I className="w-5 h-5 text-[#F8CDB5]" aria-hidden="true" />
                    <span className="text-base font-semibold">{t as string}</span>
                  </div>
                );
              })}
            </aside>
          </div>
        </section>

        <Scallop top="#FFFFFF" bottom="#FBF4EE" />
        <section className="bg-[#FBF4EE]">
          <div className="m-wrap pt-14 pb-20 flex flex-wrap gap-x-14 gap-y-8">
            <div className="flex-[1_1_300px] flex flex-col gap-3">
              <h2 className="m-h2">Before you ask</h2>
              <p className="m-lead text-[#6E5B53]">The four questions we answer most.</p>
            </div>
            <div className="flex-[2_1_520px] min-w-0 flex flex-col gap-3">
              {FAQ.map((f, i) => (
                <details key={f.q} open={i === 0} className="group bg-white rounded-lg px-6">
                  <summary className="flex items-center justify-between gap-4 min-h-[64px] cursor-pointer list-none text-[18px] font-semibold [&::-webkit-details-marker]:hidden">
                    {f.q}
                    <ChevronDown className="w-5 h-5 text-[#B54E30] transition-transform group-open:rotate-180" aria-hidden="true" />
                  </summary>
                  <p className="m-0 pb-5 text-base leading-[1.6] text-[#6E5B53]">{f.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>
      </main>
      <Footer above="#FBF4EE" />
    </div>
  );
}
