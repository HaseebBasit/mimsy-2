"use client";
/* eslint-disable @next/next/no-img-element */

import React, { useEffect, useMemo, useState } from "react";
import {
  Calendar,
  Camera,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Download,
  ExternalLink,
  FileText,
  Mic,
  Plus,
  Video,
  Wifi,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import BookLiveClassModal from "@/components/BookLiveClassModal";
import { announcePaymentSubmitted } from "@/lib/paymentSubmitted";
import { useAuth } from "@/context/AuthContext";
import {
  FALLBACK_LIVE_AVAILABILITY,
  LIVE_PATTERN_MATERIALS,
  type LiveAvailabilityResponse,
  type LiveSessionRecord,
} from "@/data/liveMentorship";
import {
  fetchLiveAvailability,
  fetchMyLiveSessions,
  submitLiveBookingReceipt,
  updateLiveChecklistApi,
} from "@/lib/api";

export default function DashboardLiveClassesPage() {
  const { user } = useAuth();
  const [availability, setAvailability] = useState<LiveAvailabilityResponse>(
    FALLBACK_LIVE_AVAILABILITY
  );
  const [sessions, setSessions] = useState<LiveSessionRecord[]>([]);
  const [bookingKey, setBookingKey] = useState(0);
  const openBooking = () => document.getElementById("book-session")?.scrollIntoView({ behavior: "smooth", block: "start" });
  const [isSubmittingBooking, setIsSubmittingBooking] = useState(false);
  const [savingChecklist, setSavingChecklist] = useState(false);
  const [copiedField, setCopiedField] = useState<"id" | "passcode" | null>(
    null
  );
  const [bannerNotice, setBannerNotice] = useState("");

  // Interactive pre-flight readiness toggles
  const [cameraReady, setCameraReady] = useState(true);
  const [micReady, setMicReady] = useState(true);
  const [networkStrong, setNetworkStrong] = useState(true);

  // Interactive pattern viewer state
  const [activeRowIndex, setActiveRowIndex] = useState(0);
  const [diagramZoom, setDiagramZoom] = useState(1);

  // Local editable notes draft synced to active session
  const [notesDraft, setNotesDraft] = useState("");

  useEffect(() => {
    let active = true;

    fetchLiveAvailability().then((res) => {
      if (!active) return;
      if (res.source === "api") {
        setAvailability(res.availability);
      }
    });

    fetchMyLiveSessions().then((res) => {
      if (!active) return;
      if (res.source === "api") {
        setSessions(res.allSessions);
      }
    });

    return () => {
      active = false;
    };
  }, []);

  const upcomingConfirmedSession = useMemo(
    () => sessions.find((s) => s.status === "confirmed") || null,
    [sessions]
  );

  const pendingVerificationSessions = useMemo(
    () => sessions.filter((s) => s.status === "pending_verification"),
    [sessions]
  );

  const completedHistorySessions = useMemo(
    () => sessions.filter((s) => s.status === "completed"),
    [sessions]
  );

  useEffect(() => {
    if (upcomingConfirmedSession) {
      setNotesDraft(upcomingConfirmedSession.instructorNotes || "");
      setActiveRowIndex(0);
    }
  }, [upcomingConfirmedSession]);

  const sharedMaterial = useMemo(() => {
    const slug = upcomingConfirmedSession?.patternSlug || "amigurumi-bunny-plushie";
    return (
      LIVE_PATTERN_MATERIALS[slug] ||
      LIVE_PATTERN_MATERIALS["amigurumi-bunny-plushie"]
    );
  }, [upcomingConfirmedSession?.patternSlug]);

  const handleCopy = (field: "id" | "passcode", value: string) => {
    if (!value) return;
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(value).catch(() => {});
    }
    setCopiedField(field);
    setTimeout(() => setCopiedField(null), 1800);
  };

  const handleCreateBookingReceipt = async (payload: {
    topic: string;
    patternSlug: string;
    dateStr: string;
    timeSlotGMT8: string;
    timeSlotStudentLocal: string;
    platform: "Google Meet" | "Zoom";
    paymentMethod: "Local Bank" | "JazzCash" | "EasyPaisa";
    transactionId: string;
    receiptImageUrl: string;
    receiptFile?: File | null;
  }) => {
    setIsSubmittingBooking(true);
    const apiRes = await submitLiveBookingReceipt(payload);

    if (apiRes.source !== "api") {
      setIsSubmittingBooking(false);
      setBannerNotice(
        apiRes.error ||
          "Unable to submit your booking receipt right now. Please try again."
      );
      return;
    }

    const updated = [apiRes.booking, ...sessions];
    setSessions(updated);
    setIsSubmittingBooking(false);
    setBookingKey((k) => k + 1);
    setBannerNotice(
      `Booking submitted for "${payload.topic}" on ${payload.dateStr}. Pending Mimsy's receipt check.`
    );
    announcePaymentSubmitted({
      kind: "live",
      title: payload.topic || "your 1-on-1 live session",
      detail: [payload.dateStr, payload.timeSlotStudentLocal].filter(Boolean).join(", "),
    });
  };

  const handleToggleChecklistItem = async (itemId: string) => {
    if (!upcomingConfirmedSession) return;
    const updatedChecklist = upcomingConfirmedSession.postClassChecklist.map(
      (item) => (item.id === itemId ? { ...item, done: !item.done } : item)
    );

    const updated = sessions.map((item) =>
      item.id === upcomingConfirmedSession.id
        ? { ...item, postClassChecklist: updatedChecklist }
        : item
    );
    setSessions(updated);

    await updateLiveChecklistApi(upcomingConfirmedSession.id, {
      checklistItemId: itemId,
    });
  };

  const handleMarkSessionComplete = async () => {
    if (!upcomingConfirmedSession) return;
    setSavingChecklist(true);

    const apiRes = await updateLiveChecklistApi(upcomingConfirmedSession.id, {
      checklist: upcomingConfirmedSession.postClassChecklist,
      instructorNotes: notesDraft,
      markCompleted: true,
    });

    const updated = sessions.map((item) => {
      if (item.id !== upcomingConfirmedSession.id) return item;
      if (apiRes.source === "api") return apiRes.booking;
      return {
        ...item,
        instructorNotes: notesDraft,
        status: "completed" as const,
      };
    });

    setSessions(updated);
    setSavingChecklist(false);
    setBannerNotice(
      `Saved your session notes and moved "${upcomingConfirmedSession.topic}" to Completed Sessions History.`
    );
  };

  const handleDownloadNotes = (session: LiveSessionRecord) => {
    const content = [
      `MIMSY CROCHET — 1-ON-1 MENTORSHIP SESSION NOTES`,
      `Topic: ${session.topic}`,
      `Date: ${session.dateStr}`,
      `Time: ${session.timeSlotGMT8} / ${session.timeSlotStudentLocal}`,
      `Instructor: ${session.mentorName} | Student: ${user?.name || session.studentName}`,
      ``,
      `INSTRUCTOR FEEDBACK NOTES`,
      session.instructorNotes || "No instructor notes recorded.",
      ``,
      `POST-CLASS ACTION ITEMS`,
      ...session.postClassChecklist.map(
        (item) => `${item.done ? "[x]" : "[ ]"} ${item.label}`
      ),
    ].join("\n");

    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `mimsy-session-notes-${session.id}.txt`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  const next = upcomingConfirmedSession;
  const pending = pendingVerificationSessions[0] ?? null;
  const heroSession = next ?? pending;
  const rows = sharedMaterial.rows;
  const copyRows: { key: "id" | "passcode" | "link"; label: string; value: string }[] = next
    ? [
        { key: "link", label: "Link", value: next.meetingLink },
        { key: "id", label: "Meeting ID", value: next.meetingId },
        { key: "passcode", label: "Passcode", value: next.meetingPasscode },
      ]
    : [];

  return (
    <div className="flex flex-col gap-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="m-h2">Live 1-on-1</h1>
          <p className="m-0 mt-1 text-base text-[#6E5B53]">Private sessions with Mimsy on Google Meet or Zoom.</p>
        </div>
        <button type="button" onClick={openBooking} className="m-btn m-btn-clay"><Plus className="w-4 h-4" aria-hidden="true" />Book a session</button>
      </div>

      {bannerNotice && (
        <div role="status" className="m-reveal flex items-center justify-between gap-3 rounded-lg bg-[#E5EDE1] px-5 py-4 text-[15px] font-semibold text-[#4E6248]">
          <span>{bannerNotice}</span>
          <button type="button" onClick={() => setBannerNotice("")} className="underline">Dismiss</button>
        </div>
      )}

      {heroSession ? (
        <section aria-label="Your next session" className="relative overflow-hidden rounded-[10px] bg-[#3A241D] flex flex-wrap">
          <div className="relative flex-[1_1_320px] min-h-[300px]">
            <img src="/design/hands.jpg" alt="Hands crocheting" className="absolute inset-0 w-full h-full object-cover" />
            <span className={`m-tag absolute left-4 top-4 ${next ? "bg-[#E5EDE1] text-[#4E6248]" : "bg-[#FBF4EE]"}`}>{next ? "Confirmed" : "Payment being checked"}</span>
          </div>
          <div className="relative overflow-hidden flex-[1.3_1_380px] min-w-0 p-[clamp(24px,3vw,40px)] flex flex-col gap-4 justify-center">
            <img src="/design/doily-peach.svg" alt="" aria-hidden="true" className="m-spin absolute max-w-none pointer-events-none w-[520px] right-[-220px] bottom-[-260px] opacity-[.16]" />
            <span className="relative text-[15px] font-semibold text-[#F8CDB5]">Your next session</span>
            <h2 className="relative m-0 m-serif text-[clamp(30px,3vw,42px)] leading-[1.15] text-white">{heroSession.topic}</h2>
            <p className="relative m-0 text-base text-[#EADCD2]">{heroSession.dateStr}, {heroSession.timeSlotStudentLocal} on {heroSession.platform}, with {heroSession.mentorName}.</p>
            {!next && <p className="relative m-0 text-[15px] text-[#EADCD2]">Your {heroSession.platform} link appears here once Mimsy approves the receipt.</p>}
            <div className="relative flex flex-wrap gap-3">
              {next && next.meetingLink && <a href={next.meetingLink} target="_blank" rel="noopener noreferrer" className="m-btn m-btn-peach m-btn-lg"><Video className="w-4 h-4" aria-hidden="true" />Join on {next.platform}</a>}
              <button type="button" onClick={openBooking} className="m-btn m-btn-lg bg-white border-white text-[#261A17]">Book another time</button>
            </div>
          </div>
        </section>
      ) : (
        <section className="rounded-[10px] bg-[#F8CDB5] p-[clamp(24px,3vw,40px)] flex flex-wrap items-center justify-between gap-5 outline-2 outline-dashed outline-[#B54E30] -outline-offset-[10px]">
          <div className="flex flex-col gap-2 max-w-[620px]">
            <h2 className="m-h3">Bring the row you are stuck on</h2>
            <p className="m-0 text-base leading-[1.55]">Pick a time and Mimsy will watch your hands and mark the row on a shared chart.</p>
          </div>
          <button type="button" onClick={openBooking} className="m-btn m-btn-cocoa m-btn-lg"><Calendar className="w-4 h-4" aria-hidden="true" />Book a session</button>
        </section>
      )}

      {pendingVerificationSessions.length > (next ? 0 : 1) && (
        <ul className="m-0 p-0 list-none flex flex-col gap-2">
          {pendingVerificationSessions.slice(next ? 0 : 1).map((pv) => (
            <li key={pv.id} className="flex items-center gap-3 rounded-lg bg-[#FBF4EE] px-5 py-4 text-[15px]"><Clock className="w-5 h-5 text-[#B54E30] shrink-0" aria-hidden="true" /><span><strong>{pv.topic}</strong>, {pv.dateStr} {pv.timeSlotStudentLocal}. Waiting for the receipt check.</span></li>
          ))}
        </ul>
      )}

      {next && (
        <div className="flex flex-wrap gap-6 items-start">
          <div className="flex-[1.4_1_480px] min-w-0 flex flex-col gap-6">
            <section className="flex flex-col gap-4">
              <div className="flex items-center justify-between gap-3">
                <h2 className="m-h3">Shared material</h2>
                <div className="flex items-center gap-2">
                  <button type="button" aria-label="Zoom out" onClick={() => setDiagramZoom((z) => Math.max(0.6, +(z - 0.2).toFixed(1)))} className="w-11 h-11 rounded bg-white border border-[#EADCD2] flex items-center justify-center"><ZoomOut className="w-5 h-5" aria-hidden="true" /></button>
                  <span className="w-14 text-center text-[15px] font-semibold">{Math.round(diagramZoom * 100)}%</span>
                  <button type="button" aria-label="Zoom in" onClick={() => setDiagramZoom((z) => Math.min(2, +(z + 0.2).toFixed(1)))} className="w-11 h-11 rounded bg-white border border-[#EADCD2] flex items-center justify-center"><ZoomIn className="w-5 h-5" aria-hidden="true" /></button>
                </div>
              </div>
              <div className="bg-[#FBF4EE] rounded-[10px] overflow-auto max-h-[440px] p-6 flex items-center justify-center">
                <img src="/design/chart-dark.svg" alt={sharedMaterial.diagramLabel} className="block max-w-none transition-[width] duration-300" style={{ width: `${diagramZoom * 70}%` }} />
              </div>
              {rows.length > 0 && (
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-[#F8CDB5] px-5 py-4">
                  <div className="min-w-0">
                    <p className="m-0 text-[16px] font-semibold">Mimsy is on {rows[activeRowIndex]?.code}</p>
                    <p className="m-0 text-[15px]">{rows[activeRowIndex]?.detail}</p>
                  </div>
                  <div className="flex gap-2">
                    <button type="button" disabled={activeRowIndex <= 0} onClick={() => setActiveRowIndex((i) => i - 1)} className="m-btn m-btn-sm bg-white border-white disabled:opacity-50">Row down</button>
                    <button type="button" disabled={activeRowIndex >= rows.length - 1} onClick={() => setActiveRowIndex((i) => i + 1)} className="m-btn m-btn-sm bg-white border-white disabled:opacity-50">Row up</button>
                  </div>
                </div>
              )}
            </section>

            <section className="flex flex-col gap-3">
              <h2 className="m-h3">Notes from Mimsy</h2>
              <p className="m-0 text-[17px] leading-[1.65] text-[#6E5B53] whitespace-pre-line">{next.instructorNotes || "Mimsy adds notes here before and after your session."}</p>
            </section>

            {next.postClassChecklist.length > 0 && (
              <section className="flex flex-col gap-3">
                <h2 className="m-h3">After the class</h2>
                <ul className="m-0 p-0 list-none flex flex-col gap-2">
                  {next.postClassChecklist.map((item) => (
                    <li key={item.id}>
                      <label className="flex items-center gap-3 min-h-[44px] text-[16px] cursor-pointer">
                        <input type="checkbox" checked={item.done} onChange={() => void handleToggleChecklistItem(item.id)} className="w-5 h-5 accent-[#B54E30]" />
                        <span className={item.done ? "line-through text-[#6E5B53]" : ""}>{item.label}</span>
                      </label>
                    </li>
                  ))}
                </ul>
                <div><button type="button" disabled={savingChecklist} onClick={() => void handleMarkSessionComplete()} className="m-btn m-btn-outline disabled:opacity-60"><CheckCircle2 className="w-4 h-4" aria-hidden="true" />{savingChecklist ? "Saving..." : "Mark session complete"}</button></div>
              </section>
            )}
          </div>

          <aside className="flex-[1_1_320px] min-w-0 flex flex-col gap-5">
            <section className="bg-[#FBF4EE] rounded-[10px] p-6 flex flex-col gap-1">
              <h2 className="m-h3 mb-2">Meeting</h2>
              {copyRows.map((r) => (
                <div key={r.key} className="flex items-center justify-between gap-3 py-3 border-b-2 border-dashed border-[#EADCD2] last:border-b-0">
                  <div className="min-w-0"><p className="m-0 text-[14px] text-[#6E5B53]">{r.label}</p><p className="m-0 text-[16px] font-semibold break-all">{r.value || "Shared before the session"}</p></div>
                  {r.value && r.key !== "link" && (
                    <button type="button" onClick={() => handleCopy(r.key as "id" | "passcode", r.value)} aria-label={`Copy ${r.label}`} className="w-11 h-11 flex-none rounded-full bg-white border border-[#EADCD2] flex items-center justify-center text-[#B54E30]">{copiedField === r.key ? <Check className="w-5 h-5" aria-hidden="true" /> : <Copy className="w-5 h-5" aria-hidden="true" />}</button>
                  )}
                  {r.value && r.key === "link" && <a href={r.value} target="_blank" rel="noopener noreferrer" aria-label="Open meeting link" className="w-11 h-11 flex-none rounded-full bg-white border border-[#EADCD2] flex items-center justify-center text-[#B54E30]"><ExternalLink className="w-5 h-5" aria-hidden="true" /></a>}
                </div>
              ))}
            </section>

            <section className="bg-white border border-[#EADCD2] rounded-[10px] p-6 flex flex-col gap-3">
              <h2 className="m-h3">Camera and mic check</h2>
              {[
                { on: cameraReady, set: setCameraReady, Icon: Camera, label: "Camera" },
                { on: micReady, set: setMicReady, Icon: Mic, label: "Mic" },
                { on: networkStrong, set: setNetworkStrong, Icon: Wifi, label: "Internet" },
              ].map(({ on, set, Icon, label }) => (
                <button key={label} type="button" aria-pressed={on} onClick={() => set(!on)} className="flex items-center justify-between gap-3 min-h-[48px] px-4 rounded-md bg-[#FBF4EE] text-left">
                  <span className="flex items-center gap-3 text-[16px]"><Icon className="w-5 h-5 text-[#B54E30]" aria-hidden="true" />{label}</span>
                  <span className={`text-[14px] font-semibold ${on ? "text-[#4E6248]" : "text-[#6E5B53]"}`}>{on ? "Ready" : "Not checked"}</span>
                </button>
              ))}
            </section>

            <button type="button" onClick={() => handleDownloadNotes(next)} className="m-btn bg-[#FBF4EE] border-[#FBF4EE] w-full"><Download className="w-4 h-4" aria-hidden="true" />Download session notes</button>
          </aside>
        </div>
      )}

      <div id="book-session" className="scroll-mt-24">
        <BookLiveClassModal key={bookingKey} inline availability={availability} isSubmitting={isSubmittingBooking} onClose={() => undefined} onSubmit={handleCreateBookingReceipt} />
      </div>

      <section className="flex flex-col gap-4">
        <h2 className="m-h3">Past sessions</h2>
        {completedHistorySessions.length === 0 ? (
          <p className="m-0 text-base text-[#6E5B53]">Your finished sessions and their notes will show up here.</p>
        ) : (
          <ul className="m-0 p-0 list-none bg-[#FBF4EE] rounded-lg px-5">
            {completedHistorySessions.map((ps) => (
              <li key={ps.id} className="flex flex-wrap items-center justify-between gap-4 py-4 border-b-2 border-dashed border-[#EADCD2] last:border-b-0">
                <div className="flex items-center gap-3 min-w-0">
                  <CheckCircle2 className="w-6 h-6 text-[#4E6248] shrink-0" aria-hidden="true" />
                  <div className="min-w-0"><p className="m-0 text-[16px] font-semibold">{ps.topic}</p><p className="m-0 text-[14px] text-[#6E5B53]">{ps.dateStr}, {ps.platform}</p></div>
                </div>
                <button type="button" onClick={() => handleDownloadNotes(ps)} className="m-btn m-btn-outline m-btn-sm bg-white"><FileText className="w-4 h-4" aria-hidden="true" />Notes</button>
              </li>
            ))}
          </ul>
        )}
      </section>

    </div>
  );
}
