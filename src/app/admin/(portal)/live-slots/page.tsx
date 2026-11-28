"use client";

import React, { useEffect, useState } from "react";
import {
  CheckCircle2,
  Clock,
  Edit3,
  ExternalLink,
  Plus,
  Save,
  Video,
  X,
} from "lucide-react";
import {
  type AdminLiveBookedSession,
  type AdminLiveSettings,
  ALL_WEEKDAYS,
  EMPTY_ADMIN_LIVE_SETTINGS,
} from "@/data/adminLiveSlots";
import {
  addAdminCustomLiveSlotApi,
  fetchAdminLiveSlotsApi,
  updateAdminBookingLinkApi,
  updateAdminLiveSettingsApi,
} from "@/lib/api";

export default function AdminLiveSlotsPage() {
  const [settings, setSettings] = useState<AdminLiveSettings>(
    EMPTY_ADMIN_LIVE_SETTINGS
  );
  const [queue, setQueue] = useState<AdminLiveBookedSession[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Custom slot input UI
  const [showCustomSlotForm, setShowCustomSlotForm] = useState(false);
  const [customPeriod, setCustomPeriod] = useState<
    "morning" | "afternoon" | "evening"
  >("afternoon");
  const [customSlotLabel, setCustomSlotLabel] = useState("05:00 PM - 05:45 PM");

  // Edit per-session link modal
  const [editingBooking, setEditingBooking] =
    useState<AdminLiveBookedSession | null>(null);
  const [customLinkDraft, setCustomLinkDraft] = useState("");
  const [customPasscodeDraft, setCustomPasscodeDraft] = useState("");

  const [isSaving, setIsSaving] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetchAdminLiveSlotsApi()
      .then((res) => {
        if (!active) return;
        if (res.source === "api") {
          setSettings(res.settings);
          setQueue(res.upcomingQueue);
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((curr) => (curr === msg ? null : curr));
    }, 3000);
  };

  const toggleDay = (day: string) => {
    setSettings((prev) => {
      const exists = prev.activeDays.includes(day);
      return {
        ...prev,
        activeDays: exists
          ? prev.activeDays.filter((d) => d !== day)
          : [...prev.activeDays, day],
      };
    });
  };

  const toggleTimeSlot = (
    period: "morning" | "afternoon" | "evening",
    slotLabel: string
  ) => {
    const field =
      period === "morning"
        ? "morningSlotsGMT8"
        : period === "evening"
          ? "eveningSlotsGMT8"
          : "afternoonSlotsGMT8";

    setSettings((prev) => {
      const current = prev[field];
      const next = current.includes(slotLabel)
        ? current.filter((s) => s !== slotLabel)
        : [...current, slotLabel];
      return { ...prev, [field]: next };
    });
  };

  const handleToggleMasterFlag = async (
    flag: "acceptingBookings" | "vacationMode"
  ) => {
    const nextSettings: AdminLiveSettings = {
      ...settings,
      [flag]: !settings[flag],
    };
    setSettings(nextSettings);

    const res = await updateAdminLiveSettingsApi({
      acceptingBookings: nextSettings.acceptingBookings,
      vacationMode: nextSettings.vacationMode,
    });
    if (res.ok && res.source === "api") {
      setSettings(res.settings);
    }

    showToast(
      flag === "vacationMode"
        ? nextSettings.vacationMode
          ? "Vacation Mode enabled — new live bookings paused."
          : "Vacation Mode turned off."
        : nextSettings.acceptingBookings
          ? "Live 1-on-1 bookings active!"
          : "Live bookings paused."
    );
  };

  const handleSaveAvailability = async () => {
    setIsSaving(true);
    const res = await updateAdminLiveSettingsApi(settings);
    setIsSaving(false);

    if (!res.ok) {
      showToast(res.error || "Could not save availability settings.");
      return;
    }
    if (res.source === "api") {
      setSettings(res.settings);
    }
    showToast(
      "Saved weekly China (GMT+8) availability & video platform settings!"
    );
  };

  const handleAddCustomSlot = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = customSlotLabel.trim();
    if (!clean) return;

    const res = await addAdminCustomLiveSlotApi({
      period: customPeriod,
      slotLabel: clean,
    });

    if (res.source === "api") {
      setSettings(res.settings);
    } else {
      const optionsKey =
        customPeriod === "morning"
          ? "morningOptionsGMT8"
          : customPeriod === "evening"
            ? "eveningOptionsGMT8"
            : "afternoonOptionsGMT8";
      const enabledKey =
        customPeriod === "morning"
          ? "morningSlotsGMT8"
          : customPeriod === "evening"
            ? "eveningSlotsGMT8"
            : "afternoonSlotsGMT8";

      setSettings((prev) => ({
        ...prev,
        [optionsKey]: prev[optionsKey].includes(clean)
          ? prev[optionsKey]
          : [...prev[optionsKey], clean],
        [enabledKey]: prev[enabledKey].includes(clean)
          ? prev[enabledKey]
          : [...prev[enabledKey], clean],
      }));
    }

    setShowCustomSlotForm(false);
    showToast(`Added custom 45-min slot "${clean}"!`);
  };

  const openEditLinkModal = (booking: AdminLiveBookedSession) => {
    setEditingBooking(booking);
    setCustomLinkDraft(booking.meetingLink);
    setCustomPasscodeDraft(booking.meetingPasscode || "813740");
  };

  const handleSaveBookingLink = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingBooking || !customLinkDraft.trim()) return;

    const cleanUrl = customLinkDraft.trim();
    const cleanPass = customPasscodeDraft.trim();

    const res = await updateAdminBookingLinkApi(editingBooking.id, {
      meetingLink: cleanUrl,
      meetingPasscode: cleanPass,
    });

    setQueue((prev) =>
      prev.map((item) =>
        item.id === editingBooking.id
          ? res.source === "api"
            ? res.booking
            : {
                ...item,
                meetingLink: cleanUrl,
                meetingPasscode: cleanPass,
              }
          : item
      )
    );
    setEditingBooking(null);
    showToast(`Updated classroom link for ${editingBooking.studentName}.`);
  };

  const isBookingActive = settings.acceptingBookings && !settings.vacationMode;

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#231915]">
          Live Class Slots &amp; Scheduler
        </h1>
        <p className="text-sm text-[#5E504A] mt-1">
          Manage your recurring availability, platform connections, and upcoming
          student appointments.
        </p>
      </div>

      {/* 3.1 Master Timezone Synchronization Bar */}
      <section className="bg-white border border-[#EFE4DD] rounded-2xl p-5 mb-6 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-serif text-lg sm:text-xl font-bold text-[#231915]">
            3.1 Master Timezone Synchronization Bar
          </h2>

          {isBookingActive ? (
            <span className="inline-flex items-center gap-2 rounded-full bg-[#DCE3D6] px-3.5 py-1 text-xs font-semibold text-[#4D5E46]">
              <span className="h-2 w-2 rounded-full bg-[#4D5E46]" />● Active •
              Booking Live Sessions
            </span>
          ) : (
            <span className="inline-flex items-center gap-2 rounded-full bg-[#FEF3C7] px-3.5 py-1 text-xs font-semibold text-[#92400E]">
              <span className="h-2 w-2 rounded-full bg-[#D97706]" />
              Vacation Mode • Bookings Paused
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 mt-3 pt-3 border-t border-[#F4E7E0]">
          <p className="text-xs sm:text-sm text-[#5E504A] flex items-center gap-2">
            <Clock className="w-4 h-4 text-[#C86442] shrink-0" />
            <span>
              Instructor Location &amp; Base Timezone:{" "}
              <strong className="text-[#231915]">
                China (Asia/Shanghai) GMT+8
              </strong>{" "}
              • Synced Auto-Conversion: Pakistan (PKT) GMT+5 &amp; Global Student
              Local Timezones
            </span>
          </p>

          <div className="flex flex-wrap items-center gap-5 text-xs font-semibold text-[#231915]">
            {/* Accepting Bookings Toggle */}
            <label className="inline-flex items-center gap-2.5 cursor-pointer">
              <span>Accepting Live Bookings:</span>
              <button
                type="button"
                role="switch"
                aria-checked={settings.acceptingBookings}
                onClick={() => void handleToggleMasterFlag("acceptingBookings")}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                  settings.acceptingBookings ? "bg-[#4D5E46]" : "bg-[#D5C2B7]"
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                    settings.acceptingBookings ? "translate-x-6" : "translate-x-1"
                  }`}
                />
              </button>
            </label>

            {/* Vacation / Pause Toggle */}
            <label className="inline-flex items-center gap-2.5 cursor-pointer">
              <span>Vacation / Pause Bookings:</span>
              <button
                type="button"
                role="switch"
                aria-checked={settings.vacationMode}
                onClick={() => void handleToggleMasterFlag("vacationMode")}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                  settings.vacationMode ? "bg-[#C86442]" : "bg-[#D5C2B7]"
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                    settings.vacationMode ? "translate-x-6" : "translate-x-1"
                  }`}
                />
              </button>
            </label>
          </div>
        </div>
      </section>

      {/* 2-Column Availability & Video Platform Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-6 items-start">
        {/* Left 7 Columns — 3.2 Weekly Recurring Availability Grid */}
        <section className="lg:col-span-7 bg-white border border-[#EFE4DD] rounded-2xl p-6 shadow-xs space-y-5">
          <div>
            <h2 className="font-serif text-xl font-bold text-[#231915]">
              3.2 Weekly Recurring Availability Grid
            </h2>
            <p className="text-xs sm:text-sm text-[#5E504A] mt-0.5">
              Weekly Recurring Availability Grid (Mon – Sun)
            </p>
          </div>

          {/* 7 Day Toggle Buttons */}
          <div className="grid grid-cols-4 sm:grid-cols-7 gap-2">
            {ALL_WEEKDAYS.map((day) => {
              const active = settings.activeDays.includes(day);
              return (
                <button
                  key={day}
                  type="button"
                  onClick={() => toggleDay(day)}
                  className={`rounded-xl py-2.5 text-xs sm:text-sm border transition-all ${
                    active
                      ? "bg-[#F7E3DC] border-[#C86442] text-[#231915] font-medium"
                      : "bg-[#FAF6F2] border-[#E5D8D0] text-[#7D6C63] hover:border-[#C86442]/45"
                  }`}
                >
                  {day}
                </button>
              );
            })}
          </div>

          {/* Slot Categories & 45-Minute Pills */}
          <div className="space-y-4 pt-1">
            {/* Morning */}
            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wide text-[#5E504A]">
                Morning Slots (09:00 AM – 11:30 AM GMT+8)
              </p>
              <div className="flex flex-wrap gap-2">
                {settings.morningOptionsGMT8.map((slot) => {
                  const enabled = settings.morningSlotsGMT8.includes(slot);
                  return (
                    <button
                      key={slot}
                      type="button"
                      onClick={() => toggleTimeSlot("morning", slot)}
                      className={`rounded-full px-3.5 py-1.5 text-xs font-medium border transition-colors ${
                        enabled
                          ? "bg-[#C86442] border-[#C86442] text-white"
                          : "bg-[#FAF6F2] border-[#E5D8D0] text-[#5E504A] hover:border-[#C86442]/50"
                      }`}
                    >
                      {slot}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Afternoon */}
            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wide text-[#5E504A]">
                Afternoon Slots (02:00 PM – 05:00 PM GMT+8)
              </p>
              <div className="flex flex-wrap gap-2">
                {settings.afternoonOptionsGMT8.map((slot) => {
                  const enabled = settings.afternoonSlotsGMT8.includes(slot);
                  return (
                    <button
                      key={slot}
                      type="button"
                      onClick={() => toggleTimeSlot("afternoon", slot)}
                      className={`rounded-full px-3.5 py-1.5 text-xs font-medium border transition-colors ${
                        enabled
                          ? "bg-[#C86442] border-[#C86442] text-white"
                          : "bg-[#FAF6F2] border-[#E5D8D0] text-[#5E504A] hover:border-[#C86442]/50"
                      }`}
                    >
                      {slot}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Evening */}
            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wide text-[#5E504A]">
                Evening Slots (06:30 PM – 08:30 PM GMT+8)
              </p>
              <div className="flex flex-wrap gap-2">
                {settings.eveningOptionsGMT8.map((slot) => {
                  const enabled = settings.eveningSlotsGMT8.includes(slot);
                  return (
                    <button
                      key={slot}
                      type="button"
                      onClick={() => toggleTimeSlot("evening", slot)}
                      className={`rounded-full px-3.5 py-1.5 text-xs font-medium border transition-colors ${
                        enabled
                          ? "bg-[#C86442] border-[#C86442] text-white"
                          : "bg-[#FAF6F2] border-[#E5D8D0] text-[#5E504A] hover:border-[#C86442]/50"
                      }`}
                    >
                      {slot}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {showCustomSlotForm && (
            <form
              onSubmit={handleAddCustomSlot}
              className="rounded-xl bg-[#FAF6F2] border border-[#E5D8D0] p-3.5 flex flex-wrap items-center gap-2.5"
            >
              <select
                value={customPeriod}
                onChange={(e) =>
                  setCustomPeriod(
                    e.target.value as "morning" | "afternoon" | "evening"
                  )
                }
                className="rounded-lg border border-[#E5D8D0] bg-white px-3 py-2 text-xs text-[#231915]"
              >
                <option value="morning">Morning</option>
                <option value="afternoon">Afternoon</option>
                <option value="evening">Evening</option>
              </select>
              <input
                type="text"
                value={customSlotLabel}
                onChange={(e) => setCustomSlotLabel(e.target.value)}
                placeholder="e.g., 05:00 PM - 05:45 PM"
                className="flex-1 min-w-[160px] rounded-lg border border-[#E5D8D0] bg-white px-3 py-2 text-xs text-[#231915]"
              />
              <button
                type="submit"
                className="rounded-lg bg-[#C86442] text-white px-3.5 py-2 text-xs font-semibold"
              >
                Add Slot
              </button>
              <button
                type="button"
                onClick={() => setShowCustomSlotForm(false)}
                className="rounded-lg border border-[#E5D8D0] bg-white px-3 py-2 text-xs text-[#5E504A]"
              >
                Cancel
              </button>
            </form>
          )}

          {/* Footer Controls */}
          <div className="pt-3 border-t border-[#F4E7E0] flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => setShowCustomSlotForm((prev) => !prev)}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#C86442] bg-white hover:bg-[#FAF6F2] px-4 py-2 text-xs font-semibold text-[#C86442] transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />+ Add Custom 45-Min Slot
            </button>

            <button
              type="button"
              disabled={isSaving}
              onClick={() => void handleSaveAvailability()}
              className="inline-flex items-center gap-2 rounded-full bg-[#C86442] hover:bg-[#B25333] disabled:opacity-60 px-5 py-2.5 text-xs sm:text-sm font-semibold text-white shadow-xs transition-colors"
            >
              <Save className="w-4 h-4" />
              {isSaving ? "Saving..." : "Save Availability"}
            </button>
          </div>
        </section>

        {/* Right 5 Columns — 3.3 Video Platform Integration Settings */}
        <section className="lg:col-span-5 bg-white border border-[#EFE4DD] rounded-2xl p-6 shadow-xs space-y-4">
          <h2 className="font-serif text-xl font-bold text-[#231915]">
            3.3 Video Platform Integration Settings
          </h2>

          {/* Configured Badges & Editable Permanent Room URLs */}
          <div className="space-y-3 rounded-xl bg-[#FAF6F2] border border-[#EFE4DD] p-4">
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-[#231915]">
                  Google Meet Room Link:
                </span>
                <span className="rounded-full bg-[#DCE3D6] px-2.5 py-0.5 font-semibold text-[#4D5E46]">
                  Configured ✓
                </span>
              </div>
              <input
                type="url"
                value={settings.defaultGoogleMeetUrl}
                onChange={(e) =>
                  setSettings((prev) => ({
                    ...prev,
                    defaultGoogleMeetUrl: e.target.value,
                  }))
                }
                aria-label="Default Google Meet room URL"
                className="w-full rounded-lg border border-[#E5D8D0] bg-white px-3 py-2 font-mono text-xs text-[#231915] focus:border-[#C86442] focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-[#231915]">
                  Zoom PMI Link:
                </span>
                <span className="rounded-full bg-[#DCE3D6] px-2.5 py-0.5 font-semibold text-[#4D5E46]">
                  Configured ✓
                </span>
              </div>
              <input
                type="url"
                value={settings.defaultZoomUrl}
                onChange={(e) =>
                  setSettings((prev) => ({
                    ...prev,
                    defaultZoomUrl: e.target.value,
                  }))
                }
                aria-label="Default Zoom PMI URL"
                className="w-full rounded-lg border border-[#E5D8D0] bg-white px-3 py-2 font-mono text-xs text-[#231915] focus:border-[#C86442] focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label
                htmlFor="default-platform-select"
                className="block text-xs font-semibold uppercase tracking-wide text-[#5E504A] mb-1.5"
              >
                Default Platform
              </label>
              <select
                id="default-platform-select"
                value={settings.defaultPlatform}
                onChange={(e) =>
                  setSettings((prev) => ({
                    ...prev,
                    defaultPlatform:
                      e.target.value === "Zoom" ? "Zoom" : "Google Meet",
                  }))
                }
                className="w-full rounded-xl border border-[#E5D8D0] bg-white px-3 py-2.5 text-sm text-[#231915] focus:border-[#C86442] focus:outline-none"
              >
                <option value="Google Meet">Google Meet</option>
                <option value="Zoom">Zoom</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="buffer-minutes-select"
                className="block text-xs font-semibold uppercase tracking-wide text-[#5E504A] mb-1.5"
              >
                Buffer Between Sessions
              </label>
              <select
                id="buffer-minutes-select"
                value={settings.bufferMinutes}
                onChange={(e) =>
                  setSettings((prev) => ({
                    ...prev,
                    bufferMinutes: Number(e.target.value),
                  }))
                }
                className="w-full rounded-xl border border-[#E5D8D0] bg-white px-3 py-2.5 text-sm text-[#231915] focus:border-[#C86442] focus:outline-none"
              >
                <option value={15}>15 Minutes</option>
                <option value={30}>30 Minutes</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3.5">
            <div>
              <label
                htmlFor="hourly-fee-usd"
                className="block text-xs font-semibold uppercase tracking-wide text-[#5E504A] mb-1.5"
              >
                Hourly Coaching Fee (USD)
              </label>
              <input
                id="hourly-fee-usd"
                type="number"
                min={0}
                value={settings.hourlyFeeUSD}
                onChange={(e) =>
                  setSettings((prev) => ({
                    ...prev,
                    hourlyFeeUSD: Number(e.target.value) || 0,
                  }))
                }
                className="w-full rounded-xl border border-[#E5D8D0] bg-white px-3.5 py-2.5 text-sm text-[#231915] focus:border-[#C86442] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="hourly-fee-pkr"
                className="block text-xs font-semibold uppercase tracking-wide text-[#5E504A] mb-1.5"
              >
                Hourly Coaching Fee (PKR)
              </label>
              <input
                id="hourly-fee-pkr"
                type="number"
                min={0}
                value={settings.hourlyFeePKR}
                onChange={(e) =>
                  setSettings((prev) => ({
                    ...prev,
                    hourlyFeePKR: Number(e.target.value) || 0,
                  }))
                }
                className="w-full rounded-xl border border-[#E5D8D0] bg-white px-3.5 py-2.5 text-sm text-[#231915] focus:border-[#C86442] focus:outline-none"
              />
            </div>
          </div>

          <p className="text-xs text-[#5E504A] leading-relaxed bg-[#F4E7E0]/70 border border-[#EBD7CC] rounded-xl p-3">
            Auto-assigns your saved conference link to students as soon as their
            payment receipt is verified.
          </p>
        </section>
      </div>

      {/* 3.4 Upcoming 1-on-1 Booked Sessions Queue */}
      <section className="bg-white border border-[#EFE4DD] rounded-2xl p-6 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-serif text-xl font-bold text-[#231915]">
            3.4 Upcoming 1-on-1 Booked Sessions Queue
          </h2>
          <span className="rounded-full bg-[#F4E7E0] px-3 py-1 text-xs font-semibold text-[#9A4B30]">
            {queue.length} Scheduled
          </span>
        </div>

        <div className="overflow-x-auto rounded-xl border border-[#EFE4DD]">
          <table className="w-full text-left border-collapse min-w-[780px]">
            <thead>
              <tr className="bg-[#F4E7E0] text-[#231915] text-[11px] font-bold uppercase tracking-wider">
                <th className="px-4 py-3">Student</th>
                <th className="px-4 py-3">Crochet Topic / Stitch Issue</th>
                <th className="px-4 py-3">Date &amp; Time (GMT+8 China)</th>
                <th className="px-4 py-3">
                  Student Local Time (PKT / Global)
                </th>
                <th className="px-4 py-3">Platform</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFE4DD] text-xs sm:text-sm">
              {queue.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-4 py-8 text-center text-sm text-[#5E504A]"
                  >
                    {isLoading
                      ? "Loading live 1-on-1 coaching bookings..."
                      : "No upcoming 1-on-1 calls in queue right now."}
                  </td>
                </tr>
              ) : (
                queue.map((item) => (
                  <tr key={item.id} className="hover:bg-[#FAF6F2]/75">
                    <td className="px-4 py-3.5 font-serif font-bold text-[#231915] whitespace-nowrap">
                      {item.studentName}
                    </td>

                    <td className="px-4 py-3.5 font-medium text-[#231915]">
                      {item.topic}
                    </td>

                    <td className="px-4 py-3.5 text-[#5E504A] whitespace-nowrap">
                      {item.dateStr} •{" "}
                      <strong className="text-[#231915]">
                        {item.timeSlotGMT8}
                      </strong>
                    </td>

                    <td className="px-4 py-3.5 text-[#5E504A] whitespace-nowrap">
                      {item.timeSlotStudentLocal}
                    </td>

                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <span className="rounded-full bg-[#DCE3D6] px-2.5 py-0.5 text-[11px] font-semibold text-[#4D5E46]">
                        {item.platform}
                      </span>
                    </td>

                    <td className="px-4 py-3.5 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => openEditLinkModal(item)}
                          aria-label={`Edit meeting link for ${item.studentName}`}
                          className="p-2 rounded-lg border border-[#E5D8D0] bg-white hover:border-[#C86442] text-[#5E504A] hover:text-[#C86442] transition-colors"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>

                        {item.meetingLink ? (
                          <a
                            href={item.meetingLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 rounded-full bg-[#C86442] hover:bg-[#B25333] text-white px-4 py-1.5 text-xs font-semibold transition-colors"
                          >
                            <Video className="w-3.5 h-3.5" />
                            {item.platform === "Zoom"
                              ? "Join Zoom Call"
                              : "Start Google Meet"}
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        ) : (
                          <button
                            type="button"
                            onClick={() => openEditLinkModal(item)}
                            className="inline-flex items-center gap-1.5 rounded-full border border-[#DFC7BA] bg-white hover:border-[#C86442] text-[#C86442] px-4 py-1.5 text-xs font-semibold transition-colors"
                          >
                            <Video className="w-3.5 h-3.5" />
                            Add Meeting Link
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Edit Custom Link Modal */}
      {editingBooking && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#231915]/55 backdrop-blur-xs p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="edit-live-link-title"
        >
          <form
            onSubmit={handleSaveBookingLink}
            className="w-full max-w-md rounded-3xl bg-[#FAF6F2] border border-[#E6D6CC] shadow-2xl overflow-hidden"
          >
            <div className="flex items-center justify-between px-6 py-4 bg-[#F4E7E0] border-b border-[#E6D6CC]">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#9A4B30]">
                  Custom Session Link Override
                </p>
                <h3
                  id="edit-live-link-title"
                  className="font-serif text-lg font-bold text-[#231915]"
                >
                  {editingBooking.studentName}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setEditingBooking(null)}
                className="p-1.5 rounded-full text-[#5E504A] hover:bg-[#E6D6CC]/60"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              <div>
                <label
                  htmlFor="custom-session-url"
                  className="block text-xs font-semibold uppercase tracking-wide text-[#5E504A] mb-1.5"
                >
                  Meeting URL ({editingBooking.platform})
                </label>
                <input
                  id="custom-session-url"
                  type="url"
                  required
                  value={customLinkDraft}
                  onChange={(e) => setCustomLinkDraft(e.target.value)}
                  className="w-full rounded-xl border border-[#E5D8D0] bg-white px-3.5 py-2.5 font-mono text-xs text-[#231915]"
                />
              </div>

              <div>
                <label
                  htmlFor="custom-session-passcode"
                  className="block text-xs font-semibold uppercase tracking-wide text-[#5E504A] mb-1.5"
                >
                  Passcode
                </label>
                <input
                  id="custom-session-passcode"
                  type="text"
                  value={customPasscodeDraft}
                  onChange={(e) => setCustomPasscodeDraft(e.target.value)}
                  className="w-full rounded-xl border border-[#E5D8D0] bg-white px-3.5 py-2.5 font-mono text-xs text-[#231915]"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingBooking(null)}
                  className="rounded-full border border-[#DFC7BA] px-4 py-2 text-xs font-semibold text-[#5E504A]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-full bg-[#C86442] hover:bg-[#B25333] text-white px-5 py-2 text-xs font-semibold"
                >
                  Save Session Link
                </button>
              </div>
            </div>
          </form>
        </div>
      )}

      {/* Toast Feedback */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 bg-white border border-[#DCE3D6] rounded-2xl px-4 py-3 shadow-xl flex items-center gap-3 max-w-sm"
        >
          <CheckCircle2
            className="w-5 h-5 text-[#4D5E46] shrink-0"
            aria-hidden="true"
          />
          <p className="text-xs sm:text-sm font-semibold text-[#231915]">
            {toastMessage}
          </p>
          <button
            type="button"
            onClick={() => setToastMessage(null)}
            aria-label="Close notification"
            className="p-1 text-[#5E504A] hover:text-[#231915]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
}
