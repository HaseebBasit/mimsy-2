/* eslint-disable @next/next/no-img-element */
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false, follow: false },
};

export default function SiteDownPage() {
  return (
    <main id="main-content" className="relative min-h-screen overflow-hidden bg-[#F8CDB5] text-[#240A12] flex items-center justify-center px-5 py-16">
      <div className="m-reveal relative w-full max-w-[520px] bg-white rounded-[40px] px-8 py-10 flex flex-col items-center gap-5 text-center ">
        <img src="/design/logo.png" alt="Mimsy" className="w-[150px] h-auto" />
        <span className="m-serif text-[#B5132F] text-[clamp(72px,14vw,120px)] leading-none">404</span>
        <h1 className="m-h2 m-0">This page is off the hook</h1>
        <p className="m-0 text-base leading-[1.55] text-[#6B474F]">We could not find what you were looking for. Please check back a little later.</p>
      </div>
    </main>
  );
}
