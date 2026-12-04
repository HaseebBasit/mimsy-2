export type SkillLevelFilter = "All" | "Beginner-Friendly" | "Advanced";

export type PatternSkillBadge =
  | "Beginner-Friendly"
  | "Advanced"
  | "Free Starter";

export type PatternCategory =
  | "Amigurumi & Toys"
  | "Wearables & Garments"
  | "Wallets & Bags"
  | "Home Decor & Blankets"
  | "Seasonal & Accessories";

export type PatternFormat = "PDF Pattern Only" | "Video + PDF";

export type PriceRangeFilter = "Free" | "Under $10" | "$10 – $20" | "Premium";

export interface PatternTier {
  id: "beginner" | "advanced";
  name: string;
  shortLabel: string;
  priceUsd: number;
  pricePkr: number;
  pdfUrl?: string;
  summary: string;
  features: string[];
}

export interface PatternItem {
  slug: string;
  title: string;
  category: PatternCategory;
  skillBadge: PatternSkillBadge;
  isDualTier: boolean;
  isFree: boolean;
  priceUsd: number;
  pricePkr: number;
  format: PatternFormat;
  formatSummary: string;
  hookSize: string;
  yarnInfo: string;
  rating: number;
  reviewCount: number;
  makerCount: number;
  shortDescription: string;
  fullDescription: string;
  dimensions: string;
  craftTime: string;
  skillRangeLabel: string;
  badgeLabel: string;
  materials: string[];
  mainImageLabel: string;
  galleryLabels: string[];
  src?: string;
  coverImage?: string;
  galleryImages?: string[];
  beginnerVideoUrl?: string;
  advancedVideoUrl?: string;
  videoUrl?: string;
  hasVideoWalkthrough?: boolean;
  freePdfUrl?: string;
  popularRank: number;
  newestRank: number;
  tiers: PatternTier[];
}

export const PATTERN_CATEGORIES: PatternCategory[] = [
  "Amigurumi & Toys",
  "Wearables & Garments",
  "Wallets & Bags",
  "Home Decor & Blankets",
  "Seasonal & Accessories",
];

export const PRICE_FILTERS: PriceRangeFilter[] = [
  "Free",
  "Under $10",
  "$10 – $20",
  "Premium",
];

export const FORMAT_FILTERS: PatternFormat[] = [
  "PDF Pattern Only",
  "Video + PDF",
];

export const PATTERNS: PatternItem[] = [
  {
    slug: "crochet-pocket-wallet",
    title: "Crochet Pocket Wallet",
    category: "Wallets & Bags",
    skillBadge: "Beginner-Friendly",
    isDualTier: true,
    isFree: false,
    priceUsd: 8,
    pricePkr: 2200,
    format: "Video + PDF",
    formatSummary: "Beginner: $8 • Advanced: $15",
    hookSize: "3.5mm hook",
    yarnInfo: "Cotton DK (Weight 3)",
    rating: 4.9,
    reviewCount: 124,
    makerCount: 412,
    shortDescription:
      "Compact everyday cardholder with clean slip-stitch edges, two roomy card slots, and a wooden button flap.",
    fullDescription:
      "Make a sturdy, everyday pocket wallet that holds 4 to 6 cards plus folded cash without stretching out. Works up in an afternoon with crisp single crochet seams, neat card pockets, and a classic wooden button closure.",
    dimensions: '4.5" x 3.5"',
    craftTime: "2–3 hours",
    skillRangeLabel: "Beginner to Advanced",
    badgeLabel: "Best Seller • Downloadable PDF + Video",
    materials: [
      "3.5mm crochet hook (E-4)",
      "~50g Cotton DK yarn (Weight 3)",
      "1 Wooden button or snap",
      "Yarn needle & scissors",
    ],
    mainImageLabel: "Main Finished Project Photo",
    galleryLabels: [
      "Main Finished Project Photo",
      "Gallery Thumbnail 1 (Open Card Slots)",
      "Gallery Thumbnail 2 (Button Flap Detail)",
      "Step-by-Step Video Preview",
    ],
    popularRank: 1,
    newestRank: 3,
    tiers: [
      {
        id: "beginner",
        name: "Beginner-Friendly Tier",
        shortLabel: "Beginner-Friendly",
        priceUsd: 8,
        pricePkr: 2200,
        summary: "PDF + Basic Video",
        features: [
          "Basic Pocket Wallet Printable PDF Pattern",
          "Step-by-Step 15-Min Video Lesson (Basic Stitches)",
          "Complete materials & yarn size guide",
        ],
      },
      {
        id: "advanced",
        name: "Advanced Tier",
        shortLabel: "Advanced",
        priceUsd: 15,
        pricePkr: 4200,
        summary: "Complex Stitch PDF + Full Tutorial",
        features: [
          "Everything in Beginner-Friendly Tier",
          "Advanced Textured Stitch Variations & Multi-Pocket PDF",
          "Full 45-Min Video Tutorial (invisible seams & lining tips)",
          "Direct stitch Q&A help",
        ],
      },
    ],
  },
  {
    slug: "amigurumi-bunny-plushie",
    title: "Amigurumi Bunny Plushie",
    category: "Amigurumi & Toys",
    skillBadge: "Beginner-Friendly",
    isDualTier: true,
    isFree: false,
    priceUsd: 8,
    pricePkr: 2200,
    format: "Video + PDF",
    formatSummary: "Beginner: $8 • Advanced: $14",
    hookSize: "3.5mm hook",
    yarnInfo: "Soft Cotton or Velvet DK",
    rating: 4.9,
    reviewCount: 218,
    makerCount: 654,
    shortDescription:
      "Floppy-eared heirloom bunny plushie with gentle shaping, embroidered nose, and optional removable sweater.",
    fullDescription:
      "Stitch a huggable bunny plushie with soft rounded limbs and sweet floppy ears. Choose the Beginner-Friendly pattern for simple single-color shaping, or upgrade to the Advanced version to add a removable knitted-look cardigan and floral crown.",
    dimensions: '9.5" tall seated',
    craftTime: "4–5 hours",
    skillRangeLabel: "Beginner to Advanced",
    badgeLabel: "Maker Favorite • Downloadable PDF + Video",
    materials: [
      "3.5mm crochet hook (E-4)",
      "~90g Soft Cotton DK yarn (Weight 3)",
      "10mm safety eyes & fiberfill stuffing",
      "Tapestry needle & stitch marker",
    ],
    mainImageLabel: "Main Finished Bunny Photo",
    galleryLabels: [
      "Main Finished Bunny Photo",
      "Gallery Thumbnail 1 (Side Profile & Ears)",
      "Gallery Thumbnail 2 (Mini Sweater Detail)",
      "Step-by-Step Video Preview",
    ],
    popularRank: 2,
    newestRank: 2,
    tiers: [
      {
        id: "beginner",
        name: "Beginner-Friendly Tier",
        shortLabel: "Beginner-Friendly",
        priceUsd: 8,
        pricePkr: 2200,
        summary: "PDF + Basic Video",
        features: [
          "Classic Bunny Printable PDF Pattern with row stitch counts",
          "Step-by-Step 20-Min Video Lesson (Magic Ring & Shaping)",
          "Stuffing & ear placement photo guide",
        ],
      },
      {
        id: "advanced",
        name: "Advanced Tier",
        shortLabel: "Advanced",
        priceUsd: 14,
        pricePkr: 3900,
        summary: "Outfit PDF + Full Tutorial",
        features: [
          "Everything in Beginner-Friendly Tier",
          "Removable Mini Cardigan & Floral Headband PDF",
          "Full 50-Min Video Tutorial (invisible joins & color swaps)",
          "Direct stitch Q&A help",
        ],
      },
    ],
  },
  {
    slug: "floral-granny-square-tote-bag",
    title: "Floral Granny Square Tote Bag",
    category: "Wallets & Bags",
    skillBadge: "Advanced",
    isDualTier: false,
    isFree: false,
    priceUsd: 15,
    pricePkr: 4200,
    format: "Video + PDF",
    formatSummary: "Complex Stitch PDF + Full Tutorial",
    hookSize: "3.5mm hook",
    yarnInfo: "Mercerized Cotton (Weight 3)",
    rating: 4.8,
    reviewCount: 96,
    makerCount: 289,
    shortDescription:
      "Textured daisy-petal granny squares joined with flat slip stitches and reinforced non-stretch shoulder straps.",
    fullDescription:
      "Combine 13 puff-stitch floral squares into a roomy market tote built to carry books, yarn, and groceries without sagging. Includes a charted layout diagram and reinforced strap construction.",
    dimensions: '14" x 15" (plus straps)',
    craftTime: "6–8 hours",
    skillRangeLabel: "Intermediate to Advanced",
    badgeLabel: "Detailed Craft • Downloadable PDF + Video",
    materials: [
      "3.5mm crochet hook (E-4)",
      "~250g Mercerized Cotton yarn (4 colors)",
      "Blocking mat & rust-proof pins",
      "Yarn needle & scissors",
    ],
    mainImageLabel: "Main Tote Bag Photo",
    galleryLabels: [
      "Main Tote Bag Photo",
      "Gallery Thumbnail 1 (Floral Motif Close-Up)",
      "Gallery Thumbnail 2 (Flat Join & Strap)",
      "Step-by-Step Video Preview",
    ],
    popularRank: 4,
    newestRank: 4,
    tiers: [
      {
        id: "advanced",
        name: "Advanced Tier",
        shortLabel: "Advanced",
        priceUsd: 15,
        pricePkr: 4200,
        summary: "Complex Stitch PDF + Full Tutorial",
        features: [
          "Full Printable PDF Pattern + Color Layout Chart",
          "45-Min Video Tutorial (puff petals, flat join & sturdy strap)",
          "Optional cotton fabric lining measurements",
          "Direct stitch Q&A help",
        ],
      },
    ],
  },
  {
    slug: "cozy-chunky-cardigan",
    title: "Cozy Chunky Cardigan",
    category: "Wearables & Garments",
    skillBadge: "Advanced",
    isDualTier: false,
    isFree: false,
    priceUsd: 15,
    pricePkr: 4200,
    format: "Video + PDF",
    formatSummary: "Full Fit Guide + Video",
    hookSize: "5.0mm hook",
    yarnInfo: "Worsted Wool Blend (Weight 4)",
    rating: 4.9,
    reviewCount: 78,
    makerCount: 132,
    shortDescription:
      "Relaxed drop-shoulder cardigan with deep pockets, stretchy ribbed cuffs, and size-inclusive fit notes (XS–4XL).",
    fullDescription:
      "Crochet a timeless layering cardigan with clean vertical ribbing and roomy patch pockets. Written across nine sizes (XS to 4XL) with easy body-length and sleeve adjustments.",
    dimensions: "Sizes XS–4XL (24\"–28\" length)",
    craftTime: "12–16 hours",
    skillRangeLabel: "Intermediate to Advanced",
    badgeLabel: "Size-Inclusive XS–4XL • PDF + Video",
    materials: [
      "5.0mm crochet hook (H-8)",
      "650g–1,100g Worsted yarn (Weight 4)",
      "5 Large horn or wooden buttons",
      "Measuring tape & locking stitch markers",
    ],
    mainImageLabel: "Main Cardigan Photo",
    galleryLabels: [
      "Main Cardigan Photo",
      "Gallery Thumbnail 1 (Ribbed Cuff & Pocket)",
      "Gallery Thumbnail 2 (Button Band Detail)",
      "Step-by-Step Video Preview",
    ],
    popularRank: 5,
    newestRank: 1,
    tiers: [
      {
        id: "advanced",
        name: "Advanced Tier",
        shortLabel: "Advanced",
        priceUsd: 15,
        pricePkr: 4200,
        summary: "Full Fit Guide + Video",
        features: [
          "Size-Inclusive Printable PDF (XS–4XL) with garment schematic",
          "55-Min Video Tutorial (collar shaping, buttonholes & seaming)",
          "Yarn substitution & gauge swatch worksheet",
          "Direct stitch Q&A help",
        ],
      },
    ],
  },
  {
    slug: "classic-slip-knot-coaster-set",
    title: "Classic Slip Knot Coaster Set",
    category: "Home Decor & Blankets",
    skillBadge: "Free Starter",
    isDualTier: false,
    isFree: true,
    priceUsd: 0,
    pricePkr: 0,
    format: "PDF Pattern Only",
    formatSummary: "Free Starter Pattern • PDF Download",
    hookSize: "3.5mm hook",
    yarnInfo: "100% Cotton Worsted/DK",
    rating: 4.9,
    reviewCount: 162,
    makerCount: 890,
    shortDescription:
      "Your very first finished project: a set of 4 scalloped mug coasters that lie flat and wash beautifully.",
    fullDescription:
      "Start with a simple magic circle or chain ring and finish a charming set of 4 scalloped coasters in one evening. Includes clear stitch-by-stitch abbreviations translated into plain English.",
    dimensions: '4.2" diameter',
    craftTime: "45 minutes per coaster",
    skillRangeLabel: "Complete Beginner",
    badgeLabel: "Free Starter • Instant PDF Download",
    materials: [
      "3.5mm crochet hook (E-4)",
      "~40g 100% Cotton yarn (Weight 3 or 4)",
      "Yarn needle for weaving in ends",
      "Scissors",
    ],
    mainImageLabel: "Main Coaster Set Photo",
    galleryLabels: [
      "Main Coaster Set Photo",
      "Gallery Thumbnail 1 (Scalloped Edge)",
      "Gallery Thumbnail 2 (Stacked 4-Piece Set)",
      "Printable Stitch Diagram Preview",
    ],
    popularRank: 3,
    newestRank: 6,
    tiers: [
      {
        id: "beginner",
        name: "Free Starter Pattern",
        shortLabel: "Free Starter",
        priceUsd: 0,
        pricePkr: 0,
        summary: "Free PDF Download",
        features: [
          "Printable 4-Page Beginner PDF Pattern",
          "Row-by-row stitch counts & plain-English stitch key",
          "Instant download — no card needed",
        ],
      },
    ],
  },
  {
    slug: "amigurumi-crochet-teddy-bear",
    title: "Amigurumi Crochet Teddy Bear",
    category: "Amigurumi & Toys",
    skillBadge: "Beginner-Friendly",
    isDualTier: false,
    isFree: false,
    priceUsd: 8,
    pricePkr: 2200,
    format: "Video + PDF",
    formatSummary: "PDF + Basic Video",
    hookSize: "3.5mm hook",
    yarnInfo: "Cotton Blend DK (Weight 3)",
    rating: 4.9,
    reviewCount: 145,
    makerCount: 312,
    shortDescription:
      "Classic teddy bear worked in continuous spirals with gentle snout shaping and minimal sewing.",
    fullDescription:
      "A friendly first amigurumi bear designed to teach continuous rounds, neat color transitions for the muzzle, and secure limb attachment so your bear sits upright on any shelf.",
    dimensions: '8" tall seated',
    craftTime: "3–4 hours",
    skillRangeLabel: "Beginner-Friendly",
    badgeLabel: "Beginner-Friendly • PDF + Basic Video",
    materials: [
      "3.5mm crochet hook (E-4)",
      "~80g Cotton Blend DK yarn (tan & cream)",
      "8mm safety eyes & polyfill stuffing",
      "Black embroidery thread & tapestry needle",
    ],
    mainImageLabel: "Main Teddy Bear Photo",
    galleryLabels: [
      "Main Teddy Bear Photo",
      "Gallery Thumbnail 1 (Muzzle & Facial Embroidery)",
      "Gallery Thumbnail 2 (Seated Pose)",
      "Step-by-Step Video Preview",
    ],
    popularRank: 6,
    newestRank: 5,
    tiers: [
      {
        id: "beginner",
        name: "Beginner-Friendly Tier",
        shortLabel: "Beginner-Friendly",
        priceUsd: 8,
        pricePkr: 2200,
        summary: "PDF + Basic Video",
        features: [
          "Teddy Bear Printable PDF Pattern with assembly photos",
          "25-Min Beginner Video Lesson (rounds & invisible decrease)",
          "Complete materials & safety eye guide",
        ],
      },
    ],
  },
  {
    slug: "autumn-ribbed-beanie",
    title: "Autumn Ribbed Beanie",
    category: "Seasonal & Accessories",
    skillBadge: "Beginner-Friendly",
    isDualTier: false,
    isFree: false,
    priceUsd: 6,
    pricePkr: 1700,
    format: "PDF Pattern Only",
    formatSummary: "PDF Pattern Only",
    hookSize: "4.5mm hook",
    yarnInfo: "Merino Wool Worsted (Weight 4)",
    rating: 4.8,
    reviewCount: 64,
    makerCount: 198,
    shortDescription:
      "Stretchy back-loop-only ribbed hat sized for toddlers, teens, and adults with optional faux-fur pom.",
    fullDescription:
      "Worked flat in simple back-loop half double crochet and seamed invisibly up the side, this warm ribbed beanie stretches comfortably and fits the whole family.",
    dimensions: "Baby, Child, Teen & Adult sizes",
    craftTime: "2 hours",
    skillRangeLabel: "Beginner-Friendly",
    badgeLabel: "Quick Gift • Printable PDF",
    materials: [
      "4.5mm crochet hook (G-7)",
      "~100g Worsted wool or acrylic yarn",
      "Optional snap-on pom-pom",
      "Yarn needle & scissors",
    ],
    mainImageLabel: "Main Ribbed Beanie Photo",
    galleryLabels: [
      "Main Ribbed Beanie Photo",
      "Gallery Thumbnail 1 (Folded Brim Ribbing)",
      "Gallery Thumbnail 2 (Crown Gathering)",
      "Printable Size Chart Preview",
    ],
    popularRank: 7,
    newestRank: 7,
    tiers: [
      {
        id: "beginner",
        name: "Beginner-Friendly Tier",
        shortLabel: "Beginner-Friendly",
        priceUsd: 6,
        pricePkr: 1700,
        summary: "PDF Pattern Only",
        features: [
          "4-Size Printable PDF Pattern (Baby to Adult)",
          "Step-by-step crown closure photos",
          "Yarn yardage table for custom stripes",
        ],
      },
    ],
  },
  {
    slug: "heirloom-granny-throw-blanket",
    title: "Heirloom Granny Throw Blanket",
    category: "Home Decor & Blankets",
    skillBadge: "Beginner-Friendly",
    isDualTier: false,
    isFree: false,
    priceUsd: 12,
    pricePkr: 3400,
    format: "Video + PDF",
    formatSummary: "PDF + Colorway Guide + Video",
    hookSize: "4.5mm hook",
    yarnInfo: "Soft Alpaca-Cotton (Weight 4)",
    rating: 4.9,
    reviewCount: 112,
    makerCount: 245,
    shortDescription:
      "Cozy sofa throw blanket with gentle vintage color transitions and a neat moss-stitch border.",
    fullDescription:
      "Curl up under a soft, breathable throw built from classic granny clusters and finished with a tidy moss-stitch border. Includes 3 tested color palettes and baby-to-queen size conversions.",
    dimensions: '50" x 62" (Throw size)',
    craftTime: "15–20 hours",
    skillRangeLabel: "Beginner-Friendly",
    badgeLabel: "Cozy Home • PDF + Video Guide",
    materials: [
      "4.5mm crochet hook (G-7)",
      "~900g Worsted cotton-blend yarn (5 shades)",
      "Yarn needle for weaving ends as you go",
      "Scissors",
    ],
    mainImageLabel: "Main Throw Blanket Photo",
    galleryLabels: [
      "Main Throw Blanket Photo",
      "Gallery Thumbnail 1 (Moss Stitch Border)",
      "Gallery Thumbnail 2 (Color Palette Swatches)",
      "Step-by-Step Video Preview",
    ],
    popularRank: 8,
    newestRank: 8,
    tiers: [
      {
        id: "beginner",
        name: "Beginner-Friendly Tier",
        shortLabel: "Beginner-Friendly",
        priceUsd: 12,
        pricePkr: 3400,
        summary: "PDF + Colorway Guide + Video",
        features: [
          "Multi-Size Blanket PDF (Baby, Throw, Queen)",
          "30-Min Video Lesson (join-as-you-go & weave ends cleanly)",
          "3 ready-to-shop color palette recipes",
        ],
      },
    ],
  },
  {
    slug: "botanical-lace-summer-wrap",
    title: "Botanical Lace Summer Wrap",
    category: "Seasonal & Accessories",
    skillBadge: "Advanced",
    isDualTier: false,
    isFree: false,
    priceUsd: 22,
    pricePkr: 6200,
    format: "Video + PDF",
    formatSummary: "Charts + Full Video",
    hookSize: "3.5mm hook",
    yarnInfo: "Bamboo Linen Fingering (Weight 1)",
    rating: 4.9,
    reviewCount: 53,
    makerCount: 118,
    shortDescription:
      "Airy, draping lace shawl with leaf motifs, symbol charts, and blocking templates for special occasions.",
    fullDescription:
      "Create an airy botanical lace wrap with rhythmic leaf motifs and graceful picot edges. Includes full symbol charts alongside written rows, wet-blocking walkthroughs, and 1-on-1 stitch support.",
    dimensions: '72" wingspan x 26" depth',
    craftTime: "14–18 hours",
    skillRangeLabel: "Advanced",
    badgeLabel: "Premium Pattern • Charts + Full Video",
    materials: [
      "3.5mm crochet hook (E-4)",
      "~250g Bamboo-Linen fingering yarn",
      "Blocking wires & T-pins",
      "Stitch markers for motif repeats",
    ],
    mainImageLabel: "Main Botanical Lace Wrap Photo",
    galleryLabels: [
      "Main Botanical Lace Wrap Photo",
      "Gallery Thumbnail 1 (Leaf Lace Motif)",
      "Gallery Thumbnail 2 (Picot Edge Blocking)",
      "Step-by-Step Video Preview",
    ],
    popularRank: 9,
    newestRank: 9,
    tiers: [
      {
        id: "advanced",
        name: "Advanced Tier",
        shortLabel: "Advanced",
        priceUsd: 22,
        pricePkr: 6200,
        summary: "Full Chart PDF + Video + Support",
        features: [
          "Written + Symbol Chart Printable PDF Pattern",
          "60-Min Video Tutorial (lace tension & blocking guide)",
          "Custom length repeat calculator",
          "Direct stitch Q&A help",
        ],
      },
    ],
  },
];

export function getPatternBySlug(slug: string): PatternItem | undefined {
  return PATTERNS.find((pattern) => pattern.slug === slug);
}

export function matchesPriceFilter(
  pattern: PatternItem,
  selectedPrices: PriceRangeFilter[]
): boolean {
  if (selectedPrices.length === 0) return true;

  const pricesToCheck =
    pattern.tiers.length > 0
      ? pattern.tiers.map((t) => t.priceUsd)
      : [pattern.priceUsd];

  return selectedPrices.some((bucket) => {
    switch (bucket) {
      case "Free":
        return pattern.isFree || pricesToCheck.some((p) => p === 0);
      case "Under $10":
        return pricesToCheck.some((p) => p > 0 && p < 10);
      case "$10 – $20":
        return pricesToCheck.some((p) => p >= 10 && p <= 20);
      case "Premium":
        return pricesToCheck.some((p) => p > 20);
    }
  });
}

export function matchesSkillLevel(
  pattern: PatternItem,
  skillFilter: SkillLevelFilter
): boolean {
  if (skillFilter === "All") return true;
  if (skillFilter === "Beginner-Friendly") {
    return (
      pattern.skillBadge === "Beginner-Friendly" ||
      pattern.skillBadge === "Free Starter" ||
      pattern.tiers.some((t) => t.id === "beginner")
    );
  }
  return (
    pattern.skillBadge === "Advanced" ||
    pattern.tiers.some((t) => t.id === "advanced")
  );
}
