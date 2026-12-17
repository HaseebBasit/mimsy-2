import Link from "next/link";
import { Download, Video } from "lucide-react";
import type { PatternItem } from "@/data/patterns";
import { PATTERN_FALLBACK_COVER, resolvePatternCoverUrl } from "@/lib/patternMedia";
import { StickerCover } from "./StickerCover";

interface PatternCardProps {
  pattern: PatternItem;
  index: number;
  /** When given, paid patterns show a "Get pattern" button that calls this; otherwise it links to the pattern. */
  onGet?: (pattern: PatternItem) => void;
}

/** Catalog card: tall coloured cover, title, price and one action. */
export function PatternCard({ pattern, index, onGet }: PatternCardProps) {
  const href = `/patterns/${pattern.slug}`;
  const first = pattern.tiers[0];
  const usd = first?.priceUsd ?? pattern.priceUsd;
  const pkr = first?.pricePkr ?? pattern.pricePkr;
  const free = pattern.isFree || usd === 0;
  const hasVideo = Boolean(pattern.hasVideoWalkthrough || pattern.videoUrl || pattern.beginnerVideoUrl || pattern.advancedVideoUrl || pattern.format === "Video + PDF");
  // The stock fallback photo is the same for every pattern; a matching sticker says more.
  const rawCover = resolvePatternCoverUrl(pattern.coverImage || pattern.src, "");
  const cover = rawCover === PATTERN_FALLBACK_COVER ? "" : rawCover;
  const level = pattern.isDualTier ? "Two tiers" : first?.id === "advanced" ? "Advanced" : first ? "Beginner" : "";

  return (
    <article className="m-lift flex flex-col min-w-0">
      <Link href={href} className="block no-underline text-[#240A12]">
        <StickerCover src={cover} alt={pattern.title} hint={pattern.category} index={index}>
          <span className="absolute left-3 top-3 right-3 flex flex-wrap gap-1.5">
            {level && <span className="m-tag bg-white">{level}</span>}
            {hasVideo && <span className="m-tag bg-[#240A12] text-white"><Video className="w-3.5 h-3.5" aria-hidden="true" />Companion video</span>}
          </span>
        </StickerCover>
      </Link>
      <div className="flex flex-col gap-1.5 px-1.5 pt-4 flex-1">
        <h3 className="m-hs"><Link href={href} className="text-[#240A12] no-underline hover:text-[#B5132F]">{pattern.title}</Link></h3>
        <span className="text-[15px] font-medium text-[#6B474F]">{pattern.category}</span>
        <div className="mt-auto pt-2 flex flex-wrap items-center justify-between gap-2.5">
          <span className="text-[18px] font-bold text-[#B5132F]">{free ? "Free" : pkr > 0 ? `Rs ${pkr.toLocaleString()}` : `$${usd}`}</span>
          {free ? (
            <Link href={href} className="m-btn m-btn-butter m-btn-sm"><Download className="w-4 h-4" aria-hidden="true" />Download free</Link>
          ) : onGet ? (
            <button type="button" className="m-btn m-btn-clay m-btn-sm" onClick={() => onGet(pattern)}>Get pattern</button>
          ) : (
            <Link href={href} className="m-btn m-btn-clay m-btn-sm">Get pattern</Link>
          )}
        </div>
      </div>
    </article>
  );
}
