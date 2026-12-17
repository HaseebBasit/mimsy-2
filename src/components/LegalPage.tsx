/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { CalendarDays, Mail } from "lucide-react";
import { Navbar } from "./Navbar";
import { Footer } from "./Footer";
import { Scallop } from "./Scallop";

export interface LegalSection {
  title: string;
  body: React.ReactNode;
}

export function LegalPage({ title, intro, updated, sections }: { title: string; intro: string; updated: string; sections: LegalSection[] }) {
  return (
    <div className="min-h-screen flex flex-col bg-white text-[#261A17]">
      <Navbar />
      <main id="main-content" tabIndex={-1} className="flex-1 focus:outline-none">
        <section className="relative overflow-hidden bg-[#F8CDB5]">
          <img src="/design/doily-dark.svg" alt="" aria-hidden="true" className="m-spin absolute max-w-none pointer-events-none w-[760px] right-[-260px] top-[-300px] opacity-10" />
          <div className="m-wrap relative pt-16 pb-[72px] flex flex-col gap-5 max-w-[1440px]">
            <h1 className="m-h1 m-reveal">{title}</h1>
            <p className="m-lead max-w-[620px]">{intro}</p>
            <div className="flex flex-wrap gap-x-7 gap-y-2 text-[15px] font-semibold">
              <span className="inline-flex items-center gap-2"><CalendarDays className="w-[18px] h-[18px] text-[#B54E30]" aria-hidden="true" />Last updated {updated}</span>
              <Link href="/contact" className="inline-flex items-center gap-2 text-[#261A17]"><Mail className="w-[18px] h-[18px] text-[#B54E30]" aria-hidden="true" />Questions? Write to the studio</Link>
            </div>
          </div>
        </section>
        <Scallop top="#F8CDB5" bottom="#FFFFFF" />
        <div className="m-wrap pt-14 pb-20 flex flex-wrap gap-x-14 gap-y-8 items-start">
          <nav aria-label="On this page" className="flex-[0_1_260px] lg:sticky lg:top-28 flex flex-col gap-1">
            <p className="m-0 mb-2 text-[15px] font-semibold text-[#B54E30]">On this page</p>
            {sections.map((s, i) => (
              <a key={s.title} href={`#s${i}`} className="py-2 border-b border-dashed border-[#EADCD2] text-base text-[#261A17] no-underline hover:text-[#B54E30]">{s.title}</a>
            ))}
          </nav>
          <div className="flex-[1_1_520px] min-w-0 flex flex-col gap-4">
            {sections.map((s, i) => (
              <section key={s.title} id={`s${i}`} className="scroll-mt-28 bg-[#FBF4EE] rounded-lg px-[clamp(22px,3vw,36px)] py-7">
                <h2 className="m-serif m-0 text-[28px] leading-[1.25]">{s.title}</h2>
                <div className="mt-3 text-[17px] leading-[1.65] text-[#6E5B53] [&_a]:text-[#B54E30] [&_a]:font-semibold">{s.body}</div>
              </section>
            ))}
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
