import Link from "next/link";
import { CalendarDays, Mail } from "lucide-react";
import { PageHero } from "./PageHero";
import { Footer } from "./Footer";

export interface LegalSection {
  title: string;
  body: React.ReactNode;
}

export function LegalPage({ title, intro, updated, sections }: { title: string; intro: string; updated: string; sections: LegalSection[] }) {
  return (
    <div className="min-h-screen flex flex-col bg-white text-[#240A12]">
      <main id="main-content" tabIndex={-1} className="flex-1 focus:outline-none">
        <PageHero title={title} lead={intro}>
          <div className="flex flex-wrap gap-2.5 text-[16px] font-bold">
            <span className="inline-flex items-center gap-2.5 rounded-full bg-white px-[18px] py-2.5"><CalendarDays className="w-[18px] h-[18px] text-[#B5132F]" aria-hidden="true" />Last updated {updated}</span>
            <Link href="/contact" className="inline-flex items-center gap-2.5 rounded-full bg-white px-[18px] py-2.5 text-[#240A12] no-underline hover:text-[#B5132F]"><Mail className="w-[18px] h-[18px] text-[#B5132F]" aria-hidden="true" />Questions? Write to the studio</Link>
          </div>
        </PageHero>
        <div className="m-wrap pt-14 pb-20 flex flex-wrap gap-x-14 gap-y-8 items-start">
          <nav aria-label="On this page" className="flex-[0_1_300px] lg:sticky lg:top-28 flex flex-col gap-1">
            <p className="m-0 mb-2 text-[16px] font-bold">On this page</p>
            {sections.map((s, i) => (
              <a key={s.title} href={`#s${i}`} className="py-2 text-[16px] font-medium text-[#240A12] no-underline hover:text-[#B5132F]">{s.title}</a>
            ))}
          </nav>
          <div className="flex-[1_1_520px] min-w-0 flex flex-col gap-4">
            {sections.map((s, i) => (
              <section key={s.title} id={`s${i}`} className="scroll-mt-28 bg-[#FDEDE2] rounded-[30px] px-[clamp(22px,2.2vw,30px)] py-7">
                <h2 className="m-hs">{s.title}</h2>
                <div className="mt-3 text-[17px] leading-[1.6] font-medium text-[#240A12] [&_a]:text-[#B5132F] [&_a]:font-semibold">{s.body}</div>
              </section>
            ))}
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
