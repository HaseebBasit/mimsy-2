"use client";

import { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, Globe, Video } from "lucide-react";
import {
  formatSlotTime,
  LIVE_TIME_SLOTS,
  SESSION_DURATION_LABEL,
  SESSION_PRICE_PKR,
  SESSION_PRICE_USD,
} from "@/data/courses";
import { useAuth } from "@/context/AuthContext";

type PlatformOption = "Google Meet" | "Zoom";
type TimezoneOption = "GMT+8" | "PKT";

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

const AVAILABLE_MONTHS = [
  { year: 2026, monthIndex: 10, label: "November 2026" },
  { year: 2026, monthIndex: 11, label: "December 2026" },
  { year: 2027, monthIndex: 0, label: "January 2027" },
  { year: 2027, monthIndex: 1, label: "February 2027" },
];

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
  const [monthCursor, setMonthCursor] = useState(1); // December 2026
  const [selectedDay, setSelectedDay] = useState(17);
  const [selectedSlotId, setSelectedSlotId] = useState("1430"); // 02:30 PM
  const [platform, setPlatform] = useState<PlatformOption>("Google Meet");
  const [timezone, setTimezone] = useState<TimezoneOption>("GMT+8");
  const [stitchNote, setStitchNote] = useState("");

  const activeMonth = AVAILABLE_MONTHS[monthCursor];

  const { leadingEmptyDays, daysInMonth } = useMemo(() => {
    const firstDay = new Date(activeMonth.year, activeMonth.monthIndex, 1).getDay();
    const totalDays = new Date(activeMonth.year, activeMonth.monthIndex + 1, 0).getDate();
    return { leadingEmptyDays: firstDay, daysInMonth: totalDays };
  }, [activeMonth]);

  const clampedDay = Math.min(selectedDay, daysInMonth);

  const selectedSlot =
    LIVE_TIME_SLOTS.find((slot) => slot.id === selectedSlotId) ?? LIVE_TIME_SLOTS[3];

  const formattedSelectedDate = useMemo(() => {
    const dateObj = new Date(activeMonth.year, activeMonth.monthIndex, clampedDay);
    const weekday = dateObj.toLocaleDateString("en-US", { weekday: "long" });
    const monthShort = dateObj.toLocaleDateString("en-US", { month: "short" });
    return `${weekday}, ${monthShort} ${clampedDay}, ${activeMonth.year}`;
  }, [activeMonth, clampedDay]);

  const formattedSummaryTime = formatSlotTime(selectedSlot, timezone, true);

  const handleConfirmSlot = () => {
    startPaidAction({
      type: "live",
      slug: `session-${activeMonth.year}-${activeMonth.monthIndex + 1}-${clampedDay}`,
      title: "Live 1-on-1 Mentorship & Stitch Review",
      priceUsd: SESSION_PRICE_USD,
      pricePkr: SESSION_PRICE_PKR,
      slot: `${formattedSelectedDate} • ${formattedSummaryTime} (${timezone})`,
      platform,
      note: stitchNote,
    });
  };

  return (
    <div className="bg-[#FAF6F2] border border-[#E5CFC2] rounded-2xl p-6 md:p-8 shadow-sm">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-10 items-start">
          {/* Left Column: Select Date & Platform */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-serif font-bold text-lg text-[#231915]">
                Select Date &amp; Platform
              </h3>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setMonthCursor((prev) => Math.max(0, prev - 1))}
                  disabled={monthCursor === 0}
                  aria-label="Previous month"
                  className="w-8 h-8 rounded-lg border border-[#E5D8D0] bg-white flex items-center justify-center text-[#231915] hover:border-[#C86442] hover:text-[#C86442] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                >
                  <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                </button>
                <span className="px-2.5 text-sm font-bold text-[#231915] min-w-[126px] text-center">
                  {activeMonth.label}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setMonthCursor((prev) => Math.min(AVAILABLE_MONTHS.length - 1, prev + 1))
                  }
                  disabled={monthCursor === AVAILABLE_MONTHS.length - 1}
                  aria-label="Next month"
                  className="w-8 h-8 rounded-lg border border-[#E5D8D0] bg-white flex items-center justify-center text-[#231915] hover:border-[#C86442] hover:text-[#C86442] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                >
                  <ChevronRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* 7-Column Calendar Grid */}
            <div className="bg-white border border-[#EFE4DD] rounded-xl p-4">
              <div className="grid grid-cols-7 gap-1 text-center mb-2">
                {WEEKDAYS.map((day) => (
                  <span
                    key={day}
                    className="text-[11px] font-bold uppercase tracking-wider text-[#5E504A] py-1"
                  >
                    {day}
                  </span>
                ))}
              </div>

              <div className="grid grid-cols-7 gap-1.5" role="grid" aria-label={activeMonth.label}>
                {Array.from({ length: leadingEmptyDays }).map((_, idx) => (
                  <span key={`empty-${idx}`} className="h-9" aria-hidden="true" />
                ))}

                {Array.from({ length: daysInMonth }, (_, i) => i + 1).map((day) => {
                  const isSelected = day === clampedDay;
                  return (
                    <button
                      key={day}
                      type="button"
                      onClick={() => setSelectedDay(day)}
                      aria-pressed={isSelected}
                      aria-label={`${activeMonth.label} ${day}`}
                      className={`h-9 rounded-md text-sm transition-colors ${
                        isSelected
                          ? "bg-[#C86442] text-white font-semibold shadow-sm"
                          : "text-[#231915] hover:bg-[#F4E7E0] font-medium"
                      }`}
                    >
                      {day}
                    </button>
                  );
                })}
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
                  className={`flex-1 inline-flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg text-sm transition-all ${
                    platform === "Google Meet"
                      ? "bg-white shadow-sm text-[#231915] font-semibold"
                      : "text-[#5E504A] hover:text-[#231915] font-medium"
                  }`}
                >
                  <GoogleMeetIcon className="w-4 h-4 text-[#C86442]" />
                  Google Meet
                </button>

                <button
                  type="button"
                  role="radio"
                  aria-checked={platform === "Zoom"}
                  onClick={() => setPlatform("Zoom")}
                  className={`flex-1 inline-flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg text-sm transition-all ${
                    platform === "Zoom"
                      ? "bg-white shadow-sm text-[#231915] font-semibold"
                      : "text-[#5E504A] hover:text-[#231915] font-medium"
                  }`}
                >
                  <Video className="w-4 h-4 text-[#C86442]" aria-hidden="true" />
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
                  <Globe className="w-3.5 h-3.5 text-[#C86442] shrink-0" aria-hidden="true" />
                  {timezone === "GMT+8"
                    ? "Timezone: Asia/Shanghai (GMT+8) • Synced to China/Global time"
                    : "Timezone: Asia/Karachi (PKT / GMT+5) • Synced to Pakistan time"}
                </p>

                <button
                  type="button"
                  onClick={() => setTimezone((prev) => (prev === "GMT+8" ? "PKT" : "GMT+8"))}
                  className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-white border border-[#E5D8D0] text-[#C86442] hover:border-[#C86442] transition-colors"
                >
                  {timezone === "GMT+8" ? "Preview in PKT (GMT+5)" : "Switch to China (GMT+8)"}
                </button>
              </div>

              {/* Interactive Time Slot Pills Grid */}
              <div
                role="radiogroup"
                aria-label="Available Time Slots"
                className="mt-4 flex flex-wrap gap-2.5"
              >
                {LIVE_TIME_SLOTS.map((slot) => {
                  const isActive = slot.id === selectedSlot.id;
                  const displayTime = formatSlotTime(slot, timezone, false);
                  return (
                    <button
                      key={slot.id}
                      type="button"
                      role="radio"
                      aria-checked={isActive}
                      onClick={() => setSelectedSlotId(slot.id)}
                      className={`px-4 py-2.5 rounded-xl text-sm transition-colors border ${
                        isActive
                          ? "bg-[#C86442] border-[#C86442] text-white font-semibold shadow-sm"
                          : "bg-white border-[#E5D8D0] text-[#231915] hover:border-[#C86442] hover:text-[#C86442] font-medium"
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
                  {timezone === "PKT" ? " (PKT)" : ""}
                </p>
                <p className="mt-1 text-xs sm:text-sm text-[#5E504A]">
                  via {platform} • {SESSION_DURATION_LABEL} • ${SESSION_PRICE_USD} (PKR{" "}
                  {SESSION_PRICE_PKR.toLocaleString()})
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
                  className="w-full bg-white border border-[#E5D8D0] focus:border-[#C86442] focus:outline-none rounded-xl px-3.5 py-2.5 text-sm text-[#231915] placeholder:text-[#8A7B74]"
                />
              </div>

              <button
                type="button"
                onClick={handleConfirmSlot}
                className="w-full bg-[#C86442] hover:bg-[#B25333] text-white font-semibold py-3.5 px-6 rounded-xl shadow-sm transition-colors"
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
