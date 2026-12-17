"use client";

import React, { useEffect, useState } from "react";
import {
  CheckCircle2,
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
import { formatSlotDate, parseTimeLabel, slotStartMs } from "@/lib/liveSlots";
import { useDialogA11y } from "@/lib/useDialogA11y";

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
  const editingBookingDialogRef = useDialogA11y<HTMLFormElement>(Boolean(editingBooking), () =>
    setEditingBooking(null)
  );
  const [customLinkDraft, setCustomLinkDraft] = useState("");
  const [customPasscodeDraft, setCustomPasscodeDraft] = useState("");

  const [isSaving, setIsSaving] = useState(false);
  const [weekOffset, setWeekOffset] = useState(0);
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

    if (!res.ok) {
      showToast("Could not save custom slot. Please try again.");
      return;
    }
    setSettings(res.settings);

    setShowCustomSlotForm(false);
    showToast(`Added custom 45-min slot "${clean}"!`);
  };

  const openEditLinkModal = (booking: AdminLiveBookedSession) => {
    setEditingBooking(booking);
    setCustomLinkDraft(booking.meetingLink);
    setCustomPasscodeDraft(booking.meetingPasscode || "");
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

    if (!res.ok) {
      showToast("Could not update classroom link. Please try again.");
      return;
    }

    setQueue((prev) =>
      prev.map((item) => (item.id === editingBooking.id ? res.booking : item))
    );
    setEditingBooking(null);
    showToast(`Updated classroom link for ${editingBooking.studentName}.`);
  };

  const isBookingActive = settings.acceptingBookings && !settings.vacationMode;

  const field = "w-full min-h-[48px] rounded border border-[#CDB8AC] bg-white px-4 text-base focus:border-[#B54E30] focus-visible:outline-none";
  const label = "block text-[13px] font-semibold mb-[7px]";
  const card = "bg-white border border-[#EADCD2] rounded-[10px] p-[clamp(20px,2.4vw,28px)] flex flex-col gap-5";
  const periods = [
    { key: "morning" as const, name: "Morning", options: settings.morningOptionsGMT8, picked: settings.morningSlotsGMT8 },
    { key: "afternoon" as const, name: "Afternoon", options: settings.afternoonOptionsGMT8, picked: settings.afternoonSlotsGMT8 },
    { key: "evening" as const, name: "Evening", options: settings.eveningOptionsGMT8, picked: settings.eveningSlotsGMT8 },
  ];
  const statusCls: Record<AdminLiveBookedSession["status"], [string, string]> = {
    confirmed: ["bg-[#E5EDE1] text-[#4E6248]", "Confirmed"],
    pending_verification: ["bg-[#FBF4EE] text-[#7E3118]", "Pending"],
    completed: ["bg-[#EADCD2] text-[#261A17]", "Done"],
    rejected: ["bg-[#FBE9E4] text-[#8A2E17]", "Rejected"],
  };
  const g8Now = new Date(Date.now() + 8 * 3600 * 1000);
  const mondayOffset = (g8Now.getUTCDay() + 6) % 7;
  const weekStart = new Date(Date.UTC(g8Now.getUTCFullYear(), g8Now.getUTCMonth(), g8Now.getUTCDate() - mondayOffset + weekOffset * 7));
  const allPicked = [...settings.morningSlotsGMT8, ...settings.afternoonSlotsGMT8, ...settings.eveningSlotsGMT8];
  const weekDays = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(weekStart.getTime() + i * 86400000);
    const y = d.getUTCFullYear(), m = d.getUTCMonth(), day = d.getUTCDate();
    const short = ALL_WEEKDAYS[i];
    const dateStr = formatSlotDate(y, m, day);
    const booked = queue.filter((q) => q.dateStr === dateStr && q.status !== "rejected");
    const slots = Array.from(new Set([...(settings.activeDays.includes(short) ? allPicked : []), ...booked.map((b) => b.timeSlotGMT8)]))
      .sort((a, b) => (parseTimeLabel(a) ?? 0) - (parseTimeLabel(b) ?? 0));
    const cells = slots.map((slot) => {
      const b = booked.find((q) => q.timeSlotGMT8 === slot);
      const start = slotStartMs(y, m, day, slot.split(" - ")[0]);
      const past = start !== null && start < Date.now();
      return { slot, student: b?.studentName ?? "", state: past || b?.status === "completed" ? "done" : b ? "booked" : "open" };
    });
    return { key: dateStr, short, date: day, isToday: weekOffset === 0 && i === mondayOffset, cells };
  });
  const fmtShort = (d: Date) => d.toLocaleDateString("en-GB", { day: "numeric", month: "long", timeZone: "UTC" });
  const weekLabel = `${fmtShort(weekStart).split(" ")[0]} to ${fmtShort(new Date(weekStart.getTime() + 6 * 86400000))}`;
  const Switch = ({ id, on, onToggle, title, sub }: { id: string; on: boolean; onToggle: () => void; title: string; sub: string }) => (
    <div className="flex items-center justify-between gap-4 py-3 border-b-2 border-dashed border-[#EADCD2] last:border-b-0">
      <div><label htmlFor={id} className="text-[16px] font-semibold cursor-pointer">{title}</label><p className="m-0 text-[14px] text-[#6E5B53]">{sub}</p></div>
      <button id={id} type="button" role="switch" aria-checked={on} onClick={onToggle} className={`relative w-[52px] h-[30px] rounded-full flex-none transition-colors ${on ? "bg-[#B54E30]" : "bg-[#CDB8AC]"}`}>
        <span className={`absolute top-[3px] w-6 h-6 rounded-full bg-white transition-[left] ${on ? "left-[25px]" : "left-[3px]"}`} />
      </button>
    </div>
  );

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="m-h2">Live slots</h1>
          <p className="m-0 mt-1 text-base text-[#6E5B53]">All times in China time (GMT+8). Students see their own.</p>
        </div>
        <button type="button" onClick={() => setShowCustomSlotForm(true)} className="m-btn m-btn-clay"><Plus className="w-4 h-4" aria-hidden="true" />Add slot</button>
      </div>

      {!isBookingActive && (
        <p role="status" className="m-0 rounded-lg bg-[#F8CDB5] px-5 py-4 text-[15px] font-semibold">{settings.vacationMode ? "Vacation pause is on. Students cannot see any open times." : "Bookings are off. Students cannot request new times."}</p>
      )}

      <section className={card} aria-label="This week">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="m-h3">{weekLabel}</h2>
          <div className="flex gap-2">
            <button type="button" onClick={() => setWeekOffset((w) => w - 1)} className="m-btn m-btn-sm bg-[#FBF4EE] border-[#FBF4EE]">Previous</button>
            <button type="button" onClick={() => setWeekOffset(0)} disabled={weekOffset === 0} className="m-btn m-btn-sm bg-[#FBF4EE] border-[#FBF4EE] disabled:opacity-50">This week</button>
            <button type="button" onClick={() => setWeekOffset((w) => w + 1)} className="m-btn m-btn-sm bg-[#FBF4EE] border-[#FBF4EE]">Next</button>
          </div>
        </div>
        <div className="overflow-x-auto">
          <div className="grid grid-cols-7 gap-2 min-w-[760px]">
            {weekDays.map((day) => (
              <div key={day.key} className="flex flex-col gap-2">
                <div className={`rounded-md py-2 text-center text-[14px] font-semibold ${day.isToday ? "bg-[#3A241D] text-white" : "bg-[#FBF4EE]"}`}>{day.short}<span className="block text-[18px] m-serif font-normal">{day.date}</span></div>
                {day.cells.length === 0 && <span className="rounded-md border-2 border-dashed border-[#EADCD2] py-3 text-center text-[13px] text-[#6E5B53]">Closed</span>}
                {day.cells.map((c) => (
                  <div key={c.slot} className={`rounded-md px-2 py-2 text-[13px] leading-[1.35] ${c.state === "booked" ? "bg-[#B54E30] text-white" : c.state === "done" ? "bg-[#EADCD2] text-[#6E5B53]" : "bg-[#F8CDB5]"}`}>
                    <span className="block font-semibold">{c.slot.split(" - ")[0]}</span>
                    {c.state === "booked" ? c.student : c.state === "done" ? (c.student ? `Done, ${c.student}` : "Finished") : "Open"}
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
        <div className="flex flex-wrap gap-4 text-[14px] text-[#6E5B53]">
          <span className="flex items-center gap-2"><span className="w-3 h-3 rounded bg-[#F8CDB5]" />Open</span>
          <span className="flex items-center gap-2"><span className="w-3 h-3 rounded bg-[#B54E30]" />Booked</span>
          <span className="flex items-center gap-2"><span className="w-3 h-3 rounded bg-[#EADCD2]" />Finished</span>
          <span>Times in China (GMT+8)</span>
        </div>
      </section>

      <div className="flex flex-wrap gap-6 items-start">
        <section className={`${card} flex-[1.6_1_560px] min-w-0`} aria-busy={isLoading}>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="m-h3">Weekly times</h2>
            <span className="text-[14px] text-[#6E5B53]">Tap a day to open or close it, then pick its times.</span>
          </div>
          <div className="grid grid-cols-7 gap-2">
            {ALL_WEEKDAYS.map((d) => {
              const on = settings.activeDays.includes(d);
              return (
                <button key={d} type="button" aria-pressed={on} onClick={() => toggleDay(d)} className={`min-h-[56px] rounded-md text-[15px] font-semibold border ${on ? "bg-[#3A241D] text-white border-[#3A241D]" : "bg-[#FBF4EE] text-[#6E5B53] border-[#EADCD2]"}`}>
                  {d}<span className="block text-[12px] font-normal">{on ? "Open" : "Closed"}</span>
                </button>
              );
            })}
          </div>
          {periods.map((per) => (
            <div key={per.key} className="flex flex-col gap-2">
              <h3 className="m-0 text-[15px] font-semibold">{per.name}</h3>
              <div className="flex flex-wrap gap-2">
                {per.options.length === 0 && <span className="text-[14px] text-[#6E5B53]">No times yet.</span>}
                {per.options.map((opt) => {
                  const on = per.picked.includes(opt);
                  return (
                    <button key={opt} type="button" aria-pressed={on} onClick={() => toggleTimeSlot(per.key, opt)} className={`min-h-[44px] px-4 rounded-full text-[14px] font-semibold border ${on ? "bg-[#F8CDB5] border-[#B54E30] text-[#261A17]" : "bg-white border-[#EADCD2] text-[#6E5B53]"}`}>
                      {on && <CheckCircle2 className="inline w-4 h-4 mr-1 -mt-0.5 text-[#B54E30]" aria-hidden="true" />}{opt}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
          <div className="flex flex-wrap items-center gap-4 pt-2">
            <button type="button" disabled={isSaving} onClick={() => void handleSaveAvailability()} className="m-btn m-btn-clay disabled:opacity-60"><Save className="w-4 h-4" aria-hidden="true" />{isSaving ? "Saving..." : "Save weekly times"}</button>
            <span className="flex items-center gap-2 text-[14px] text-[#6E5B53]"><span className="w-3 h-3 rounded-full bg-[#F8CDB5] border border-[#B54E30]" />Open</span>
            <span className="flex items-center gap-2 text-[14px] text-[#6E5B53]"><span className="w-3 h-3 rounded-full bg-white border border-[#EADCD2]" />Not offered</span>
          </div>
        </section>

        <div className="flex-[1_1_340px] min-w-0 flex flex-col gap-6">
          <section className={card}>
            <h2 className="m-h3">Availability</h2>
            <div>
              <Switch id="sw-accept" on={settings.acceptingBookings} onToggle={() => void handleToggleMasterFlag("acceptingBookings")} title="Accept bookings" sub="Students can request open times" />
              <Switch id="sw-vacation" on={settings.vacationMode} onToggle={() => void handleToggleMasterFlag("vacationMode")} title="Vacation pause" sub="Hides every open slot until you turn it off" />
            </div>
          </section>

          {showCustomSlotForm && (
            <form onSubmit={handleAddCustomSlot} className={`${card} m-reveal`}>
              <div className="flex items-center justify-between gap-3">
                <h2 className="m-h3">Add a slot</h2>
                <button type="button" onClick={() => setShowCustomSlotForm(false)} aria-label="Close" className="w-10 h-10 rounded-full flex items-center justify-center text-[#6E5B53]"><X className="w-5 h-5" aria-hidden="true" /></button>
              </div>
              <div>
                <label htmlFor="slot-period" className={label}>Part of the day</label>
                <select id="slot-period" value={customPeriod} onChange={(e) => setCustomPeriod(e.target.value as "morning" | "afternoon" | "evening")} className={field}>
                  <option value="morning">Morning</option><option value="afternoon">Afternoon</option><option value="evening">Evening</option>
                </select>
              </div>
              <div>
                <label htmlFor="slot-label" className={label}>Time</label>
                <input id="slot-label" value={customSlotLabel} onChange={(e) => setCustomSlotLabel(e.target.value)} placeholder="05:00 PM - 05:45 PM" className={field} />
              </div>
              <div><button type="submit" className="m-btn m-btn-outline">Save slot</button></div>
            </form>
          )}
        </div>
      </div>

      <section className="flex flex-col gap-4">
        <h2 className="m-h3">Booked sessions</h2>
        <div className="overflow-x-auto rounded-lg border border-[#EADCD2] bg-white">
          <table className="w-full min-w-[820px] border-collapse text-left text-[15px]">
            <thead><tr className="bg-[#FBF4EE]">{["When", "Student and their local time", "Platform", "Link", "Status", ""].map((h, i) => (<th key={i} scope="col" className="px-4 py-3 font-semibold">{h}</th>))}</tr></thead>
            <tbody>
              {queue.length === 0 ? (
                <tr><td colSpan={6} className="px-4 py-8 text-center text-[#6E5B53]">{isLoading ? "Loading sessions..." : "No sessions booked yet."}</td></tr>
              ) : queue.map((q) => (
                <tr key={q.id} className="border-t border-dashed border-[#EADCD2]">
                  <td className="px-4 py-3"><span className="block font-semibold">{q.dateStr}</span><span className="block text-[14px] text-[#6E5B53]">{q.timeSlotGMT8}</span></td>
                  <td className="px-4 py-3"><span className="block font-semibold">{q.studentName}</span><span className="block text-[14px] text-[#6E5B53]">{q.timeSlotStudentLocal}</span></td>
                  <td className="px-4 py-3"><span className="inline-flex items-center gap-1.5"><Video className="w-4 h-4 text-[#B54E30]" aria-hidden="true" />{q.platform}</span></td>
                  <td className="px-4 py-3 max-w-[220px]">{q.meetingLink ? <a href={q.meetingLink} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 font-semibold text-[#B54E30] truncate max-w-full">Open<ExternalLink className="w-3.5 h-3.5" aria-hidden="true" /></a> : <span className="text-[#6E5B53]">Not set</span>}{q.meetingPasscode && <span className="block text-[13px] text-[#6E5B53]">Passcode {q.meetingPasscode}</span>}</td>
                  <td className="px-4 py-3"><span className={`m-tag ${statusCls[q.status][0]}`}>{statusCls[q.status][1]}</span></td>
                  <td className="px-4 py-3 text-right"><button type="button" onClick={() => openEditLinkModal(q)} aria-label={`Edit link for ${q.studentName}`} className="w-10 h-10 rounded border border-[#EADCD2] inline-flex items-center justify-center text-[#B54E30]"><Edit3 className="w-4 h-4" aria-hidden="true" /></button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className={card}>
        <h2 className="m-h3">Session defaults</h2>
        <div className="grid gap-5" style={{ gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,260px),1fr))" }}>
          <div><label htmlFor="d-meet" className={label}>Google Meet link</label><input id="d-meet" value={settings.defaultGoogleMeetUrl} onChange={(e) => setSettings((p) => ({ ...p, defaultGoogleMeetUrl: e.target.value }))} placeholder="Paste your Meet link" className={field} /></div>
          <div><label htmlFor="d-zoom" className={label}>Zoom link</label><input id="d-zoom" value={settings.defaultZoomUrl} onChange={(e) => setSettings((p) => ({ ...p, defaultZoomUrl: e.target.value }))} placeholder="Paste your Zoom link" className={field} /></div>
          <div><label htmlFor="d-zpass" className={label}>Zoom passcode</label><input id="d-zpass" value={settings.defaultZoomPasscode} onChange={(e) => setSettings((p) => ({ ...p, defaultZoomPasscode: e.target.value }))} className={field} /></div>
          <div>
            <label htmlFor="d-plat" className={label}>Default platform</label>
            <select id="d-plat" value={settings.defaultPlatform} onChange={(e) => setSettings((p) => ({ ...p, defaultPlatform: e.target.value as "Google Meet" | "Zoom" }))} className={field}><option>Google Meet</option><option>Zoom</option></select>
          </div>
          <div>
            <label htmlFor="d-gap" className={label}>Gap between sessions</label>
            <select id="d-gap" value={settings.bufferMinutes} onChange={(e) => setSettings((p) => ({ ...p, bufferMinutes: Number(e.target.value) }))} className={field}>{[0, 15, 30, 60].map((m) => (<option key={m} value={m}>{m} minutes</option>))}</select>
          </div>
          <div><label htmlFor="d-pkr" className={label}>Fee in PKR</label><input id="d-pkr" type="number" min={0} value={settings.hourlyFeePKR} onChange={(e) => setSettings((p) => ({ ...p, hourlyFeePKR: Number(e.target.value) }))} className={field} /></div>
          <div><label htmlFor="d-usd" className={label}>Fee in USD</label><input id="d-usd" type="number" min={0} value={settings.hourlyFeeUSD} onChange={(e) => setSettings((p) => ({ ...p, hourlyFeeUSD: Number(e.target.value) }))} className={field} /></div>
        </div>
        <div><button type="button" disabled={isSaving} onClick={() => void handleSaveAvailability()} className="m-btn m-btn-outline disabled:opacity-60">{isSaving ? "Saving..." : "Save defaults"}</button></div>
      </section>

      {/* Edit Custom Link Modal */}
      {editingBooking && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#261A17]/55 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="edit-live-link-title"
        >
          <form ref={editingBookingDialogRef} tabIndex={-1}
            onSubmit={handleSaveBookingLink}
            className="m-reveal outline-none w-full max-w-md rounded-[10px] bg-white shadow-[0_30px_80px_rgba(38,26,23,.35)] overflow-hidden"
          >
            <div className="flex items-center justify-between px-6 py-4 bg-[#FBF4EE] border-b border-[#E6D6CC]">
              <div>
                <p className="text-[11px] font-semibold text-[#9A4B30]">
                  Custom Session Link Override
                </p>
                <h3
                  id="edit-live-link-title"
                  className="m-serif text-[22px] leading-[1.25] text-[#261A17]"
                >
                  {editingBooking.studentName}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setEditingBooking(null)}
                className="p-1.5 rounded-full text-[#6E5B53] hover:bg-[#E6D6CC]/60"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              <div>
                <label
                  htmlFor="custom-session-url"
                  className="block text-xs font-semibold uppercase tracking-wide text-[#6E5B53] mb-1.5"
                >
                  Meeting URL ({editingBooking.platform})
                </label>
                <input
                  id="custom-session-url"
                  type="url"
                  required
                  value={customLinkDraft}
                  onChange={(e) => setCustomLinkDraft(e.target.value)}
                  className="w-full rounded-md border border-[#EADCD2] bg-white px-3.5 py-2.5 font-mono text-xs text-[#261A17]"
                />
              </div>

              <div>
                <label
                  htmlFor="custom-session-passcode"
                  className="block text-xs font-semibold uppercase tracking-wide text-[#6E5B53] mb-1.5"
                >
                  Passcode
                </label>
                <input
                  id="custom-session-passcode"
                  type="text"
                  value={customPasscodeDraft}
                  onChange={(e) => setCustomPasscodeDraft(e.target.value)}
                  className="w-full rounded-md border border-[#EADCD2] bg-white px-3.5 py-2.5 font-mono text-xs text-[#261A17]"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingBooking(null)}
                  className="rounded-full border border-[#DFC7BA] px-4 py-2 text-xs font-semibold text-[#6E5B53]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-full bg-[#B54E30] hover:bg-[#7E3118] text-white px-5 py-2 text-xs font-semibold"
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
          className="fixed bottom-5 right-5 z-50 bg-white border border-[#E5EDE1] rounded-[10px] px-4 py-3 shadow-xl flex items-center gap-3 max-w-sm"
        >
          <CheckCircle2
            className="w-5 h-5 text-[#4E6248] shrink-0"
            aria-hidden="true"
          />
          <p className="text-xs sm:text-sm font-semibold text-[#261A17]">
            {toastMessage}
          </p>
          <button
            type="button"
            onClick={() => setToastMessage(null)}
            aria-label="Close notification"
            className="p-1 text-[#6E5B53] hover:text-[#261A17]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
}
