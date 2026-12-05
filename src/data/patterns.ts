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
