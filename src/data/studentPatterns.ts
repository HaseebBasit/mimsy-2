export interface PatternStep {
  rowNumber: number;
  title?: string;
  instruction: string;
  stitchCount?: string;
}

export interface PatternTierInfo {
  priceUSD: number;
  pricePKR: number;
  pdfUrl: string;
  youtubeId: string;
  youtubeUrl?: string;
  totalRows: number;
  steps: PatternStep[];
}

export type PatternAccessStatus = "unlocked" | "free" | "pending" | "locked";
export type PatternTierKey = "free" | "beginner" | "advanced";

export interface PatternProgressInfo {
  currentRow: number;
  totalRows: number;
  completedRows: number[];
  percentComplete: number;
}

export interface PendingPatternOrderInfo {
  orderId: string;
  tier: "beginner" | "advanced";
  paymentMethod: string;
  transactionId: string;
  submittedAt: string;
}

export interface StudentPatternItem {
  id: string;
  title: string;
  slug: string;
  category: string;
  hookSize: string;
  yarnWeight: string;
  estimatedTime: string;
  thumbnailUrl?: string;
  coverImage?: string;
  galleryImages?: string[];
  beginnerVideoUrl?: string;
  advancedVideoUrl?: string;
  videoUrl?: string;
  beginnerPdfUrl?: string;
  advancedPdfUrl?: string;
  beginnerRows?: PatternStep[];
  advancedRows?: PatternStep[];
  isFree: boolean;
  beginnerTier: PatternTierInfo;
  advancedTier: PatternTierInfo;
  accessStatus: PatternAccessStatus;
  unlockedTier: PatternTierKey;
  progress: PatternProgressInfo;
  pendingOrder: PendingPatternOrderInfo | null;
}

const buildPatternSteps = (
  totalRows: number,
  projectLabel: string,
  advancedNotes = false
): PatternStep[] => {
  const stepTemplates = [
    `Create a magic ring and work 6 sc into the ring, pull tail snug (6 sts).`,
    `Work 2 sc into each stitch all the way around to form a flat center (12 sts).`,
    `Work *1 sc, 1 inc* six times evenly around, keeping tension relaxed (18 sts).`,
    `Work *2 sc, 1 inc* around; place a stitch marker in the last stitch (24 sts).`,
    `Switch to back loop only (BLO) and work 1 sc in every stitch around (24 sts).`,
    `Work even sc rounds for height; check that edges sit straight without curling.`,
    `Shape the ${projectLabel} profile with corner increases (*5 sc, 3 sc in corner*).`,
    `Continue repeating side stitches smoothly until the main panel reaches target width.`,
    `Change yarn color cleanly on the last yarn-over of the final stitch.`,
    `Work surface slip stitches along the ridge for crisp structure and neat edges.`,
    `Fold or align side panels and mark seam corners with locking stitch markers.`,
    `Join pieces together using single crochet seam stitches through both layers.`,
    `Reinforce high-stress openings with an extra row of tight slip stitches.`,
    `Add decorative scalloped or crab-stitch trim around the outer border.`,
    `Attach clasps, buttons, or woven handles securely with doubled cotton thread.`,
    `Fasten off, weave in every loose yarn tail on the wrong side, and steam block lightly.`,
  ];

  return Array.from({ length: totalRows }, (_, idx) => {
    const rowNumber = idx + 1;
    const baseText = stepTemplates[idx % stepTemplates.length];
    const suffix =
      advancedNotes && rowNumber > 8
        ? " (Work invisible decreases and tight tension joins for a tailored finish.)"
        : "";
    return {
      rowNumber,
      instruction: `Round ${rowNumber}: ${baseText}${suffix}`,
    };
  });
};

export const FALLBACK_STUDENT_PATTERNS: StudentPatternItem[] = [
  {
    id: "pat-easy-floral-coaster",
    title: "Easy Floral Coaster",
    slug: "easy-floral-coaster",
    category: "Free Starter",
    hookSize: "4.0mm Hook",
    yarnWeight: "DK Cotton Yarn",
    estimatedTime: "35 mins",
    isFree: true,
    beginnerTier: {
      priceUSD: 0,
      pricePKR: 0,
      pdfUrl: "/guides/easy-floral-coaster.pdf",
      youtubeId: "dQw4w9WgXcQ",
      totalRows: 8,
      steps: buildPatternSteps(8, "floral coaster"),
    },
    advancedTier: {
      priceUSD: 0,
      pricePKR: 0,
      pdfUrl: "/guides/easy-floral-coaster.pdf",
      youtubeId: "dQw4w9WgXcQ",
      totalRows: 8,
      steps: buildPatternSteps(8, "floral coaster"),
    },
    accessStatus: "free",
    unlockedTier: "free",
    progress: {
      currentRow: 3,
      totalRows: 8,
      completedRows: [1, 2, 3],
      percentComplete: 38,
    },
    pendingOrder: null,
  },
  {
    id: "pat-classic-slip-knot-coaster-set",
    title: "Classic Slip Knot Coaster Set",
    slug: "classic-slip-knot-coaster-set",
    category: "Free Starter",
    hookSize: "4.5mm Hook",
    yarnWeight: "Worsted Cotton",
    estimatedTime: "25 mins",
    isFree: true,
    beginnerTier: {
      priceUSD: 0,
      pricePKR: 0,
      pdfUrl: "/guides/classic-slip-knot-coaster-set.pdf",
      youtubeId: "dQw4w9WgXcQ",
      totalRows: 6,
      steps: buildPatternSteps(6, "slip knot coaster"),
    },
    advancedTier: {
      priceUSD: 0,
      pricePKR: 0,
      pdfUrl: "/guides/classic-slip-knot-coaster-set.pdf",
      youtubeId: "dQw4w9WgXcQ",
      totalRows: 6,
      steps: buildPatternSteps(6, "slip knot coaster"),
    },
    accessStatus: "free",
    unlockedTier: "free",
    progress: {
      currentRow: 0,
      totalRows: 6,
      completedRows: [],
      percentComplete: 0,
    },
    pendingOrder: null,
  },
  {
    id: "pat-crochet-pocket-wallet",
    title: "Crochet Pocket Wallet",
    slug: "crochet-pocket-wallet",
    category: "Everyday Accessories",
    hookSize: "3.5mm Hook",
    yarnWeight: "Mercerized Cotton",
    estimatedTime: "2.5 hours",
    isFree: false,
    beginnerTier: {
      priceUSD: 8,
      pricePKR: 2200,
      pdfUrl: "/guides/crochet-pocket-wallet-beginner.pdf",
      youtubeId: "dQw4w9WgXcQ",
      totalRows: 16,
      steps: buildPatternSteps(16, "pocket wallet"),
    },
    advancedTier: {
      priceUSD: 15,
      pricePKR: 4200,
      pdfUrl: "/guides/crochet-pocket-wallet-advanced.pdf",
      youtubeId: "dQw4w9WgXcQ",
      totalRows: 22,
      steps: buildPatternSteps(22, "pocket wallet", true),
    },
    accessStatus: "unlocked",
    unlockedTier: "advanced",
    progress: {
      currentRow: 14,
      totalRows: 22,
      completedRows: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14],
      percentComplete: 64,
    },
    pendingOrder: null,
  },
  {
    id: "pat-amigurumi-bunny-plushie",
    title: "Amigurumi Bunny Plushie",
    slug: "amigurumi-bunny-plushie",
    category: "Amigurumi & Gifts",
    hookSize: "3.0mm Hook",
    yarnWeight: "DK Cotton / Velvet",
    estimatedTime: "3 hours",
    isFree: false,
    beginnerTier: {
      priceUSD: 9,
      pricePKR: 2500,
      pdfUrl: "/guides/amigurumi-bunny-beginner.pdf",
      youtubeId: "dQw4w9WgXcQ",
      totalRows: 18,
      steps: buildPatternSteps(18, "amigurumi bunny"),
    },
    advancedTier: {
      priceUSD: 15,
      pricePKR: 4200,
      pdfUrl: "/guides/amigurumi-bunny-advanced.pdf",
      youtubeId: "dQw4w9WgXcQ",
      totalRows: 24,
      steps: buildPatternSteps(24, "amigurumi bunny", true),
    },
    accessStatus: "unlocked",
    unlockedTier: "advanced",
    progress: {
      currentRow: 8,
      totalRows: 24,
      completedRows: [1, 2, 3, 4, 5, 6, 7, 8],
      percentComplete: 33,
    },
    pendingOrder: null,
  },
  {
    id: "pat-floral-granny-square-tote-bag",
    title: "Floral Granny Square Tote Bag",
    slug: "floral-granny-square-tote-bag",
    category: "Bags & Totes",
    hookSize: "4.5mm Hook",
    yarnWeight: "Worsted Cotton",
    estimatedTime: "4 hours",
    isFree: false,
    beginnerTier: {
      priceUSD: 9,
      pricePKR: 2500,
      pdfUrl: "/guides/floral-granny-tote-beginner.pdf",
      youtubeId: "dQw4w9WgXcQ",
      totalRows: 14,
      steps: buildPatternSteps(14, "granny square tote"),
    },
    advancedTier: {
      priceUSD: 15,
      pricePKR: 4200,
      pdfUrl: "/guides/floral-granny-tote-advanced.pdf",
      youtubeId: "dQw4w9WgXcQ",
      totalRows: 20,
      steps: buildPatternSteps(20, "granny square tote", true),
    },
    accessStatus: "locked",
    unlockedTier: "beginner",
    progress: {
      currentRow: 0,
      totalRows: 14,
      completedRows: [],
      percentComplete: 0,
    },
    pendingOrder: null,
  },
  {
    id: "pat-cozy-chunky-cardigan",
    title: "Cozy Chunky Cardigan",
    slug: "cozy-chunky-cardigan",
    category: "Wearables",
    hookSize: "6.0mm Hook",
    yarnWeight: "Bulky Wool Blend",
    estimatedTime: "8 hours",
    isFree: false,
    beginnerTier: {
      priceUSD: 10,
      pricePKR: 2800,
      pdfUrl: "/guides/cozy-chunky-cardigan-beginner.pdf",
      youtubeId: "dQw4w9WgXcQ",
      totalRows: 24,
      steps: buildPatternSteps(24, "chunky cardigan"),
    },
    advancedTier: {
      priceUSD: 15,
      pricePKR: 4200,
      pdfUrl: "/guides/cozy-chunky-cardigan-advanced.pdf",
      youtubeId: "dQw4w9WgXcQ",
      totalRows: 32,
      steps: buildPatternSteps(32, "chunky cardigan", true),
    },
    accessStatus: "locked",
    unlockedTier: "beginner",
    progress: {
      currentRow: 0,
      totalRows: 24,
      completedRows: [],
      percentComplete: 0,
    },
    pendingOrder: null,
  },
];
