/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import type { Metadata } from "next";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

export const metadata: Metadata = {
  title: "Page Not Found",
  robots: { index: false, follow: true },
};

export default function NotFoundPage() {
  return (
    <div className="min-h-screen flex flex-col bg-white text-[#261A17]">
      <Navbar />
      <main id="main-content" tabIndex={-1} className="flex-1 focus:outline-none">
        <section className="relative overflow-hidden">
          <img src="/design/doily-clay.svg" alt="" aria-hidden="true" className="m-spin absolute max-w-none pointer-events-none w-[760px] right-[-200px] top-1/2 -translate-y-1/2 opacity-25" />
          <div className="m-wrap relative py-28 flex flex-col gap-6 max-w-[1440px]">
            <span className="m-serif text-[#B54E30] text-[clamp(80px,12vw,160px)] leading-none">404</span>
            <h1 className="m-h1 max-w-[640px]">This row has gone missing</h1>
            <p className="m-lead text-[#6E5B53] max-w-[560px]">The link may be old, or the page may have moved. Anything you bought is still in your library.</p>
            <div className="flex flex-wrap gap-3">
              <Link href="/" className="m-btn m-btn-clay m-btn-lg">Back to home</Link>
              <Link href="/dashboard" className="m-btn m-btn-outline m-btn-lg">Open my library</Link>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
