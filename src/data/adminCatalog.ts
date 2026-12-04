export interface AdminCatalogRow {
  rowNumber: number;
  title?: string;
  instruction: string;
  stitchCount?: string;
}

export interface AdminCatalogTierConfig {
  priceUSD: number;
  pricePKR: number;
  pdfUrl: string;
  pdfPublicId?: string;
  pdfFileName: string;
  youtubeId: string;
  youtubeUrl?: string;
  totalRows: number;
  steps?: AdminCatalogRow[];
}

export interface AdminCatalogItem {
  id: string;
  kind: "pattern" | "course";
  title: string;
  slug: string;
  category: string;
  hookSize: string;
  yarnWeight?: string;
  estimatedTime?: string;
  level: string;
  thumbnailUrl: string;
  coverImage?: string;
  galleryImages?: string[];
  beginnerVideoUrl?: string;
  advancedVideoUrl?: string;
  videoUrl?: string;
  beginnerPdfUrl?: string;
  advancedPdfUrl?: string;
  beginnerRows?: AdminCatalogRow[];
  advancedRows?: AdminCatalogRow[];
  isFree: boolean;
  isPublished: boolean;
  downloadCount?: number;
  enrolledCount?: number;
  totalActivityCount?: number;
  metricsCount: number;
  beginnerTier: AdminCatalogTierConfig;
  advancedTier: AdminCatalogTierConfig;
  priceUSD: number;
  pricePKR: number;
  createdAt?: string;
}

export interface AdminCatalogCounts {
  all: number;
  dualTierPatterns: number;
  recordedCourses: number;
  freeResources: number;
}

export function extractYoutubeIdClient(input: string): string {
  const raw = String(input || "").trim();
  if (!raw) return "";
  const match = raw.match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{6,15})/i
  );
  if (match) return match[1];
  return /^[A-Za-z0-9_-]{6,15}$/.test(raw) ? raw : "";
}

export const FALLBACK_ADMIN_CATALOG: AdminCatalogItem[] = [
  {
    id: "cat-pocket-wallet",
    kind: "pattern",
    title: "Crochet Pocket Wallet",
    slug: "crochet-pocket-wallet",
    category: "Wallets & Bags",
    hookSize: "3.5mm hook",
    level: "Dual-Tier Pattern",
    thumbnailUrl: "",
    isFree: false,
    isPublished: true,
    metricsCount: 148,
    beginnerTier: {
      priceUSD: 8,
      pricePKR: 2200,
      pdfUrl: "/pdfs/crochet-pocket-wallet-beginner.pdf",
      pdfFileName: "pocket-wallet-beginner.pdf (2.1 MB)",
      youtubeId: "dQw4w9WgXcQ",
      totalRows: 16,
    },
    advancedTier: {
      priceUSD: 15,
      pricePKR: 4200,
      pdfUrl: "/pdfs/crochet-pocket-wallet-advanced.pdf",
      pdfFileName: "pocket-wallet-advanced.pdf (3.4 MB)",
      youtubeId: "dQw4w9WgXcQ",
      totalRows: 22,
    },
    priceUSD: 8,
    pricePKR: 2200,
  },
  {
    id: "cat-bunny-plushie",
    kind: "pattern",
    title: "Amigurumi Bunny Plushie",
    slug: "amigurumi-bunny-plushie",
    category: "Amigurumi & Toys",
    hookSize: "3.5mm hook",
    level: "Dual-Tier Pattern",
    thumbnailUrl: "",
    isFree: false,
    isPublished: true,
    metricsCount: 214,
    beginnerTier: {
      priceUSD: 8,
      pricePKR: 2200,
      pdfUrl: "/pdfs/amigurumi-bunny-beginner.pdf",
      pdfFileName: "amigurumi-bunny-beginner.pdf (1.9 MB)",
      youtubeId: "dQw4w9WgXcQ",
      totalRows: 18,
    },
    advancedTier: {
      priceUSD: 14,
      pricePKR: 3900,
      pdfUrl: "/pdfs/amigurumi-bunny-advanced.pdf",
      pdfFileName: "amigurumi-bunny-advanced.pdf (2.8 MB)",
      youtubeId: "dQw4w9WgXcQ",
      totalRows: 24,
    },
    priceUSD: 8,
    pricePKR: 2200,
  },
  {
    id: "cat-basic-masterclass",
    kind: "course",
    title: "Basic Crochet Masterclass",
    slug: "basic-crochet-masterclass",
    category: "Masterclass Course",
    hookSize: "20 lectures",
    level: "Beginner to Intermediate",
    thumbnailUrl: "",
    isFree: false,
    isPublished: true,
    metricsCount: 96,
    beginnerTier: {
      priceUSD: 29,
      pricePKR: 8100,
      pdfUrl: "/pdfs/basic-masterclass-workbook.pdf",
      pdfFileName: "basic-masterclass-workbook.pdf (4.2 MB)",
      youtubeId: "dQw4w9WgXcQ",
      totalRows: 20,
    },
    advancedTier: {
      priceUSD: 29,
      pricePKR: 8100,
      pdfUrl: "/pdfs/basic-masterclass-workbook.pdf",
      pdfFileName: "basic-masterclass-workbook.pdf (4.2 MB)",
      youtubeId: "dQw4w9WgXcQ",
      totalRows: 20,
    },
    priceUSD: 29,
    pricePKR: 8100,
  },
  {
    id: "cat-amigurumi-course",
    kind: "course",
    title: "Amigurumi Masterclass: From Magic Ring to Plushies",
    slug: "amigurumi-masterclass",
    category: "Masterclass Course",
    hookSize: "18 lectures",
    level: "Beginner to Intermediate",
    thumbnailUrl: "",
    isFree: false,
    isPublished: true,
    metricsCount: 74,
    beginnerTier: {
      priceUSD: 39,
      pricePKR: 10900,
      pdfUrl: "/pdfs/amigurumi-course-handbook.pdf",
      pdfFileName: "amigurumi-course-handbook.pdf (3.6 MB)",
      youtubeId: "dQw4w9WgXcQ",
      totalRows: 18,
    },
    advancedTier: {
      priceUSD: 39,
      pricePKR: 10900,
      pdfUrl: "/pdfs/amigurumi-course-handbook.pdf",
      pdfFileName: "amigurumi-course-handbook.pdf (3.6 MB)",
      youtubeId: "dQw4w9WgXcQ",
      totalRows: 18,
    },
    priceUSD: 39,
    pricePKR: 10900,
  },
  {
    id: "cat-floral-coaster",
    kind: "pattern",
    title: "Easy Floral Coaster",
    slug: "easy-floral-coaster",
    category: "Home Decor",
    hookSize: "4.0mm hook",
    level: "Free Resource",
    thumbnailUrl: "",
    isFree: true,
    isPublished: true,
    metricsCount: 412,
    beginnerTier: {
      priceUSD: 0,
      pricePKR: 0,
      pdfUrl: "/pdfs/easy-floral-coaster.pdf",
      pdfFileName: "easy-floral-coaster.pdf (1.2 MB)",
      youtubeId: "dQw4w9WgXcQ",
      totalRows: 8,
    },
    advancedTier: {
      priceUSD: 0,
      pricePKR: 0,
      pdfUrl: "/pdfs/easy-floral-coaster.pdf",
      pdfFileName: "easy-floral-coaster.pdf (1.2 MB)",
      youtubeId: "dQw4w9WgXcQ",
      totalRows: 8,
    },
    priceUSD: 0,
    pricePKR: 0,
  },
  {
    id: "cat-chunky-cardigan",
    kind: "pattern",
    title: "Cozy Chunky Cardigan",
    slug: "cozy-chunky-cardigan",
    category: "Garments",
    hookSize: "6.0mm hook",
    level: "Dual-Tier Pattern",
    thumbnailUrl: "",
    isFree: false,
    isPublished: false,
    metricsCount: 38,
    beginnerTier: {
      priceUSD: 10,
      pricePKR: 2800,
      pdfUrl: "/pdfs/cozy-cardigan-beginner.pdf",
      pdfFileName: "cozy-cardigan-beginner.pdf (2.9 MB)",
      youtubeId: "dQw4w9WgXcQ",
      totalRows: 24,
    },
    advancedTier: {
      priceUSD: 15,
      pricePKR: 4200,
      pdfUrl: "/pdfs/cozy-cardigan-advanced.pdf",
      pdfFileName: "cozy-cardigan-advanced.pdf (3.8 MB)",
      youtubeId: "dQw4w9WgXcQ",
      totalRows: 32,
    },
    priceUSD: 10,
    pricePKR: 2800,
  },
];
