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

