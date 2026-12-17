/* eslint-disable @next/next/no-img-element */
import type { Metadata } from "next";
import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { Scallop } from "@/components/Scallop";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "About Mimsy",
  description:
    "How Mimsy went from handmade crochet orders to teaching makers online with patterns, video courses and live 1-on-1 help.",
  path: "/about",
});

const STORY = [
  { img: "/design/tote.jpg", title: "First, the orders", text: "A tote for a friend, a baby blanket, then a waiting list. Each parcel went out with a note, and the replies asked the same thing. Can you show me how?" },
  { img: "/design/hands.jpg", title: "Then, the video calls", text: "The first lessons were calls with a phone propped on a stack of books. Students sent photos between sessions, and Mimsy drew arrows on them." },
  { img: "/design/studio.jpg", title: "Now, a studio online", text: "Written patterns, filmed courses and a live calendar. Mimsy still answers the stitch questions herself." },
];

const WORK = [
  { img: "/design/rabbit.jpg", label: "Amigurumi" },
  { img: "/design/tote.jpg", label: "Totes" },
  { img: "/design/cardigan.jpg", label: "Cardigans" },
  { img: "/design/coasters.jpg", label: "Coasters" },
];

export default function AboutPage() {
  return (
    <div className="min-h-screen flex flex-col bg-white text-[#261A17]">
      <Navbar />
      <main id="main-content" tabIndex={-1} className="flex-1 focus:outline-none">
        <section className="relative overflow-hidden bg-[#F8CDB5]">
          <img src="/design/doily-dark.svg" alt="" aria-hidden="true" className="m-spin absolute max-w-none pointer-events-none w-[900px] left-[-420px] bottom-[-480px] opacity-10" />
          <div className="m-wrap relative pt-16 pb-20 flex flex-wrap items-center gap-x-16 gap-y-12">
            <div className="m-reveal flex flex-col gap-6 flex-[1_1_440px] min-w-0">
              <h1 className="m-h1">She made things for other people. Then they asked to learn.</h1>
              <p className="m-lead max-w-[520px]">The story of one hook, a waiting list and a studio full of students.</p>
            </div>
            <div className="flex-[1_1_440px] min-w-0">
              <img src="/design/studio.jpg" alt="The Mimsy studio" className="block w-full aspect-[4/3] object-cover rounded-[10px] border-8 border-white shadow-[0_30px_60px_rgba(58,36,29,.25)]" />
            </div>
          </div>
        </section>

        <Scallop top="#F8CDB5" bottom="#FFFFFF" />

        <section>
          <div className="m-wrap pt-16 pb-20 grid gap-8" style={{ gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,300px),1fr))" }}>
            {STORY.map((s, i) => (
              <div key={s.title} className="m-lift flex flex-col gap-4">
                <div className="relative">
                  <img src={s.img} alt={s.title} className="block w-full aspect-[4/3] object-cover rounded-lg" />
                  <span className="absolute left-4 top-4 w-12 h-12 rounded-full bg-white flex items-center justify-center m-serif text-2xl text-[#B54E30]">{i + 1}</span>
                </div>
                <h2 className="m-serif m-0 text-[30px] leading-[1.2]">{s.title}</h2>
                <p className="m-0 text-[17px] leading-[1.6] text-[#6E5B53]">{s.text}</p>
              </div>
            ))}
          </div>
        </section>

        <Scallop top="#FFFFFF" bottom="#3A241D" />

        <section className="relative overflow-hidden bg-[#3A241D]">
          <img src="/design/doily-peach.svg" alt="" aria-hidden="true" className="m-spin absolute max-w-none pointer-events-none w-[900px] right-[-420px] top-[-200px] opacity-[.12]" />
          <div className="m-wrap relative pt-16 pb-20">
            <h2 className="m-h2 !text-white mb-10">Why there are two tiers</h2>
            <div className="flex flex-wrap gap-6">
              {[
                { img: "/design/coasters.jpg", title: "Beginner", text: "Full sentences, no abbreviations to decode, a photo for every new stitch and a slower video." },
                { img: "/design/shawl.jpg", title: "Advanced", text: "Standard abbreviations, the stitch chart, extra sizes and notes on changing the design." },
              ].map((t) => (
                <div key={t.title} className="flex-[1_1_380px] min-w-0 flex flex-wrap bg-[#FBF4EE] rounded-[10px] overflow-hidden">
                  <img src={t.img} alt={t.title} className="block flex-[1_1_200px] min-h-[240px] object-cover" />
                  <div className="flex-[1.2_1_220px] p-8 flex flex-col gap-3 justify-center">
                    <h3 className="m-h3">{t.title}</h3>
                    <p className="m-0 text-[17px] leading-[1.6] text-[#6E5B53]">{t.text}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <Scallop top="#3A241D" bottom="#FBF4EE" />

        <section className="bg-[#FBF4EE]">
          <div className="m-wrap pt-16 pb-20">
            <div className="flex flex-wrap items-end justify-between gap-6 mb-10">
              <h2 className="m-h2">Off the hook</h2>
              <Link href="/patterns" className="m-btn m-btn-cocoa">Shop the patterns</Link>
            </div>
            <div className="grid gap-5 m-g2" style={{ gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,240px),1fr))" }}>
              {WORK.map((w) => (
                <Link key={w.label} href="/patterns" className="m-lift relative block rounded-lg overflow-hidden no-underline aspect-[4/5]">
                  <img src={w.img} alt={w.label} className="absolute inset-0 w-full h-full object-cover" />
                  <span className="absolute left-4 bottom-4 bg-white rounded px-4 py-2 m-serif text-xl text-[#261A17]">{w.label}</span>
                </Link>
              ))}
            </div>
          </div>
        </section>

        <Scallop top="#FBF4EE" bottom="#F8CDB5" />

        <section className="bg-[#F8CDB5]">
          <div className="m-wrap pt-14 pb-16 flex flex-wrap items-center gap-x-14 gap-y-8">
            <img src="/design/badge.png" alt="Mimsy" className="m-spin w-[220px] h-[220px] rounded-full bg-[#FBF4EE] flex-none" style={{ animationDuration: "60s" }} />
            <div className="flex-[1_1_420px] flex flex-col gap-5">
              <h2 className="m-h2">Bring the row you are stuck on</h2>
              <p className="m-lead max-w-[560px]">Book a live 1-on-1. Mimsy watches your hands and marks the row on a shared chart.</p>
              <div><Link href="/dashboard/live-class" className="m-btn m-btn-cocoa m-btn-lg">Book a session</Link></div>
            </div>
          </div>
        </section>
      </main>
      <Footer above="#F8CDB5" />
    </div>
  );
}
