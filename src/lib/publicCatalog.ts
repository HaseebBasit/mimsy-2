import type {
  PatternCategory,
  PatternItem,
  PatternTier,
} from "@/data/patterns";
import type { PublicPatternRecord } from "@/lib/api";
import { resolvePatternCoverUrl } from "@/lib/patternMedia";

const ALLOWED_CATEGORIES: PatternCategory[] = [
  "Amigurumi & Toys",
  "Wearables & Garments",
  "Wallets & Bags",
  "Home Decor & Blankets",
  "Seasonal & Accessories",
];

function normalizePatternCategory(raw: string): PatternCategory {
  if (ALLOWED_CATEGORIES.includes(raw as PatternCategory)) {
    return raw as PatternCategory;
  }
  const lower = String(raw || "").toLowerCase();
  if (lower.includes("amigurumi") || lower.includes("toy")) {
    return "Amigurumi & Toys";
  }
  if (lower.includes("garment") || lower.includes("sweater")) {
    return "Wearables & Garments";
  }
  if (lower.includes("wallet") || lower.includes("bag")) {
    return "Wallets & Bags";
  }
  if (lower.includes("decor") || lower.includes("blanket")) {
    return "Home Decor & Blankets";
  }
  return "Seasonal & Accessories";
}

export function mapPublicPatternToPatternItem(
  p: PublicPatternRecord,
  index = 0
): PatternItem {
  const bTier = p.beginnerTier;
  const aTier = p.advancedTier;
  const bPriceUsd = p.isFree ? 0 : Number(bTier?.priceUSD ?? p.priceUsd ?? 8);
  const bPricePkr = p.isFree
    ? 0
    : Number(bTier?.pricePKR ?? p.pricePkr ?? bPriceUsd * 278);
  const aPriceUsd = p.isFree
    ? 0
    : Number(aTier?.priceUSD ?? Math.max(bPriceUsd, 14));
  const aPricePkr = p.isFree
    ? 0
    : Number(aTier?.pricePKR ?? aPriceUsd * 278);

  const begVideoUrl = String(
    p.beginnerVideoUrl ||
      p.videoUrl ||
      bTier?.youtubeUrl ||
      (bTier?.youtubeId ? `https://www.youtube.com/watch?v=${bTier.youtubeId}` : "")
  ).trim();
  const advVideoUrl = String(
    p.advancedVideoUrl ||
      aTier?.youtubeUrl ||
      (aTier?.youtubeId ? `https://www.youtube.com/watch?v=${aTier.youtubeId}` : "")
  ).trim();

  const isEffectivelyFree = Boolean(
    p.isFree || (bPriceUsd === 0 && (!aTier || aPriceUsd === 0))
  );

  const begPdf = String(p.beginnerPdfUrl || bTier?.pdfUrl || "").trim();
  const advPdf = String(p.advancedPdfUrl || aTier?.pdfUrl || "").trim();

  const tiers: PatternTier[] = [];
  if (isEffectivelyFree) {
    tiers.push({
      id: "beginner",
      name: "Free Starter PDF",
      shortLabel: "Free Starter",
      priceUsd: 0,
      pricePkr: 0,
      pdfUrl: begPdf || advPdf,
      summary: `${p.beginnerRows?.length || bTier?.totalRows || 8} rows • Printable PDF`,
      features: [
        "Instant free PDF pattern download",
        "Plain-English stitch instructions",
        `${p.hookSize} & yarn weight guide`,
      ],
    });
  } else {
    const begRowCount = p.beginnerRows?.length || bTier?.totalRows || 16;
    const begHasVideo = Boolean(begVideoUrl || bTier?.hasVideo || bTier?.youtubeId);
    tiers.push({
      id: "beginner",
      name: "Beginner-Friendly Tier",
      shortLabel: "Beginner",
      priceUsd: bPriceUsd,
      pricePkr: bPricePkr,
      pdfUrl: begPdf,
      summary: begHasVideo
        ? "Printable PDF + Video Walkthrough"
        : "Printable Row-by-Row PDF",
      features: [
        `${begRowCount}-row plain-English PDF guide`,
        begHasVideo
          ? "Companion beginner video walkthrough"
          : "Beginner stitch chart & abbreviations",
        "Interactive student row progress tracker",
      ],
    });
    if (aTier) {
      const advRowCount = p.advancedRows?.length || aTier.totalRows || 22;
      const advHasVideo = Boolean(advVideoUrl || aTier.hasVideo || aTier.youtubeId);
      tiers.push({
        id: "advanced",
        name: "Advanced Tier",
        shortLabel: "Advanced",
        priceUsd: aPriceUsd,
        pricePkr: aPricePkr,
        pdfUrl: advPdf,
        summary: advHasVideo
          ? "Complex Stitch PDF + Full Video"
          : "Full Stitch Chart PDF",
        features: [
          `${advRowCount}-row advanced shaping PDF`,
          advHasVideo
            ? "Complete video technique tutorial"
            : "Detailed shaping & assembly instructions",
          "Interactive student row progress tracker",
        ],
      });
    }
  }

  const hasVideo = Boolean(
    p.hasVideo ||
      begVideoUrl ||
      advVideoUrl ||
      bTier?.hasVideo ||
      aTier?.hasVideo ||
      bTier?.youtubeId ||
      aTier?.youtubeId
  );
  const resolvedCover = resolvePatternCoverUrl(p.coverImage || p.thumbnailUrl);
  const resolvedGallery = (p.galleryImages || [])
    .map((img) => resolvePatternCoverUrl(img, ""))
    .filter(Boolean);
  const galleryImages = Array.from(
    new Set([resolvedCover, ...resolvedGallery].filter(Boolean))
  );

  return {
    slug: p.slug,
    title: p.title,
    category: normalizePatternCategory(p.category),
    skillBadge: isEffectivelyFree
      ? "Free Starter"
      : tiers.some((t) => t.id === "beginner")
        ? "Beginner-Friendly"
        : "Advanced",
    isDualTier: !isEffectivelyFree && tiers.length > 1,
    isFree: isEffectivelyFree,
    priceUsd: bPriceUsd,
    pricePkr: bPricePkr,
    format: hasVideo ? "Video + PDF" : "PDF Pattern Only",
    formatSummary: hasVideo ? "PDF + Video Tutorial" : "Printable PDF Pattern",
    hookSize: p.hookSize || "3.5mm hook",
    yarnInfo: p.yarnWeight || "Cotton DK (Weight 3)",
    rating: 4.9,
    reviewCount: Math.max(0, p.downloadsCount || 0),
    makerCount: Math.max(0, p.downloadsCount || 0),
    shortDescription: `${p.category} crochet pattern crafted for a ${p.hookSize} (${p.yarnWeight}).`,
    fullDescription: `Written clearly by Mimsy for makers using ${p.yarnWeight} and a ${p.hookSize}. Estimated craft time: ${p.estimatedTime}.`,
    dimensions: "Customizable sizing notes included",
    craftTime: p.estimatedTime || "2–3 hours",
    skillRangeLabel: isEffectivelyFree
      ? "Beginner-Friendly Free Resource"
      : "Dual-Tier: Beginner-Friendly & Advanced",
    badgeLabel: isEffectivelyFree ? "Free Pattern" : "Dual-Tier Pattern",
    materials: [
      `${p.yarnWeight}`,
      `${p.hookSize} crochet hook`,
      "Locking stitch markers & tapestry needle",
    ],
    mainImageLabel: p.title,
    galleryLabels: [
      ...galleryImages.map((_, idx) =>
        idx === 0 ? `${p.title} Cover Photo` : `${p.title} Gallery View ${idx}`
      ),
      ...(hasVideo ? [`${p.title} Video Preview`] : []),
    ],
    src: resolvedCover,
    coverImage: resolvedCover,
    galleryImages,
    beginnerVideoUrl: begVideoUrl,
    advancedVideoUrl: advVideoUrl,
    videoUrl: begVideoUrl || advVideoUrl,
    hasVideoWalkthrough: hasVideo,
    freePdfUrl:
      isEffectivelyFree || bPriceUsd === 0 ? begPdf || advPdf : "",
    popularRank: index + 1,
    newestRank: index + 1,
    tiers,
  };
}
