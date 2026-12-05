"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Check,
  ChevronRight,
  Download,
  Heart,
  ShieldCheck,
  ShoppingBag,
  Video,
} from "lucide-react";
import { MediaPlaceholder } from "@/components/MediaPlaceholder";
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
  const [wishlisted, setWishlisted] = useState(false);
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

  return (
    <main id="main-content" tabIndex={-1} className="flex-1">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
        {/* Top Back Link & Breadcrumbs */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-6 border-b border-[#EFE4DD]">
          <Link
            href="/patterns"
            className="inline-flex items-center gap-2 min-h-[44px] text-sm font-bold text-[#9E4427] hover:text-[#85381F] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            Back to Patterns Catalog
          </Link>

          <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-sm">
            <Link
              href="/"
              className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] px-1 font-medium text-[#9E4427] hover:text-[#85381F] transition-colors"
            >
              Home
            </Link>
            <ChevronRight className="w-4 h-4 text-[#8A7B74]" aria-hidden="true" />
            <Link
              href="/patterns"
              className="inline-flex items-center min-h-[44px] px-1 font-medium text-[#9E4427] hover:text-[#85381F] transition-colors"
            >
              Patterns
            </Link>
            <ChevronRight className="w-4 h-4 text-[#8A7B74]" aria-hidden="true" />
            <span className="text-[#231915] font-medium">{pattern.title}</span>
          </nav>
        </div>

        {/* 2-Column Split Layout */}
        <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left Column: Media Gallery & Quick Specs */}
          <div className="lg:col-span-6 space-y-4">
            <MediaPlaceholder
              type={isVideoPreview ? "video" : "image"}
              src={activeSlide.src}
              priority
              sizes="(max-width: 1024px) 100vw, 50vw"
              showPlayButton={isVideoPreview}
              playButtonVariant="terracotta"
              topOverlayTitle={
                isVideoPreview
                  ? "Companion Video Walkthrough (Unlocks on Purchase)"
                  : undefined
              }
              aspectClassName="aspect-[4/4.2]"
              label={activeLabel}
              className="rounded-2xl shadow-card"
            />

            {/* 4-Column Interactive Thumbnail Selector */}
            <div className="grid grid-cols-4 gap-3" role="group" aria-label="Pattern media gallery">
              {mediaSlides.slice(0, 4).map((slide, index) => {
                const isSelected = index === selectedImageIndex;
                const isThumbVideo = slide.kind === "video";
                return (
                  <button
                    key={`${slide.label}-${index}`}
                    type="button"
                    onClick={() => setSelectedImageIndex(index)}
                    aria-label={`View ${slide.label}`}
                    aria-pressed={isSelected}
                    className={`rounded-xl overflow-hidden text-left transition-all ${
                      isSelected
                        ? "ring-2 ring-[#9E4427] ring-offset-2 ring-offset-[#FAF6F2]"
                        : "opacity-80 hover:opacity-100"
                    }`}
                  >
                    <MediaPlaceholder
                      type={isThumbVideo ? "video" : "image"}
                      src={slide.src}
                      showPlayButton={isThumbVideo}
                      playButtonVariant="dark"
                      aspectClassName="aspect-square"
                      sizes="96px"
                      compact
                      label={slide.label}
                      className="rounded-xl"
                    />
                  </button>
                );
              })}
            </div>

            {/* Summary Spec Box */}
            <div className="bg-[#F9EFEA] border border-[#EBD7CC] rounded-xl p-4 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs sm:text-sm text-[#231915]">
              <div className="font-medium">
                <span className="text-[#5E504A] block text-xs">Format</span>
                PDF Format • Immediate Download
              </div>
              <div className="font-medium">
                <span className="text-[#5E504A] block text-xs">Skill Level</span>
                {pattern.skillRangeLabel}
              </div>
              <div className="font-medium">
                <span className="text-[#5E504A] block text-xs">Finished Size</span>
                {pattern.dimensions}
              </div>
              <div className="font-medium">
                <span className="text-[#5E504A] block text-xs">Estimated Craft Time</span>
                {pattern.craftTime}
              </div>
            </div>
          </div>

          {/* Right Column: Interactive Dual-Tier Selector & Checkout */}
          <div className="lg:col-span-6">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-block px-3 py-1 rounded-full text-xs font-bold bg-[#DCE3D6] text-[#4D5E46]">
                {pattern.badgeLabel}
              </span>
              {hasCompanionVideo && (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-[#F7E3DC] text-[#9E4427]">
                  <Video className="w-3.5 h-3.5" aria-hidden="true" />
                  Includes Companion Video Walkthrough
                </span>
              )}
            </div>

            <h1 className="mt-3 font-serif font-bold text-3xl sm:text-4xl text-[#231915] leading-tight">
              {pattern.title}
            </h1>

            {pattern.makerCount > 0 && (
              <p className="mt-2.5 text-sm text-[#5E504A]">
                <span className="font-bold text-[#231915]">
                  {pattern.makerCount.toLocaleString()}
                </span>{" "}
                {pattern.makerCount === 1 ? "maker has" : "makers have"} downloaded this
                pattern
              </p>
            )}

            <p className="mt-4 text-sm sm:text-base text-[#5E504A] leading-relaxed">
              {pattern.fullDescription}
            </p>

            {/* Interactive "Choose Your Skill Tier" Radio Cards */}
            <div className="mt-6">
              <p className="text-xs font-bold uppercase tracking-wider text-[#5E504A] mb-3">
                Choose Your Skill Tier
              </p>

              <div className="space-y-3" role="radiogroup" aria-label="Choose Your Skill Tier">
                {pattern.tiers.map((tier) => {
                  const isSelected = selectedTier?.id === tier.id;
                  const formattedPrice =
                    tier.priceUsd === 0
                      ? "Free ($0.00)"
                      : `$${tier.priceUsd.toFixed(2)} / PKR ${tier.pricePkr.toLocaleString()}`;

                  return (
                    <label
                      key={tier.id}
                      onClick={() => {
                        setSelectedTierId(tier.id);
                        setFreeDownloaded(false);
                      }}
                      className={`block cursor-pointer rounded-2xl p-4 sm:p-5 transition-all ${
                        isSelected
                          ? "border-2 border-[#9E4427] bg-[#FDF7F4] shadow-sm"
                          : "border border-[#EFE4DD] bg-white hover:border-[#D9C5B9]"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <input
                            type="radio"
                            name="pattern-tier"
                            value={tier.id}
                            checked={isSelected}
                            onChange={() => {
                              setSelectedTierId(tier.id);
                              setFreeDownloaded(false);
                            }}
                            className="w-4 h-4 text-[#9E4427] border-[#D5C2B7] focus:ring-[#9E4427]"
                          />
                          <div>
                            <span className="font-serif font-bold text-lg text-[#231915]">
                              {tier.name}
                            </span>
                            <span
                              className={`ml-2 inline-block px-2 py-0.5 rounded-full text-xs font-bold ${
                                tier.id === "advanced"
                                  ? "bg-[#F7E3DC] text-[#9E4427]"
                                  : "bg-[#DCE3D6] text-[#4D5E46]"
                              }`}
                            >
                              {tier.shortLabel}
                            </span>
                          </div>
                        </div>
                        <span className="font-bold text-sm sm:text-base text-[#9E4427]">
                          {formattedPrice}
                        </span>
                      </div>

                      <ul className="mt-3.5 pl-7 space-y-2 text-xs sm:text-sm text-[#5E504A]">
                        {tier.features.map((feature) => (
                          <li key={feature} className="flex items-start gap-2">
                            <Check
                              className="w-4 h-4 text-[#4D5E46] shrink-0 mt-0.5"
                              aria-hidden="true"
                            />
                            <span>{feature}</span>
                          </li>
                        ))}
                      </ul>
                    </label>
                  );
                })}
              </div>
            </div>

            {/* Materials Required Box */}
            <div className="mt-6 bg-[#F4E7E0]/60 border border-[#EBD7CC] rounded-xl p-4">
              <p className="text-xs font-bold uppercase tracking-wider text-[#231915] mb-2.5">
                Materials Required
              </p>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2 text-xs sm:text-sm text-[#5E504A]">
                {pattern.materials.map((item) => (
                  <li key={item} className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#C86442] shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Action Buttons Row */}
            <div className="mt-6 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              {isFreeSelection && resolvedActivePdfUrl ? (
                <a
                  href={resolvedActivePdfUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  download={`${pattern.slug}.pdf`}
                  onClick={handleFreeClaimSync}
                  className="flex-1 min-h-[48px] inline-flex items-center justify-center gap-2 rounded-lg bg-[#4D5E46] hover:bg-[#3E4C38] text-white font-bold text-sm sm:text-base px-6 py-3.5 shadow-sm transition-colors"
                >
                  <Download className="w-4 h-4" aria-hidden="true" />
                  {freeDownloaded
                    ? "PDF Ready — Free Guide Downloaded!"
                    : "Download Free Guide"}
                </a>
              ) : (
                <button
                  type="button"
                  onClick={handlePrimaryAction}
                  className="flex-1 min-h-[48px] inline-flex items-center justify-center gap-2 rounded-lg bg-[#9E4427] hover:bg-[#85381F] text-white font-bold text-sm sm:text-base px-6 py-3.5 shadow-sm transition-colors"
                >
                  {isFreeSelection ? (
                    <>
                      <Download className="w-4 h-4" aria-hidden="true" />
                      {freeDownloaded
                        ? "Unlocked Free Guide in Library!"
                        : "Download Free Guide"}
                    </>
                  ) : (
                    <>
                      <ShoppingBag className="w-4 h-4" aria-hidden="true" />
                      {`Add to Cart / Buy Now — $${activePriceUsd.toFixed(2)} (PKR ${activePricePkr.toLocaleString()})`}
                    </>
                  )}
                </button>
              )}

              <button
                type="button"
                onClick={() => setWishlisted((prev) => !prev)}
                aria-pressed={wishlisted}
                className={`min-h-[48px] inline-flex items-center justify-center gap-2 rounded-lg border px-5 py-3.5 text-sm font-bold transition-colors ${
                  wishlisted
                    ? "border-[#9E4427] bg-[#FDF7F4] text-[#9E4427]"
                    : "border-[#D9C5B9] bg-[#FAF6F2] text-[#231915] hover:border-[#9E4427] hover:text-[#9E4427]"
                }`}
              >
                <Heart
                  className={`w-4 h-4 ${wishlisted ? "fill-[#9E4427]" : ""}`}
                  aria-hidden="true"
                />
                {wishlisted ? "Saved to Wishlist" : "Save to Wishlist"}
              </button>
            </div>

            {/* Secure Payment / Free Delivery Strip */}
            <div className="mt-5 pt-4 border-t border-[#EFE4DD]">
              {isFreeSelection ? (
                <div className="flex items-center gap-1.5 text-xs font-medium text-[#4D5E46]">
                  <ShieldCheck className="w-4 h-4 text-[#4D5E46]" aria-hidden="true" />
                  <span>
                    Free digital access • Instant download with no checkout or payment required
                  </span>
                </div>
              ) : (
                <>
                  <div className="flex items-center gap-1.5 text-xs font-medium text-[#5E504A] mb-2.5">
                    <ShieldCheck className="w-4 h-4 text-[#4D5E46]" aria-hidden="true" />
                    <span>Instant digital delivery • Secure checkout</span>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    {[
                      "Local Bank Transfer",
                      "JazzCash",
                      "EasyPaisa",
                    ].map((badge) => (
                      <span
                        key={badge}
                        className="px-2.5 py-1 rounded-md bg-white border border-[#E5D8D0] text-xs font-bold text-[#5E504A]"
                      >
                        {badge}
                      </span>
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
