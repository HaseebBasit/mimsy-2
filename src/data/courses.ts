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

export const SESSION_PRICE_USD = 45;
export const SESSION_PRICE_PKR = 12600;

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
