"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, Globe, Video } from "lucide-react";
import {
  FALLBACK_LIVE_AVAILABILITY,
  LiveAvailabilityResponse,
  LiveSlotOption,
} from "@/data/liveMentorship";
import { fetchLiveAvailability } from "@/lib/api";
import { bookableSlotsForDate, formatSlotDate } from "@/lib/liveSlots";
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
  const [selectedSlotStart, setSelectedSlotStart] = useState("");
  const [loadState, setLoadState] = useState<"loading" | "ready" | "error">("loading");
  const [now] = useState(() => Date.now());
  const [platform, setPlatform] = useState<PlatformOption>("Google Meet");
  const [timezone, setTimezone] = useState<TimezoneOption>("GMT+8");
  const [stitchNote, setStitchNote] = useState("");

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const res = await fetchLiveAvailability();
      if (cancelled) return;
      if (res.source === "api") {
        setAvailability(res.availability);
        setLoadState("ready");
      } else {
        setLoadState("error");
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

  const slotsForDay = useCallback(
    (dayNumber: number) =>
      bookableSlotsForDate(
        availability,
        activeMonth.year,
        activeMonth.monthIndex,
        dayNumber,
        now
      ),
    [activeMonth, availability, now]
  );

  const isDayDisabled = useCallback(
    (dayNumber: number) => {
      const dateObj = new Date(
        activeMonth.year,
        activeMonth.monthIndex,
        dayNumber
      );
      if (dateObj.getTime() < todayTimestamp) return true;
      return slotsForDay(dayNumber).length === 0;
    },
    [activeMonth, slotsForDay, todayTimestamp]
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

  const daySlots: LiveSlotOption[] = useMemo(
    () => (effectiveDay !== null ? slotsForDay(effectiveDay) : []),
    [effectiveDay, slotsForDay]
  );

  const selectedSlot =
    daySlots.find((slot) => slot.gmt8Start === selectedSlotStart) ??
    daySlots[0];

  const formattedSelectedDate = useMemo(() => {
    if (loadState === "loading") return "Loading available dates…";
    if (loadState === "error") return "Couldn't load available dates";
    if (effectiveDay === null) return "No open dates in this month";
    return formatSlotDate(activeMonth.year, activeMonth.monthIndex, effectiveDay);
  }, [activeMonth, effectiveDay, loadState]);

  const formattedSummaryTime = selectedSlot
    ? timezone === "GMT+8"
      ? selectedSlot.gmt8Range
      : selectedSlot.pktRange
    : "Select a slot";

  const isPaused = Boolean(
    availability.vacationMode || availability.acceptingBookings === false
  );

  const canConfirm =
    loadState === "ready" && !isPaused && effectiveDay !== null && Boolean(selectedSlot);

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
    <div className="bg-white text-[#240A12] rounded-[30px] px-3 py-5 sm:p-6 md:p-8">
      {loadState === "error" && (
        <div role="alert" className="mb-6 rounded-[20px] border border-[#F2DACD] bg-[#FDEDE2] p-4 text-sm text-[#240A12]">
          We couldn&apos;t load Mimsy&apos;s live schedule. Please refresh the page in a moment.
        </div>
      )}
      {isPaused && (
        <div className="mb-6 rounded-[20px] border border-[#F2DACD] bg-[#FDEDE2] p-4 text-sm text-[#240A12]">
          Live 1-on-1 mentorship bookings are temporarily paused while Mimsy updates studio hours. Please check back soon!
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-10 items-start">
        {/* Left Column: Select Date & Platform */}
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <h3 className="m-serif text-[21px] leading-[1.2] text-[#240A12]">
              Pick a day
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
                className="w-11 h-11 rounded-full border border-[#F2DACD] bg-white flex items-center justify-center text-[#240A12] hover:border-[#B5132F] hover:text-[#B5132F] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                <ChevronLeft className="w-4 h-4" aria-hidden="true" />
              </button>
              <span className="px-2 text-sm font-semibold text-[#240A12] min-w-[126px] text-center">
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
                className="w-11 h-11 rounded-full border border-[#F2DACD] bg-white flex items-center justify-center text-[#240A12] hover:border-[#B5132F] hover:text-[#B5132F] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                <ChevronRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* 7-Column Calendar Grid */}
          <div className="px-0 py-1">
            <div className="grid grid-cols-7 gap-px sm:gap-1.5 text-center mb-2">
              {WEEKDAYS.map((day) => (
                <span
                  key={day}
                  className="text-[14px] font-semibold text-[#6B474F] py-1"
                >
                  {day}
                </span>
              ))}
            </div>

            <div
              className="grid grid-cols-7 gap-px sm:gap-1.5"
              role="group"
              aria-label={`Choose a day in ${activeMonth.label}`}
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
                      className={`min-w-[44px] min-h-[44px] w-full rounded-[18px] text-[15px] transition-colors ${
                        isSelected
                          ? "bg-[#B5132F] text-white font-bold"
                          : disabled
                            ? "text-[#6B474F] cursor-not-allowed"
                            : "bg-[#F8CDB5] text-[#240A12] hover:bg-[#F3B999] font-bold"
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
            <p className="text-[14px] font-semibold text-[#6B474F] mb-2.5">
              Platform
            </p>
            <div
              role="radiogroup"
              aria-label="Video Call Platform"
              className="bg-[#FDEDE2] p-1 rounded-full flex gap-1"
            >
              <button
                type="button"
                role="radio"
                aria-checked={platform === "Google Meet"}
                onClick={() => setPlatform("Google Meet")}
                className={`flex-1 min-h-[44px] inline-flex items-center justify-center gap-2 py-2.5 px-3 rounded-full text-[15px] transition-colors ${
                  platform === "Google Meet"
                    ? "bg-[#240A12] text-white font-bold"
                    : "text-[#240A12] hover:text-[#B5132F] font-semibold"
                }`}
              >
                <GoogleMeetIcon className="w-4 h-4" />
                Google Meet
              </button>

              <button
                type="button"
                role="radio"
                aria-checked={platform === "Zoom"}
                onClick={() => setPlatform("Zoom")}
                className={`flex-1 min-h-[44px] inline-flex items-center justify-center gap-2 py-2.5 px-3 rounded-full text-[15px] transition-colors ${
                  platform === "Zoom"
                    ? "bg-[#240A12] text-white font-bold"
                    : "text-[#240A12] hover:text-[#B5132F] font-semibold"
                }`}
              >
                <Video className="w-4 h-4" aria-hidden="true" />
                Zoom
              </button>
            </div>
          </div>
        </div>

        {/* Right Column: Available Time Slots */}
        <div className="flex flex-col justify-between h-full">
          <div>
            <h3 className="m-serif text-[21px] leading-[1.2] text-[#240A12]">
              Pick a time
            </h3>

            {/* Timezone Sync Indicator + Quick PKT Preview Toggle */}
            <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
              <p className="inline-flex items-center gap-1.5 text-[15px] text-[#6B474F]">
                <Globe className="w-3.5 h-3.5 text-[#B5132F] shrink-0" aria-hidden="true" />
                {timezone === "GMT+8"
                  ? "Times in China (GMT+8)"
                  : "Times in Pakistan (PKT, GMT+5)"}
              </p>

              <button
                type="button"
                onClick={() =>
                  setTimezone((prev) => (prev === "GMT+8" ? "PKT" : "GMT+8"))
                }
                className="min-h-[44px] text-[15px] font-bold px-4 py-2 rounded-full bg-white border border-[#F2DACD] text-[#B5132F] hover:border-[#B5132F] transition-colors"
              >
                {timezone === "GMT+8"
                  ? "Show Pakistan time"
                  : "Show China time"}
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
                    className={`min-h-[46px] px-5 py-2.5 rounded-full text-[16px] transition-colors border ${
                      isActive
                        ? "bg-[#B5132F] border-[#B5132F] text-white font-bold"
                        : "bg-white border-[#F2DACD] text-[#240A12] hover:border-[#B5132F] hover:text-[#B5132F] font-medium"
                    }`}
                  >
                    {displayTime}
                  </button>
                );
              })}
            </div>

            {/* Dynamic Selection Summary Box */}
            <div className="bg-[#FDEDE2] rounded-[20px] px-5 py-4 mt-5">
              <p className="text-[16px] font-bold text-[#240A12]">
                {formattedSelectedDate}, {formattedSummaryTime}
              </p>
              <p className="mt-1 text-[15px] text-[#6B474F]">
                {platform}, {availability.sessionDurationMins} minutes, Rs {availability.sessionPricePKR.toLocaleString()} / ${availability.sessionPriceUSD}
              </p>
            </div>
          </div>

          {/* Optional Topic Input + Primary Action Button */}
          <div className="mt-5 space-y-3">
            <div>
              <label
                htmlFor="live-topic-note"
                className="block text-[14px] font-semibold text-[#6B474F] mb-1.5"
              >
                What do you need help with? (optional)
              </label>
              <input
                id="live-topic-note"
                type="text"
                value={stitchNote}
                onChange={(e) => setStitchNote(e.target.value)}
                placeholder="Pattern name and row, or the stitch"
                className="w-full min-h-[48px] bg-white border border-[#D9B5A5] focus:border-[#B5132F] rounded-[20px] px-3.5 py-2.5 text-[16px] text-[#240A12] placeholder:text-[#6B474F]"
              />
            </div>

            <button
              type="button"
              disabled={!canConfirm}
              onClick={handleConfirmSlot}
              className="m-btn m-btn-clay m-btn-lg w-full disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Request this time
            </button>
            <p className="text-center text-[15px] text-[#6B474F]">
              Free to reschedule up to 12 hours before your call. The recording is included.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
