import type {
  LiveAvailabilityResponse,
  LiveSlotOption,
} from "@/data/liveMentorship";

/**
 * Mirrors the API's booking rules (BACKEND/utils/liveSlots.js): calendar dates
 * are the instructor's GMT+8 dates, slots start at their GMT+8 time, must be at
 * least an hour away, and can't already be held by another student.
 */
const GMT8_OFFSET_MS = 8 * 60 * 60 * 1000;
export const MIN_LEAD_TIME_MS = 60 * 60 * 1000;
const WEEKDAYS = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];

export function parseTimeLabel(label: string): number | null {
  const match = String(label || "").match(/(\d{1,2}):(\d{2})\s*(AM|PM)/i);
  if (!match) return null;
  return (
    ((Number(match[1]) % 12) + (match[3].toUpperCase() === "PM" ? 12 : 0)) * 60 +
    Number(match[2])
  );
}

export function slotStartMs(
  year: number,
  monthIndex: number,
  day: number,
  gmt8Start: string
): number | null {
  const mins = parseTimeLabel(gmt8Start);
  if (mins === null) return null;
  return Date.UTC(year, monthIndex, day, 0, mins) - GMT8_OFFSET_MS;
}

/** Slots a student can still book on the given (GMT+8) calendar date. */
export function bookableSlotsForDate(
  availability: LiveAvailabilityResponse,
  year: number,
  monthIndex: number,
  day: number,
  now: number = Date.now()
): LiveSlotOption[] {
  if (availability.vacationMode || availability.acceptingBookings === false) {
    return [];
  }
  const weekday = WEEKDAYS[new Date(Date.UTC(year, monthIndex, day)).getUTCDay()];
  const config = availability.weeklyAvailability.find(
    (d) => d.day.slice(0, 3).toLowerCase() === weekday
  );
  if (!config?.enabled) return [];

  const taken = new Set(
    (availability.bookedSlotStarts ?? []).map((iso) => new Date(iso).getTime())
  );
  return config.slots.filter((slot) => {
    const start = slotStartMs(year, monthIndex, day, slot.gmt8Start);
    return start !== null && start >= now + MIN_LEAD_TIME_MS && !taken.has(start);
  });
}

/** "Monday, Dec 7, 2026" — the format the API parses. */
export function formatSlotDate(year: number, monthIndex: number, day: number): string {
  const date = new Date(Date.UTC(year, monthIndex, day));
  const weekday = date.toLocaleDateString("en-US", { weekday: "long", timeZone: "UTC" });
  const month = date.toLocaleDateString("en-US", { month: "short", timeZone: "UTC" });
  return `${weekday}, ${month} ${day}, ${year}`;
}

export interface BookableDate {
  dateStr: string;
  shortDay: string;
  slots: LiveSlotOption[];
}

/** The next `count` dates (within `horizonDays`) that still have open slots. */
export function upcomingBookableDates(
  availability: LiveAvailabilityResponse,
  count = 6,
  horizonDays = 60,
  now: number = Date.now()
): BookableDate[] {
  const result: BookableDate[] = [];
  // Start from today's date in GMT+8.
  const start = new Date(now + GMT8_OFFSET_MS);
  for (let offset = 0; offset <= horizonDays && result.length < count; offset++) {
    const d = new Date(
      Date.UTC(start.getUTCFullYear(), start.getUTCMonth(), start.getUTCDate() + offset)
    );
    const [y, m, day] = [d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()];
    const slots = bookableSlotsForDate(availability, y, m, day, now);
    if (slots.length > 0) {
      result.push({
        dateStr: formatSlotDate(y, m, day),
        shortDay: d.toLocaleDateString("en-US", { weekday: "short", timeZone: "UTC" }),
        slots,
      });
    }
  }
  return result;
}
