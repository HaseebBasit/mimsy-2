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

