/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { Download, Video } from "lucide-react";
import type { PatternItem } from "@/data/patterns";
import { resolvePatternCoverUrl } from "@/lib/patternMedia";

/** "More to make" row under a pattern, from the PatternDetail design. */
export function MoreToMake({ patterns }: { patterns: PatternItem[] }) {
  if (patterns.length === 0) return null;
  return (
    <section className="bg-white">
      <div className="m-wrap max-w-[1440px] py-[clamp(56px,7vw,96px)] flex flex-col gap-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 className="m-h2">More to make</h2>
          <Link href="/patterns" className="text-[16px] font-semibold">See every pattern</Link>
        </div>
        <div className="grid gap-6 m-car" style={{ gridTemplateColumns: "repeat(auto-fill,minmax(min(100%,260px),1fr))" }}>
          {patterns.map((p) => {
            const free = p.isFree || p.priceUsd <= 0;
            const hasVideo = Boolean(p.hasVideoWalkthrough || p.videoUrl || p.beginnerVideoUrl || p.advancedVideoUrl);
            return (
              <article key={p.slug} className="m-lift flex flex-col bg-white rounded-lg overflow-hidden border border-[#EADCD2]">
                <Link href={`/patterns/${p.slug}`} className="relative block">
                  <img src={resolvePatternCoverUrl(p.coverImage || p.src) || "/design/shell.jpg"} alt={p.title} className="block w-full aspect-[4/5] object-cover" />
                  {hasVideo && <span className="m-tag bg-white absolute left-3 top-3"><Video className="w-4 h-4 text-[#B54E30]" aria-hidden="true" />Companion video</span>}
                </Link>
                <div className="flex flex-col gap-2 p-5 flex-1">
                  <span className="text-[14px] text-[#6E5B53]">{p.category}, {hasVideo ? "PDF and video" : "PDF"}</span>
                  <h3 className="m-serif m-0 text-[24px] leading-[1.25]"><Link href={`/patterns/${p.slug}`} className="text-[#261A17] no-underline hover:text-[#B54E30]">{p.title}</Link></h3>
                  <div className="mt-auto pt-3 flex items-center justify-between gap-3 border-t-2 border-dashed border-[#EADCD2]">
                    <span className={`text-[17px] font-semibold ${free ? "text-[#4E6248]" : ""}`}>{free ? "Free" : `Rs ${p.pricePkr.toLocaleString()}`}</span>
                    <Link href={`/patterns/${p.slug}`} className={`m-btn m-btn-sm ${free ? "m-btn-peach" : "m-btn-clay"}`}>{free ? <><Download className="w-4 h-4" aria-hidden="true" />Download free</> : "Get pattern"}</Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
