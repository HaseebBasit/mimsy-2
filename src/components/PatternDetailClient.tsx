"use client";
/* eslint-disable @next/next/no-img-element */

import { useState } from "react";
import Link from "next/link";
import { Check, ChevronRight, Download, FileText, ListChecks, PlayCircle, ShieldCheck, ShoppingBag, Video } from "lucide-react";
import { Scallop } from "@/components/Scallop";
import { PatternItem } from "@/data/patterns";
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
      <div className="m-wrap pt-8 pb-20">
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-[15px] mb-8">
          <Link href="/patterns" className="text-[#B54E30] font-semibold">Patterns</Link>
          <ChevronRight className="w-4 h-4 text-[#6E5B53]" aria-hidden="true" />
          <span className="text-[#6E5B53]">{pattern.category}</span>
          <ChevronRight className="w-4 h-4 text-[#6E5B53]" aria-hidden="true" />
          <span aria-current="page">{pattern.title}</span>
        </nav>

        <div className="flex flex-wrap gap-x-14 gap-y-10 items-start">
          <div className="flex-[1.1_1_460px] min-w-0 flex flex-col gap-4 lg:sticky lg:top-28">
            <div className="relative rounded-[10px] overflow-hidden bg-[#FBF4EE]">
              <img src={activeSlide.src || "/design/shell.jpg"} alt={activeLabel} className="block w-full aspect-square object-cover" />
              {isVideoPreview && (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-[#261A17]/35 text-white">
                  <span className="w-20 h-20 rounded-full bg-[#B54E30] flex items-center justify-center"><PlayCircle className="w-9 h-9" aria-hidden="true" /></span>
                  <span className="text-[15px] font-semibold">Companion video unlocks with the pattern</span>
                </div>
              )}
            </div>
            {mediaSlides.length > 1 && (
              <div className="grid grid-cols-4 gap-3" role="group" aria-label="Pattern photos">
                {mediaSlides.slice(0, 4).map((slide, index) => (
                  <button key={`${slide.label}-${index}`} type="button" onClick={() => setSelectedImageIndex(index)} aria-label={`View ${slide.label}`} aria-pressed={index === selectedImageIndex}
                    className={`relative rounded-md overflow-hidden border-2 ${index === selectedImageIndex ? "border-[#B54E30]" : "border-transparent opacity-80 hover:opacity-100"}`}>
                    <img src={slide.src || "/design/shell.jpg"} alt="" className="block w-full aspect-square object-cover" />
                    {slide.kind === "video" && <PlayCircle className="absolute inset-0 m-auto w-8 h-8 text-white" aria-hidden="true" />}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="flex-[1_1_400px] min-w-0 flex flex-col gap-6">
            <div className="flex flex-wrap gap-2">
              {hasCompanionVideo && <span className="m-tag bg-[#F8CDB5]"><Video className="w-4 h-4" aria-hidden="true" />Companion video</span>}
              <span className="m-tag bg-[#FBF4EE]">PDF</span>
            </div>
            <h1 className="m-h1">{pattern.title}</h1>
            <p className="m-lead text-[#6E5B53]">{pattern.fullDescription}</p>

            <fieldset className="border-0 p-0 m-0 flex flex-col gap-3">
              <legend className="m-0 mb-3 text-[17px] font-semibold">Choose your tier</legend>
              {pattern.tiers.map((tier) => {
                const on = selectedTier?.id === tier.id;
                return (
                  <label key={tier.id} className={`flex items-start gap-4 cursor-pointer rounded-lg border-2 p-5 transition-colors ${on ? "border-[#B54E30] bg-[#FBF4EE]" : "border-[#EADCD2] bg-white"}`}>
                    <input type="radio" name="pattern-tier" value={tier.id} checked={on} onChange={() => { setSelectedTierId(tier.id); setFreeDownloaded(false); }} className="mt-1 w-5 h-5 accent-[#B54E30]" />
                    <span className="flex-1 flex flex-col gap-1">
                      <span className="flex flex-wrap items-baseline justify-between gap-2">
                        <span className="m-serif text-[22px]">{tier.name}</span>
                        <span className="text-[17px] font-semibold">{rs(tier.priceUsd, tier.pricePkr)}</span>
                      </span>
                      <span className="text-[15px] leading-[1.5] text-[#6E5B53]">{tier.summary || tier.features.slice(0, 2).join(", ")}</span>
                    </span>
                  </label>
                );
              })}
            </fieldset>

            <p className="m-0 m-serif text-[32px]" aria-live="polite">{rs(activePriceUsd, activePricePkr)}</p>

            <div className="flex flex-wrap gap-3">
              {isFreeSelection && resolvedActivePdfUrl ? (
                <a href={resolvedActivePdfUrl} target="_blank" rel="noopener noreferrer" download={`${pattern.slug}.pdf`} onClick={handleFreeClaimSync} className="m-btn m-btn-clay m-btn-lg">
                  <Download className="w-5 h-5" aria-hidden="true" />{freeDownloaded ? "Downloaded" : "Download free"}
                </a>
              ) : (
                <button type="button" onClick={handlePrimaryAction} className="m-btn m-btn-clay m-btn-lg">
                  {isFreeSelection ? (<><Download className="w-5 h-5" aria-hidden="true" />{freeDownloaded ? "Saved to your library" : "Download free"}</>) : (<><ShoppingBag className="w-5 h-5" aria-hidden="true" />Get pattern</>)}
                </button>
              )}
            </div>
            <p className="m-0 flex items-center gap-2 text-[15px] text-[#6E5B53]">
              <ShieldCheck className="w-5 h-5 text-[#4E6248]" aria-hidden="true" />
              {isFreeSelection ? "Free, no receipt needed." : "Pay by bank transfer, JazzCash or EasyPaisa. Unlocks once the receipt is approved."}
            </p>

            {specs.length > 0 && (
              <dl className="m-0 border-t-2 border-dashed border-[#EADCD2]">
                {specs.map(([k, v]) => (
                  <div key={k} className="flex justify-between gap-6 py-3 border-b-2 border-dashed border-[#EADCD2] text-base">
                    <dt className="text-[#6E5B53]">{k}</dt><dd className="m-0 font-semibold text-right">{v}</dd>
                  </div>
                ))}
              </dl>
            )}

            {pattern.materials.length > 0 && (
              <div className="bg-[#FBF4EE] rounded-lg p-5">
                <p className="m-0 mb-3 text-[17px] font-semibold">You will need</p>
                <ul className="m-0 p-0 list-none grid gap-2 sm:grid-cols-2">
                  {pattern.materials.map((m) => (<li key={m} className="flex items-start gap-2 text-[15px]"><Check className="w-4 h-4 mt-1 text-[#4E6248] shrink-0" aria-hidden="true" />{m}</li>))}
                </ul>
              </div>
            )}
          </div>
        </div>
      </div>

      <Scallop top="#FFFFFF" bottom="#3A241D" />
      <section className="relative overflow-hidden bg-[#3A241D]">
        <div className="m-wrap pt-16 pb-20 flex flex-wrap items-center gap-x-16 gap-y-10">
          <div className="flex-[1_1_420px] min-w-0 bg-[#FBF4EE] rounded-[10px] p-6">
            <img src="/design/chart-dark.svg" alt="Stitch chart, row 6 highlighted" className="block w-full max-w-[420px] mx-auto" />
          </div>
          <div className="flex-[1_1_420px] min-w-0 flex flex-col gap-5">
            <h2 className="m-h2 !text-white">Follow it row by row</h2>
            <p className="m-lead text-[#EADCD2]">Once it is in your library, the stitch tracker highlights the row you are on and remembers it for next time.</p>
            <ul className="m-0 p-0 list-none flex flex-col gap-3 text-white text-[17px]">
              {[[FileText, "Printable PDF for each tier"], [Video, hasCompanionVideo ? "Companion video" : "Clear photos for new stitches"], [ListChecks, "Every row in the tracker"]].map(([Icon, t]) => { const I = Icon as typeof Video; return (<li key={t as string} className="flex items-center gap-3"><I className="w-5 h-5 text-[#F8CDB5]" aria-hidden="true" />{t as string}</li>); })}
            </ul>
          </div>
        </div>
      </section>
    </main>
  );
}
