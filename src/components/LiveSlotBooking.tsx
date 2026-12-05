"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, Globe, Video } from "lucide-react";
import {
  FALLBACK_LIVE_AVAILABILITY,
  LiveAvailabilityResponse,
  LiveSlotOption,
} from "@/data/liveMentorship";
import { fetchLiveAvailability } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";

type PlatformOption = "Google Meet" | "Zoom";
type TimezoneOption = "GMT+8" | "PKT";

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

interface CalendarMonthOption {
  year: number;
  monthIndex: number;
  label: string;
}

function buildUpcomingMonths(count = 4): CalendarMonthOption[] {
  const now = new Date();
  const baseYear = now.getFullYear();
  const baseMonth = now.getMonth();
  return Array.from({ length: count }, (_, idx) => {
    const d = new Date(baseYear, baseMonth + idx, 1);
    return {
      year: d.getFullYear(),
      monthIndex: d.getMonth(),
      label: d.toLocaleDateString("en-US", {
        month: "long",
        year: "numeric",
      }),
    };
  });
}

function GoogleMeetIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <rect
        x="2.5"
        y="5.5"
        width="13"
        height="13"
        rx="2.5"
        stroke="currentColor"
        strokeWidth="1.9"
      />
      <path
        d="M15.5 10.2L21.5 6.8V17.2L15.5 13.8V10.2Z"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function LiveSlotBooking() {
  const { startPaidAction } = useAuth();
  const availableMonths = useMemo(() => buildUpcomingMonths(4), []);
  const [availability, setAvailability] = useState<LiveAvailabilityResponse>(
    FALLBACK_LIVE_AVAILABILITY
  );
  const [monthCursor, setMonthCursor] = useState(0);
  const [selectedDay, setSelectedDay] = useState<number | null>(null);
  const [selectedSlotStart, setSelectedSlotStart] = useState("02:30 PM");
  const [platform, setPlatform] = useState<PlatformOption>("Google Meet");
  const [timezone, setTimezone] = useState<TimezoneOption>("GMT+8");
  const [stitchNote, setStitchNote] = useState("");

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const res = await fetchLiveAvailability();
      if (!cancelled && res.source === "api") {
        setAvailability(res.availability);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const activeMonth = availableMonths[monthCursor] ?? availableMonths[0];

  const todayTimestamp = useMemo(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  }, []);

  const { leadingEmptyDays, daysInMonth } = useMemo(() => {
    const firstDay = new Date(
      activeMonth.year,
      activeMonth.monthIndex,
      1
    ).getDay();
    const totalDays = new Date(
      activeMonth.year,
      activeMonth.monthIndex + 1,
      0
    ).getDate();
    return { leadingEmptyDays: firstDay, daysInMonth: totalDays };
  }, [activeMonth]);

  const getDayConfig = useCallback(
    (dayNumber: number) => {
      const dateObj = new Date(
        activeMonth.year,
        activeMonth.monthIndex,
        dayNumber
      );
      const weekdayShort = WEEKDAYS[dateObj.getDay()];
      return availability.weeklyAvailability.find(
        (d) => d.day.slice(0, 3).toLowerCase() === weekdayShort.toLowerCase()
      );
    },
    [activeMonth, availability.weeklyAvailability]
  );

  const isDayDisabled = useCallback(
    (dayNumber: number) => {
      const dateObj = new Date(
        activeMonth.year,
        activeMonth.monthIndex,
        dayNumber
      );
      if (dateObj.getTime() < todayTimestamp) return true;
      const cfg = getDayConfig(dayNumber);
      if (!cfg) return false;
      return !cfg.enabled || cfg.slots.length === 0;
    },
    [activeMonth, getDayConfig, todayTimestamp]
  );

  const firstEnabledDayInMonth = useMemo(() => {
    for (let d = 1; d <= daysInMonth; d++) {
      if (!isDayDisabled(d)) {
        return d;
      }
    }
    return null;
  }, [daysInMonth, isDayDisabled]);

  const effectiveDay = useMemo(() => {
    if (
      selectedDay !== null &&
      selectedDay >= 1 &&
      selectedDay <= daysInMonth &&
      !isDayDisabled(selectedDay)
    ) {
      return selectedDay;
    }
    return firstEnabledDayInMonth;
  }, [selectedDay, daysInMonth, firstEnabledDayInMonth, isDayDisabled]);

  const daySlots: LiveSlotOption[] = useMemo(() => {
    if (effectiveDay !== null) {
      const cfg = getDayConfig(effectiveDay);
      if (cfg && cfg.slots.length > 0) {
        return cfg.slots;
      }
    }
    return (
      availability.weeklyAvailability.find((d) => d.enabled && d.slots.length > 0)
        ?.slots ||
      FALLBACK_LIVE_AVAILABILITY.weeklyAvailability[0]?.slots ||
      []
    );
  }, [effectiveDay, getDayConfig, availability.weeklyAvailability]);

  const selectedSlot =
    daySlots.find((slot) => slot.gmt8Start === selectedSlotStart) ??
    daySlots[0];

  const formattedSelectedDate = useMemo(() => {
    if (effectiveDay === null) return "No open dates in this month";
    const dateObj = new Date(
      activeMonth.year,
      activeMonth.monthIndex,
      effectiveDay
    );
    const weekday = dateObj.toLocaleDateString("en-US", { weekday: "long" });
    const monthShort = dateObj.toLocaleDateString("en-US", { month: "short" });
    return `${weekday}, ${monthShort} ${effectiveDay}, ${activeMonth.year}`;
  }, [activeMonth, effectiveDay]);

  const formattedSummaryTime = selectedSlot
    ? timezone === "GMT+8"
      ? selectedSlot.gmt8Range
      : selectedSlot.pktRange
    : "Select a slot";

  const isPaused = Boolean(
    availability.vacationMode || availability.acceptingBookings === false
  );

  const canConfirm = !isPaused && effectiveDay !== null && Boolean(selectedSlot);

  const handleConfirmSlot = () => {
    if (!canConfirm || effectiveDay === null || !selectedSlot) return;

    startPaidAction({
      type: "live",
      slug: `session-${activeMonth.year}-${activeMonth.monthIndex + 1}-${effectiveDay}`,
      title: "Live 1-on-1 Mentorship & Stitch Review",
      priceUsd: availability.sessionPriceUSD,
      pricePkr: availability.sessionPricePKR,
      slot: `${formattedSelectedDate} • ${formattedSummaryTime}`,
      slotGMT8: selectedSlot.gmt8Range,
      slotLocal: selectedSlot.pktRange,
      platform,
      note: stitchNote,
    });
  };

  return (
    <div className="bg-[#FAF6F2] border border-[#E5CFC2] rounded-2xl px-2 py-4 sm:p-6 md:p-8 shadow-sm">
      {isPaused && (
        <div className="mb-6 rounded-xl border border-[#EBD7CC] bg-[#F4E7E0] p-4 text-sm text-[#231915]">
          Live 1-on-1 mentorship bookings are temporarily paused while Mimsy updates studio hours. Please check back soon!
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-10 items-start">
        {/* Left Column: Select Date & Platform */}
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <h3 className="font-serif font-bold text-lg text-[#231915]">
              Select Date &amp; Platform
            </h3>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  setMonthCursor((prev) => Math.max(0, prev - 1));
                  setSelectedDay(null);
                }}
                disabled={monthCursor === 0}
                aria-label="Previous month"
                className="w-11 h-11 rounded-lg border border-[#E5D8D0] bg-white flex items-center justify-center text-[#231915] hover:border-[#9E4427] hover:text-[#9E4427] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                <ChevronLeft className="w-4 h-4" aria-hidden="true" />
              </button>
              <span className="px-2 text-sm font-bold text-[#231915] min-w-[126px] text-center">
                {activeMonth.label}
              </span>
              <button
                type="button"
                onClick={() => {
                  setMonthCursor((prev) =>
                    Math.min(availableMonths.length - 1, prev + 1)
                  );
                  setSelectedDay(null);
                }}
                disabled={monthCursor === availableMonths.length - 1}
                aria-label="Next month"
                className="w-11 h-11 rounded-lg border border-[#E5D8D0] bg-white flex items-center justify-center text-[#231915] hover:border-[#9E4427] hover:text-[#9E4427] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                <ChevronRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* 7-Column Calendar Grid */}
          <div className="bg-white border border-[#EFE4DD] rounded-xl px-1.5 py-2.5 sm:p-4">
            <div className="grid grid-cols-7 gap-px sm:gap-1.5 text-center mb-2">
              {WEEKDAYS.map((day) => (
                <span
                  key={day}
                  className="text-xs font-bold uppercase tracking-wider text-[#5E504A] py-1"
                >
                  {day}
                </span>
              ))}
            </div>

            <div
              className="grid grid-cols-7 gap-px sm:gap-1.5"
              role="grid"
              aria-label={activeMonth.label}
            >
              {Array.from({ length: leadingEmptyDays }).map((_, idx) => (
                <span key={`empty-${idx}`} className="min-h-[44px]" aria-hidden="true" />
              ))}

              {Array.from({ length: daysInMonth }, (_, i) => i + 1).map(
                (day) => {
                  const disabled = isDayDisabled(day);
                  const isSelected = !disabled && day === effectiveDay;
                  return (
                    <button
                      key={day}
                      type="button"
                      disabled={disabled}
                      onClick={() => setSelectedDay(day)}
                      aria-pressed={isSelected}
                      aria-label={`${activeMonth.label} ${day}${disabled ? " (Unavailable)" : ""}`}
                      className={`min-w-[44px] min-h-[44px] w-full rounded-md text-xs sm:text-sm transition-colors ${
                        isSelected
                          ? "bg-[#9E4427] text-white font-semibold shadow-sm"
                          : disabled
                            ? "text-[#6A5A53] bg-[#FAF6F2] cursor-not-allowed"
                            : "text-[#231915] hover:bg-[#F4E7E0] font-medium"
                      }`}
                    >
                      {day}
                    </button>
                  );
                }
              )}
            </div>
          </div>

          {/* Bottom Platform Segmented Toggle */}
          <div className="mt-5">
            <p className="text-xs font-bold uppercase tracking-wider text-[#5E504A] mb-2.5">
              Choose Platform:
            </p>
            <div
              role="radiogroup"
              aria-label="Video Call Platform"
              className="bg-[#EFE4DD] p-1 rounded-xl flex gap-1"
            >
              <button
                type="button"
                role="radio"
                aria-checked={platform === "Google Meet"}
                onClick={() => setPlatform("Google Meet")}
                className={`flex-1 min-h-[44px] inline-flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg text-sm transition-all ${
                  platform === "Google Meet"
                    ? "bg-white shadow-sm text-[#231915] font-semibold"
                    : "text-[#5E504A] hover:text-[#231915] font-medium"
                }`}
              >
                <GoogleMeetIcon className="w-4 h-4 text-[#9E4427]" />
                Google Meet
              </button>

              <button
                type="button"
                role="radio"
                aria-checked={platform === "Zoom"}
                onClick={() => setPlatform("Zoom")}
                className={`flex-1 min-h-[44px] inline-flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg text-sm transition-all ${
                  platform === "Zoom"
                    ? "bg-white shadow-sm text-[#231915] font-semibold"
                    : "text-[#5E504A] hover:text-[#231915] font-medium"
                }`}
              >
                <Video className="w-4 h-4 text-[#9E4427]" aria-hidden="true" />
                Zoom
              </button>
            </div>
          </div>
        </div>

        {/* Right Column: Available Time Slots */}
        <div className="flex flex-col justify-between h-full">
          <div>
            <h3 className="font-serif font-bold text-lg text-[#231915]">
              Available Time Slots
            </h3>

            {/* Timezone Sync Indicator + Quick PKT Preview Toggle */}
            <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
              <p className="inline-flex items-center gap-1.5 text-xs text-[#5E504A]">
                <Globe className="w-3.5 h-3.5 text-[#9E4427] shrink-0" aria-hidden="true" />
                {timezone === "GMT+8"
                  ? "Timezone: Asia/Shanghai (GMT+8) • Synced to China/Global time"
                  : "Timezone: Asia/Karachi (PKT / GMT+5) • Synced to Pakistan time"}
              </p>

              <button
                type="button"
                onClick={() =>
                  setTimezone((prev) => (prev === "GMT+8" ? "PKT" : "GMT+8"))
                }
                className="min-h-[44px] text-xs font-bold px-3.5 py-2 rounded-full bg-white border border-[#E5D8D0] text-[#9E4427] hover:border-[#9E4427] transition-colors"
              >
                {timezone === "GMT+8"
                  ? "Preview in PKT (GMT+5)"
                  : "Switch to China (GMT+8)"}
              </button>
            </div>

            {/* Interactive Time Slot Pills Grid */}
            <div
              role="radiogroup"
              aria-label="Available Time Slots"
              className="mt-4 flex flex-wrap gap-2.5"
            >
              {daySlots.map((slot) => {
                const isActive = selectedSlot?.gmt8Start === slot.gmt8Start;
                const displayTime =
                  timezone === "GMT+8" ? slot.gmt8Start : slot.pktStart;
                return (
                  <button
                    key={slot.gmt8Start}
                    type="button"
                    role="radio"
                    aria-checked={isActive}
                    onClick={() => setSelectedSlotStart(slot.gmt8Start)}
                    className={`min-h-[44px] px-4 py-2.5 rounded-xl text-sm transition-colors border ${
                      isActive
                        ? "bg-[#9E4427] border-[#9E4427] text-white font-semibold shadow-sm"
                        : "bg-white border-[#E5D8D0] text-[#231915] hover:border-[#9E4427] hover:text-[#9E4427] font-medium"
                    }`}
                  >
                    {displayTime}
                  </button>
                );
              })}
            </div>

            {/* Dynamic Selection Summary Box */}
            <div className="bg-[#F2DFD5] border border-[#E4C7B9] rounded-xl p-4 mt-5">
              <p className="text-sm font-bold text-[#231915]">
                Selected: {formattedSelectedDate} • {formattedSummaryTime}
              </p>
              <p className="mt-1 text-xs sm:text-sm text-[#5E504A]">
                via {platform} • {availability.sessionDurationMins} mins • $
                {availability.sessionPriceUSD} (PKR{" "}
                {availability.sessionPricePKR.toLocaleString()})
              </p>
            </div>
          </div>

          {/* Optional Topic Input + Primary Action Button */}
          <div className="mt-5 space-y-3">
            <div>
              <label
                htmlFor="live-topic-note"
                className="block text-xs font-bold uppercase tracking-wider text-[#5E504A] mb-1.5"
              >
                Stitch or Pattern Topic (Optional)
              </label>
              <input
                id="live-topic-note"
                type="text"
                value={stitchNote}
                onChange={(e) => setStitchNote(e.target.value)}
                placeholder="e.g., Reviewing amigurumi decreases or sleeve shaping..."
                className="w-full min-h-[44px] bg-white border border-[#E5D8D0] focus:border-[#9E4427] rounded-xl px-3.5 py-2.5 text-sm text-[#231915] placeholder:text-[#7A6B64]"
              />
            </div>

            <button
              type="button"
              disabled={!canConfirm}
              onClick={handleConfirmSlot}
              className="w-full min-h-[48px] bg-[#9E4427] hover:bg-[#85381F] disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold py-3.5 px-6 rounded-xl shadow-sm transition-colors"
            >
              Confirm Slot &amp; Pay
            </button>
            <p className="text-center text-xs text-[#5E504A]">
              Free reschedule up to 12 hours before your call • Includes session recording
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
