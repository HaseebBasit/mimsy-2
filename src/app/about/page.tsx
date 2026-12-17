/* eslint-disable @next/next/no-img-element */
import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/PageHero";
import { Footer } from "@/components/Footer";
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
    <div className="min-h-screen flex flex-col bg-white text-[#240A12]">
      <main id="main-content" tabIndex={-1} className="flex-1 focus:outline-none">
        <PageHero title="She made things for other people. Then they asked to learn." lead="The story of one hook, a waiting list and a studio full of students." sticker="tote" />

        <section className="m-wrap pt-[clamp(36px,5vw,72px)] pb-[clamp(60px,7vw,100px)]">
          {STORY.map((s, i) => (
            <div key={s.title} className={`flex flex-wrap items-center gap-x-20 gap-y-8 py-9 ${i % 2 ? "flex-row-reverse" : ""}`}>
              <div className="relative flex-[1_1_400px] max-sm:basis-full min-w-0 pr-[22px] pb-[22px]">
                <div className="absolute left-[22px] top-[22px] right-0 bottom-0 rounded-[30px]" style={{ background: i % 2 ? "#B5132F" : "#F8CDB5" }} />
                <img src={s.img} alt="" data-rise className="relative block w-full aspect-[4/3] object-cover rounded-[30px]" />
              </div>
              <div className="flex-[1_1_380px] max-sm:basis-full min-w-0 flex flex-col gap-4">
                <h2 className="m-h2">{s.title}</h2>
                <p className="m-lead text-[#6B474F]">{s.text}</p>
              </div>
            </div>
          ))}
        </section>

        <section className="bg-[#240A12]">
          <div className="m-wrap pt-[clamp(56px,6vw,84px)] pb-[clamp(64px,7.2vw,104px)]">
            <h2 className="m-h2 !text-white max-w-[640px] mb-9">Why there are two tiers</h2>
            <div className="grid lg:grid-cols-2 gap-6">
              {[
                { img: "/design/coasters.jpg", title: "Beginner", dots: 2, text: "Full sentences, no abbreviations to decode, a photo for every new stitch and a slower video." },
                { img: "/design/shawl.jpg", title: "Advanced", dots: 4, text: "Standard abbreviations, the stitch chart, extra sizes and notes on changing the design." },
              ].map((t) => (
                <div key={t.title} className="flex flex-wrap bg-white rounded-[30px] overflow-hidden">
                  <img src={t.img} alt="" data-rise className="block flex-[1_1_160px] min-w-0 w-full h-[240px] sm:h-auto sm:min-h-[300px] object-cover max-sm:basis-full" />
                  <div className="flex-[1.5_1_240px] p-[30px] flex flex-col gap-3 justify-center">
                    <h3 className="m-h3">{t.title}</h3>
                    <span role="img" aria-label={`Difficulty ${t.dots} of 5`} className="inline-flex gap-1">
                      {[0, 1, 2, 3, 4].map((d) => (<span key={d} className={`w-2.5 h-2.5 rounded-full border border-[#B5132F] ${d < t.dots ? "bg-[#B5132F]" : ""}`} />))}
                    </span>
                    <p className="m-0 text-[17px] font-medium leading-[1.5] text-[#6B474F]">{t.text}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="bg-[#FDEDE2]">
          <div className="m-wrap pt-[clamp(56px,6vw,84px)] pb-[clamp(64px,7.2vw,104px)]">
            <div className="flex flex-wrap items-end justify-between gap-5 mb-9">
              <h2 className="m-h2">Off the hook</h2>
              <Link href="/patterns" className="m-btn m-btn-cocoa">Shop the patterns</Link>
            </div>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 lg:gap-5 items-start">
              {WORK.map((w, i) => (
                <Link key={w.label} href="/patterns" className={`m-lift relative block rounded-[30px] overflow-hidden no-underline ${i % 2 ? "mt-6 lg:mt-11" : ""}`}>
                  <img src={w.img} alt="" data-rise className="block w-full h-[clamp(230px,29vw,420px)] object-cover" />
                  <span className="absolute left-3.5 bottom-3.5 bg-white rounded-full px-[18px] py-2.5 m-serif text-[17px] lg:text-[21px] leading-[1.2] text-[#240A12]">{w.label}</span>
                </Link>
              ))}
            </div>
          </div>
        </section>

        <section className="bg-[#F8CDB5]">
          <div className="m-wrap py-[clamp(56px,5.6vw,80px)] flex flex-wrap items-center gap-x-16 gap-y-8">
            <img src="/design/badge.png" alt="" data-pop className="w-[200px] h-[200px] lg:w-[260px] lg:h-[260px] rounded-full bg-[#FDEDE2] flex-none" />
            <div className="flex-[1_1_380px] max-sm:basis-full flex flex-col items-start gap-[18px]">
              <h2 className="m-h2">Bring the row you are stuck on</h2>
              <p className="m-lead">Book a live 1-on-1. Mimsy watches your hands and marks the row on a shared chart.</p>
              <Link href="/dashboard/live-class" className="m-btn m-btn-cocoa">Book a session</Link>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
