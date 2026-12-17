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
    <div className="min-h-screen flex flex-col bg-white text-[#240A12]">
      <Navbar bg="#FFFFFF" />
      <main id="main-content" tabIndex={-1} className="flex-1 focus:outline-none">
        <section className="m-wrap py-[clamp(48px,7vw,100px)] flex flex-wrap items-center gap-x-16 gap-y-10">
          <div className="flex-[1.5_1_440px] max-sm:basis-full min-w-0 flex flex-col gap-6">
            <span className="m-serif text-[#B5132F] text-[clamp(72px,9vw,130px)] leading-none">404</span>
            <h1 className="m-h1">This row has gone missing</h1>
            <p className="m-lead text-[#6B474F] max-w-[560px]">The link may be old, or the page may have moved. Anything you bought is still in your library.</p>
            <div className="flex flex-wrap gap-3">
                <Link href="/" className="m-btn m-btn-clay m-btn-lg">Back to home</Link>
                <Link href="/dashboard" className="m-btn m-btn-outline m-btn-lg">Open my library</Link>
            </div>
          </div>
          <div className="flex-[1_1_280px] flex justify-center"><img src="/design/st-rabbit.webp" alt="" className="m-sticker h-[clamp(260px,32vw,460px)] rotate-[6deg]" /></div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
