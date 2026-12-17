import type { Metadata } from "next";
import Link from "next/link";
import { CalendarDays, Check, Clock, Mail, Plus, Timer } from "lucide-react";
import { PageHero } from "@/components/PageHero";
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

const FAQ = [
  { q: "How long does payment approval take?", a: "Receipts are checked by hand, usually the same day. Your portal shows “Verification pending” until then." },
  { q: "Do I need to know how to read charts?", a: "No. Beginner tiers are written out in full, and the free tutorials teach the symbols." },
  { q: "What if my timezone is different?", a: "Set it once in your portal settings. Every session time follows it." },
  { q: "Can I sell what I make?", a: "Yes, in small batches with credit to Mimsy. The PDFs and videos stay personal to you." },
];

export default function ContactPage() {
  const cards = [
    { Icon: Mail, title: "Email support", body: SUPPORT_EMAIL ? <a href={SUPPORT_HREF} className="text-[#B5132F] font-semibold">{SUPPORT_EMAIL}</a> : <span>Use the form on this page</span> },
    { Icon: Clock, title: "Studio hours", body: <span>Monday to Saturday, 10:00 am to 6:00 pm PKT</span> },
    { Icon: Timer, title: "Response time", body: <span>Within one working day</span> },
    { Icon: CalendarDays, title: "Live 1-on-1", body: <span>For help while you work. <Link href="/dashboard/live-class" className="text-[#B5132F] font-semibold">Book a session</Link></span> },
  ];
  return (
    <div className="min-h-screen flex flex-col bg-white text-[#240A12]">
      <main id="main-content" tabIndex={-1} className="flex-1 focus:outline-none">
        <PageHero title="Tell us which row you are on" lead="Questions about a stitch, a payment or a session all come to the same small studio." sticker="cardigan" />

        <section>
          <div className="m-wrap pt-[clamp(36px,4vw,56px)] pb-10 grid gap-[18px]" style={{ gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,240px),1fr))" }}>
            {cards.map(({ Icon, title, body }) => (
              <div key={title} className="bg-white border border-[#F2DACD] rounded-[30px] p-6 flex flex-col gap-2">
                <div className="w-[50px] h-[50px] mb-1.5 rounded-full bg-[#F8CDB5] flex items-center justify-center text-[#B5132F]"><Icon className="w-[22px] h-[22px]" aria-hidden="true" /></div>
                <span className="text-[18px] font-bold">{title}</span>
                <div className="text-[17px] font-medium leading-[1.5] text-[#6B474F]">{body}</div>
              </div>
            ))}
          </div>
          <div className="m-wrap pb-[72px] flex flex-wrap gap-7 items-stretch">
            <div className="flex-[1.5_1_460px] max-sm:basis-full min-w-0 bg-[#FDEDE2] rounded-[30px] px-[clamp(20px,2.8vw,40px)] py-[clamp(28px,3vw,44px)]"><ContactForm /></div>
            <aside className="flex-[1_1_340px] min-w-0 bg-[#B5132F] text-white rounded-[30px] px-[clamp(22px,2.5vw,36px)] py-[clamp(28px,3vw,44px)] flex flex-col gap-[18px]">
              <h2 className="m-h2 !text-white">Paid, but still locked?</h2>
              <p className="m-lead">Receipts are checked by hand, usually the same day. If it has been longer, send us:</p>
              {["Your Transaction ID", "The name on the sending account", "What you bought"].map((t) => (
                <div key={t} className="flex items-center gap-3.5 bg-white rounded-full px-4 py-3.5 text-[16px] font-bold text-[#240A12]">
                  <Check className="w-5 h-5 text-[#B5132F]" aria-hidden="true" />{t}
                </div>
              ))}
            </aside>
          </div>
        </section>

        <section>
          <div className="m-wrap pb-[clamp(64px,7vw,100px)] flex flex-wrap gap-x-14 gap-y-8">
            <div className="flex-[1_1_300px] flex flex-col gap-3">
              <h2 className="m-h2">Before you ask</h2>
              <p className="m-lead text-[#6B474F]">The four questions we answer most.</p>
            </div>
            <div className="flex-[2_1_460px] max-sm:basis-full min-w-0">
              {FAQ.map((f, i) => (
                <details key={f.q} open={i === 0} className="group border-b-2 border-[#F2DACD]">
                  <summary className="flex items-center justify-between gap-4 min-h-[64px] cursor-pointer list-none text-[18px] font-bold [&::-webkit-details-marker]:hidden">
                    {f.q}
                    <Plus className="w-6 h-6 flex-none text-[#B5132F] transition-transform group-open:rotate-45" aria-hidden="true" />
                  </summary>
                  <p className="m-0 pb-[22px] pr-10 max-w-[62ch] text-[17px] font-medium leading-[1.5] text-[#6B474F]">{f.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
