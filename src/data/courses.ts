export type CourseFilterCategory =
  | "All Courses"
  | "Beginner"
  | "Intermediate"
  | "Advanced"
  | "Amigurumi";

export type CourseLevelTone = "beginner" | "intermediate" | "advanced";

export interface CourseItem {
  id: string;
  title: string;
  previewLabel: string;
  levelLabel: string;
  levelTone: CourseLevelTone;
  categories: Exclude<CourseFilterCategory, "All Courses">[];
  lecturesLabel: string;
  includesLabel: string;
  rating: number;
  reviewCount: number;
  priceUsd: number;
  summary: string;
  src?: string;
}

export interface TimeSlotOption {
  id: string;
  /** Time string in Asia/Shanghai (GMT+8) */
  gmt8Label: string;
  /** Hour in 24h GMT+8 for timezone conversion */
  gmt8Hour: number;
  /** Minute */
  minute: number;
}

export const COURSE_FILTER_TABS: CourseFilterCategory[] = [
  "All Courses",
  "Beginner",
  "Intermediate",
  "Advanced",
  "Amigurumi",
];

export const COURSES: CourseItem[] = [
  {
    id: "crochet-101",
    title: "Crochet 101: Foundation Stitches & Techniques",
    previewLabel: "Crochet 101 Preview (16:10)",
    levelLabel: "Beginner",
    levelTone: "beginner",
    categories: ["Beginner"],
    lecturesLabel: "24 Lectures • 12 hrs",
    includesLabel: "Includes 5 PDF Patterns",
    rating: 4.9,
    reviewCount: 1240,
    priceUsd: 29,
    summary:
      "Learn how to hold your hook comfortably, keep even tension, read row counts, and finish five cozy beginner projects.",
  },
  {
    id: "amigurumi-magic-ring-plushies",
    title: "Amigurumi Masterclass: From Magic Ring to Plushies",
    previewLabel: "Amigurumi Masterclass Preview (16:10)",
    levelLabel: "Beginner to Intermediate",
    levelTone: "intermediate",
    categories: ["Beginner", "Intermediate", "Amigurumi"],
    lecturesLabel: "18 Lectures • 9.5 hrs",
    includesLabel: "8 PDF Patterns",
    rating: 4.8,
    reviewCount: 890,
    priceUsd: 39,
    summary:
      "Practice tight magic rings, invisible decreases, neat color changes, and sturdy limb assembly for soft handmade toys.",
  },
  {
    id: "garment-making-sweaters",
    title: "Garment Making: Textured Sweaters & Cardigans",
    previewLabel: "Garment Making Preview (16:10)",
    levelLabel: "Advanced",
    levelTone: "advanced",
    categories: ["Advanced"],
    lecturesLabel: "32 Lectures • 16 hrs",
    includesLabel: "4 Detailed Fit Guides",
    rating: 4.9,
    reviewCount: 450,
    priceUsd: 49,
    summary:
      "Work gauge swatches, raglan yokes, textured cable panels, and clean ribbing tailored to your exact measurements.",
  },
];

export const LIVE_TIME_SLOTS: TimeSlotOption[] = [
  { id: "0800", gmt8Label: "08:00 AM", gmt8Hour: 8, minute: 0 },
  { id: "1030", gmt8Label: "10:30 AM", gmt8Hour: 10, minute: 30 },
  { id: "1300", gmt8Label: "01:00 PM", gmt8Hour: 13, minute: 0 },
  { id: "1430", gmt8Label: "02:30 PM", gmt8Hour: 14, minute: 30 },
  { id: "1600", gmt8Label: "04:00 PM", gmt8Hour: 16, minute: 0 },
  { id: "1830", gmt8Label: "06:30 PM", gmt8Hour: 18, minute: 30 },
];

export const SESSION_PRICE_USD = 45;
export const SESSION_PRICE_PKR = 12600;
export const SESSION_DURATION_LABEL = "45-min session";

/**
 * Converts a GMT+8 slot into a 12-hour formatted string for GMT+8 or PKT (GMT+5).
 * When `stripLeadingZero` is true, returns e.g. "2:30 PM" for summary display.
 */
export function formatSlotTime(
  slot: TimeSlotOption,
  timezone: "GMT+8" | "PKT",
  stripLeadingZero = false
): string {
  const offsetDelta = timezone === "PKT" ? -3 : 0;
  const totalMinutes = (slot.gmt8Hour + offsetDelta) * 60 + slot.minute;
  const normalizedMinutes = ((totalMinutes % 1440) + 1440) % 1440;
  const hour24 = Math.floor(normalizedMinutes / 60);
  const mins = normalizedMinutes % 60;

  const period = hour24 >= 12 ? "PM" : "AM";
  const hour12 = hour24 % 12 === 0 ? 12 : hour24 % 12;
  const hourText = stripLeadingZero ? String(hour12) : String(hour12).padStart(2, "0");
  const minText = String(mins).padStart(2, "0");

  return `${hourText}:${minText} ${period}`;
}
