/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

export default function PatternNotFound() {
  return (
    <div className="min-h-screen flex flex-col bg-white text-[#261A17]">
      <Navbar />
      <main id="main-content" tabIndex={-1} className="flex-1 focus:outline-none">
        <section className="relative overflow-hidden bg-[#FBF4EE]">
          <img src="/design/doily-clay.svg" alt="" aria-hidden="true" className="m-spin absolute max-w-none pointer-events-none w-[760px] right-[-220px] top-1/2 -translate-y-1/2 opacity-25" />
          <div className="m-wrap relative py-28 flex flex-col gap-6 max-w-[1440px]">
            <h1 className="m-h1 max-w-[640px]">Pattern not found</h1>
            <p className="m-lead text-[#6E5B53] max-w-[600px]">This link may be old, or the pattern may have been unpublished. If you already bought it, it is still in your library.</p>
            <div className="flex flex-wrap gap-3">
              <Link href="/patterns" className="m-btn m-btn-clay m-btn-lg">Browse all patterns</Link>
              <Link href="/dashboard/patterns" className="m-btn m-btn-outline m-btn-lg bg-white">Open my library</Link>
            </div>
          </div>
        </section>
      </main>
      <Footer above="#FBF4EE" />
    </div>
  );
}
