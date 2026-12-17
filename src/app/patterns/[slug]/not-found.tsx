/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

export default function PatternNotFound() {
  return (
    <div className="min-h-screen flex flex-col bg-white text-[#240A12]">
      <Navbar bg="#FFFFFF" />
      <main id="main-content" tabIndex={-1} className="flex-1 focus:outline-none">
        <section className="m-wrap py-[clamp(48px,7vw,100px)] flex flex-wrap items-center gap-x-16 gap-y-10">
          <div className="flex-[1.5_1_440px] max-sm:basis-full min-w-0 flex flex-col gap-6">
            
            <h1 className="m-h1">Pattern not found</h1>
            <p className="m-lead text-[#6B474F] max-w-[560px]">This link may be old, or the pattern may have been unpublished. If you already bought it, it is still in your library.</p>
            <div className="flex flex-wrap gap-3">
                <Link href="/patterns" className="m-btn m-btn-clay m-btn-lg">Browse all patterns</Link>
                <Link href="/dashboard/patterns" className="m-btn m-btn-outline m-btn-lg">Open my library</Link>
            </div>
          </div>
          <div className="flex-[1_1_280px] flex justify-center"><img src="/design/st-rabbit.webp" alt="" className="m-sticker h-[clamp(260px,32vw,460px)] rotate-[6deg]" /></div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
