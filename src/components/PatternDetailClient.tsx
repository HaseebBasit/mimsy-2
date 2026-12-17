"use client";
/* eslint-disable @next/next/no-img-element */

import { useState } from "react";
import Link from "next/link";
import { Check, ChevronRight, Download, FileText, ListChecks, PlayCircle, ShieldCheck, ShoppingBag, Video } from "lucide-react";
import { PatternItem } from "@/data/patterns";
import { StickerCover } from "@/components/StickerCover";
import { PATTERN_FALLBACK_COVER } from "@/lib/patternMedia";
import { useAuth } from "@/context/AuthContext";
import {
  claimFreeItemApi,
  resolveApiAssetUrl,
  trackPatternDownloadApi,
} from "@/lib/api";
import {
  extractYoutubeIdFromUrl,
  resolvePatternCoverUrl,
} from "@/lib/patternMedia";

interface PatternDetailClientProps {
  pattern: PatternItem;
}

/** The stock placeholder photo counts as "no cover", so the sticker art shows instead. */
const realCover = (src: string) => (src === PATTERN_FALLBACK_COVER ? "" : src);

export function PatternDetailClient({ pattern }: PatternDetailClientProps) {
  const { startPaidAction, user, refreshDashboard } = useAuth();
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [selectedTierId, setSelectedTierId] = useState<"beginner" | "advanced">(
    pattern.tiers[0]?.id ?? "beginner"
  );
  const [freeDownloaded, setFreeDownloaded] = useState(false);

  const selectedTier =
    pattern.tiers.find((tier) => tier.id === selectedTierId) ?? pattern.tiers[0];

  const activePriceUsd = pattern.isFree
    ? 0
    : selectedTier
      ? selectedTier.priceUsd
      : pattern.priceUsd;
  const activePricePkr = pattern.isFree
    ? 0
    : selectedTier
      ? selectedTier.pricePkr
      : pattern.pricePkr;
  const isFreeSelection = Boolean(pattern.isFree || activePriceUsd === 0);
  const rawActivePdfUrl = String(
    selectedTier?.pdfUrl || pattern.freePdfUrl || ""
  ).trim();
  const resolvedActivePdfUrl =
    rawActivePdfUrl &&
    (rawActivePdfUrl.startsWith("https://") ||
      rawActivePdfUrl.startsWith("http://") ||
      rawActivePdfUrl.startsWith("/uploads/") ||
      rawActivePdfUrl.startsWith("/api/uploads/") ||
      rawActivePdfUrl.startsWith("/pdfs/"))
      ? resolveApiAssetUrl(rawActivePdfUrl)
      : "";

  const coverUrl = resolvePatternCoverUrl(pattern.coverImage || pattern.src);
  const galleryPhotos = Array.from(
    new Set(
      [
        coverUrl,
        ...(pattern.galleryImages || []).map((img) =>
          resolvePatternCoverUrl(img, "")
        ),
      ].filter(Boolean)
    )
  );
  const companionVideoUrl = String(
    (selectedTier?.id === "advanced"
      ? pattern.advancedVideoUrl || pattern.beginnerVideoUrl
      : pattern.beginnerVideoUrl || pattern.advancedVideoUrl) ||
      pattern.videoUrl ||
      ""
  ).trim();
  const hasCompanionVideo = Boolean(
    companionVideoUrl ||
      pattern.hasVideoWalkthrough ||
      pattern.format === "Video + PDF"
  );
  const videoYoutubeId = extractYoutubeIdFromUrl(companionVideoUrl);
  const videoThumbSrc = videoYoutubeId
    ? `https://img.youtube.com/vi/${videoYoutubeId}/hqdefault.jpg`
    : coverUrl;

  const mediaSlides = [
    ...galleryPhotos.map((photoSrc, idx) => ({
      kind: "image" as const,
      src: photoSrc,
      label:
        pattern.galleryLabels[idx] ||
        (idx === 0 ? `${pattern.title} Cover Photo` : `${pattern.title} Photo ${idx + 1}`),
    })),
    ...(hasCompanionVideo
      ? [
          {
            kind: "video" as const,
            src: videoThumbSrc,
            label: `${pattern.title} — Companion Video Walkthrough Preview`,
          },
        ]
      : []),
  ];

  const activeSlide =
    mediaSlides[selectedImageIndex] ?? mediaSlides[0] ?? {
      kind: "image" as const,
      src: coverUrl,
      label: pattern.mainImageLabel,
    };
  const activeLabel = activeSlide.label;
  const isVideoPreview = activeSlide.kind === "video";

  const handleFreeClaimSync = () => {
    trackPatternDownloadApi(pattern.slug);
    setFreeDownloaded(true);
    if (user) {
      void claimFreeItemApi({
        type: "pattern",
        slug: pattern.slug,
        tier: selectedTier?.id || "beginner",
      }).then((res) => {
        if (res.ok) {
          void refreshDashboard();
        }
      });
    }
  };

  const handlePrimaryAction = () => {
    if (isFreeSelection) {
      if (resolvedActivePdfUrl) {
        window.open(resolvedActivePdfUrl, "_blank", "noopener,noreferrer");
      }
      handleFreeClaimSync();
      return;
    }

    startPaidAction({
      type: "pattern",
      slug: pattern.slug,
      title: pattern.title,
      priceUsd: activePriceUsd,
      pricePkr: activePricePkr,
      tier: selectedTier?.id,
      tierLabel: selectedTier?.name,
    });
  };

  const rs = (usd: number, pkr: number) => (usd === 0 ? "Free" : pkr > 0 ? `Rs ${pkr.toLocaleString()} / $${usd}` : `$${usd}`);
  const specs = [
    ["Finished size", pattern.dimensions],
    ["Hook", pattern.hookSize],
    ["Yarn", pattern.yarnInfo],
    ["Skill level", pattern.skillRangeLabel],
    ["Time to make", pattern.craftTime],
  ].filter(([, v]) => v);

  return (
    <main id="main-content" tabIndex={-1} className="flex-1 focus:outline-none">
      <div className="m-wrap pt-7 pb-[clamp(60px,6.6vw,96px)]">
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-[15px] mb-8">
          <Link href="/patterns" className="m-link">Patterns</Link>
          <ChevronRight className="w-4 h-4 text-[#6B474F]" aria-hidden="true" />
          <span className="text-[#6B474F]">{pattern.category}</span>
          <ChevronRight className="w-4 h-4 text-[#6B474F]" aria-hidden="true" />
          <span aria-current="page">{pattern.title}</span>
        </nav>

        <div className="flex flex-wrap gap-x-14 gap-y-10 items-start">
          <div className="flex-[1.1_1_460px] min-w-0 flex flex-col gap-4 lg:sticky lg:top-6">
            <div className="relative rounded-[30px] overflow-hidden bg-[#FDEDE2]">
              <StickerCover src={realCover(activeSlide.src)} alt={activeLabel} hint={`${pattern.title} ${pattern.category}`} className="w-full aspect-square !rounded-none" />
              {isVideoPreview && (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-[#240A12]/55 text-white">
                  <span className="w-20 h-20 rounded-full bg-[#B5132F] flex items-center justify-center"><PlayCircle className="w-9 h-9" aria-hidden="true" /></span>
                  <span className="text-[15px] font-semibold">Companion video unlocks with the pattern</span>
                </div>
              )}
            </div>
            {mediaSlides.length > 1 && (
              <div className="grid grid-cols-4 gap-3" role="group" aria-label="Pattern photos">
                {mediaSlides.slice(0, 4).map((slide, index) => (
                  <button key={`${slide.label}-${index}`} type="button" onClick={() => setSelectedImageIndex(index)} aria-label={`View ${slide.label}`} aria-pressed={index === selectedImageIndex}
                    className={`relative rounded-[20px] overflow-hidden border-2 ${index === selectedImageIndex ? "border-[#B5132F]" : "border-transparent opacity-80 hover:opacity-100"}`}>
                    <StickerCover src={realCover(slide.src)} alt="" hint={`${pattern.title} ${pattern.category}`} className="w-full aspect-square !rounded-none" />
                    {slide.kind === "video" && <PlayCircle className="absolute inset-0 m-auto w-8 h-8 text-white" aria-hidden="true" />}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="flex-[1_1_400px] min-w-0 flex flex-col gap-6">
            <div className="flex flex-wrap gap-2">
              {hasCompanionVideo && <span className="m-tag bg-[#F8CDB5]"><Video className="w-4 h-4" aria-hidden="true" />Companion video</span>}
              <span className="m-tag bg-[#FDEDE2]">PDF</span>
            </div>
            <h1 className="m-h2">{pattern.title}</h1>
            <p className="m-lead text-[#6B474F]">{pattern.fullDescription}</p>

            <fieldset className="border-0 p-0 m-0 ">
              <legend className="m-0 mb-3 text-[16px] font-bold">Choose your tier</legend>
              <div className="grid gap-3" style={{ gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,220px),1fr))" }}>
              {pattern.tiers.map((tier) => {
                const on = selectedTier?.id === tier.id;
                return (
                  <label key={tier.id} className={`relative flex flex-col gap-1.5 cursor-pointer rounded-[20px] border-2 px-5 py-[18px] transition-colors has-[:focus-visible]:outline has-[:focus-visible]:outline-[3px] has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-[#B5132F] ${on ? "border-[#B5132F] bg-[#FDEDE2]" : "border-[#F2DACD] bg-white"}`}>
                    <input type="radio" name="pattern-tier" value={tier.id} checked={on} onChange={() => { setSelectedTierId(tier.id); setFreeDownloaded(false); }} className="sr-only" />
                    <span className="text-[18px] font-bold">{tier.name}</span>
                    <span className="text-[15px] font-medium leading-[1.45] text-[#6B474F]">{tier.summary || tier.features.slice(0, 2).join(", ")}</span>
                    <span className="mt-auto pt-1 text-[16px] font-bold">{rs(tier.priceUsd, tier.pricePkr)}</span>
                  </label>
                );
              })}
              </div>
            </fieldset>

            <p className="m-0 m-serif text-[25px]" aria-live="polite">{rs(activePriceUsd, activePricePkr)}</p>

            <div className="flex flex-wrap gap-3">
              {isFreeSelection && resolvedActivePdfUrl ? (
                <a href={resolvedActivePdfUrl} target="_blank" rel="noopener noreferrer" download={`${pattern.slug}.pdf`} onClick={handleFreeClaimSync} className="m-btn m-btn-clay m-btn-lg flex-1">
                  <Download className="w-5 h-5" aria-hidden="true" />{freeDownloaded ? "Downloaded" : "Download free"}
                </a>
              ) : (
                <button type="button" onClick={handlePrimaryAction} className="m-btn m-btn-clay m-btn-lg flex-1">
                  {isFreeSelection ? (<><Download className="w-5 h-5" aria-hidden="true" />{freeDownloaded ? "Saved to your library" : "Download free"}</>) : (<><ShoppingBag className="w-5 h-5" aria-hidden="true" />Get pattern</>)}
                </button>
              )}
            </div>
            <p className="m-0 flex items-center gap-2 text-[15px] text-[#6B474F]">
              <ShieldCheck className="w-5 h-5 text-[#1D5B3F]" aria-hidden="true" />
              {isFreeSelection ? "Free, no receipt needed." : "Pay by bank transfer, JazzCash or EasyPaisa. Unlocks once the receipt is approved."}
            </p>

            {specs.length > 0 && (
              <dl className="m-0 border-t border-[#F2DACD]">
                {specs.map(([k, v]) => (
                  <div key={k} className="flex justify-between gap-6 py-3 border-b border-[#F2DACD] text-base">
                    <dt className="text-[#6B474F]">{k}</dt><dd className="m-0 font-bold text-right">{v}</dd>
                  </div>
                ))}
              </dl>
            )}

            {pattern.materials.length > 0 && (
              <div className="bg-[#FDEDE2] rounded-[30px] p-6">
                <p className="m-0 mb-3 text-[17px] font-semibold">You will need</p>
                <ul className="m-0 p-0 list-none grid gap-2 sm:grid-cols-2">
                  {pattern.materials.map((m) => (<li key={m} className="flex items-start gap-2 text-[15px]"><Check className="w-4 h-4 mt-1 text-[#1D5B3F] shrink-0" aria-hidden="true" />{m}</li>))}
                </ul>
              </div>
            )}
          </div>
        </div>
      </div>

      <section className="bg-[#FDEDE2]">
        <div className="m-wrap py-[clamp(56px,6.6vw,96px)] flex flex-wrap items-center gap-x-16 gap-y-10">
          <div className="flex-[1.4_1_420px] max-sm:basis-full min-w-0 flex flex-col gap-5">
            <h2 className="m-h2">Follow it row by row</h2>
            <p className="m-lead max-w-[560px] text-[#6B474F]">Once it is in your library, the stitch tracker highlights the row you are on and remembers it for next time.</p>
            <ul className="m-0 p-0 list-none flex flex-col gap-3 text-[17px] font-bold">
              <li className="flex items-center gap-3"><FileText className="w-5 h-5 text-[#B5132F]" aria-hidden="true" />Printable PDF for each tier</li>
              <li className="flex items-center gap-3"><Video className="w-5 h-5 text-[#B5132F]" aria-hidden="true" />{hasCompanionVideo ? "Companion video" : "Clear photos for new stitches"}</li>
              <li className="flex items-center gap-3"><ListChecks className="w-5 h-5 text-[#B5132F]" aria-hidden="true" />Every row in the tracker</li>
            </ul>
          </div>
          <img src="/design/doily-round.svg" alt="" className="flex-[1_1_300px] min-w-0 w-full max-w-[460px] mx-auto" />
        </div>
      </section>
    </main>
  );
}
