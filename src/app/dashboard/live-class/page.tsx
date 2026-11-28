"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  Calendar,
  Camera,
  Check,
  CheckCircle2,
  Circle,
  Clock,
  Copy,
  Download,
  ExternalLink,
  FileText,
  Mic,
  Plus,
  Sparkles,
  Video,
  Wifi,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import BookLiveClassModal from "@/components/BookLiveClassModal";
import { MediaPlaceholder } from "@/components/MediaPlaceholder";
import { useAuth } from "@/context/AuthContext";
import {
  FALLBACK_LIVE_AVAILABILITY,
  FALLBACK_LIVE_SESSIONS,
  LIVE_PATTERN_MATERIALS,
  type LiveAvailabilityResponse,
  type LiveSessionRecord,
} from "@/data/liveMentorship";
import {
  fetchLiveAvailability,
  fetchMyLiveSessions,
  submitLiveBookingReceipt,
  updateLiveChecklistApi,
  verifyLiveBookingApi,
} from "@/lib/api";

const LOCAL_LIVE_SESSIONS_KEY = "mimsy_live_sessions_v1";

function loadStoredLiveSessions(): LiveSessionRecord[] {
  if (typeof window === "undefined") return FALLBACK_LIVE_SESSIONS;
  try {
    const raw = window.localStorage.getItem(LOCAL_LIVE_SESSIONS_KEY);
    if (!raw) return FALLBACK_LIVE_SESSIONS;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed;
    }
  } catch {
    // Ignore malformed local data
  }
  return FALLBACK_LIVE_SESSIONS;
}

function saveStoredLiveSessions(sessions: LiveSessionRecord[]) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(
      LOCAL_LIVE_SESSIONS_KEY,
      JSON.stringify(sessions)
    );
  } catch {
    // Ignore storage quota limits
  }
}

export default function DashboardLiveClassesPage() {
  const { user } = useAuth();
  const [availability, setAvailability] = useState<LiveAvailabilityResponse>(
    FALLBACK_LIVE_AVAILABILITY
  );
  const [sessions, setSessions] = useState<LiveSessionRecord[]>(
    FALLBACK_LIVE_SESSIONS
  );
  const [showBookModal, setShowBookModal] = useState(false);
  const [isSubmittingBooking, setIsSubmittingBooking] = useState(false);
  const [verifyingId, setVerifyingId] = useState<string | null>(null);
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
    const cached = loadStoredLiveSessions();
    setSessions(cached);

    fetchLiveAvailability().then((res) => {
      if (!active) return;
      if (res.source === "api") {
        setAvailability(res.availability);
      }
    });

    fetchMyLiveSessions().then((res) => {
      if (!active) return;
      if (res.source === "api" && res.allSessions.length > 0) {
        setSessions(res.allSessions);
        saveStoredLiveSessions(res.allSessions);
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
    paymentMethod: "bank_transfer" | "jazzcash" | "easypaisa";
    transactionId: string;
    receiptImageUrl: string;
    receiptFile?: File | null;
  }) => {
    setIsSubmittingBooking(true);
    const apiRes = await submitLiveBookingReceipt(payload);

    const newRecord: LiveSessionRecord =
      apiRes.source === "api"
        ? apiRes.booking
        : {
            id: `local-live-${Date.now()}`,
            studentName: user?.name || "Student",
            topic: payload.topic,
            mentorName: "Mimsy",
            patternSlug: payload.patternSlug,
            dateStr: payload.dateStr,
            timeSlotGMT8: payload.timeSlotGMT8,
            timeSlotStudentLocal: payload.timeSlotStudentLocal,
            platform: payload.platform,
            paymentMethod: payload.paymentMethod,
            transactionId: payload.transactionId,
            status: "pending_verification",
            meetingLink: "",
            meetingId: "",
            meetingPasscode: "",
            instructorNotes:
              "Notes will appear here once Mimsy joins your live stitch review.",
            postClassChecklist: [
              {
                id: "chk-new-1",
                label:
                  "Keep your current yarn swatch and stitch markers handy before joining",
                done: false,
              },
              {
                id: "chk-new-2",
                label:
                  "Highlight the specific stitch or decrease row you want to review",
                done: false,
              },
            ],
            createdAt: new Date().toISOString(),
          };

    const updated = [newRecord, ...sessions];
    setSessions(updated);
    saveStoredLiveSessions(updated);
    setIsSubmittingBooking(false);
    setShowBookModal(false);
    setBannerNotice(
      `Booking submitted for "${payload.topic}" on ${payload.dateStr}. Pending Mimsy's receipt check.`
    );
  };

  const handleSimulateAdminApproval = async (session: LiveSessionRecord) => {
    setVerifyingId(session.id);

    const apiRes = await verifyLiveBookingApi(session.id, { action: "approve" });

    const defaultLink =
      session.platform === "Zoom"
        ? "https://zoom.us/j/8945123490"
        : "https://meet.google.com/mimsy-crochet-live";
    const defaultMeetingId =
      session.platform === "Zoom" ? "8945123490" : "mimsy-crochet-live";

    const updated = sessions.map((item) => {
      if (item.id !== session.id) return item;
      if (apiRes.source === "api") {
        return apiRes.booking;
      }
      return {
        ...item,
        status: "confirmed" as const,
        meetingLink: defaultLink,
        meetingId: defaultMeetingId,
        meetingPasscode: "813740",
        instructorNotes:
          "Mimsy's feedback: Looking forward to checking your stitch tension and walking through your pattern row by row!",
      };
    });

    setSessions(updated);
    saveStoredLiveSessions(updated);
    setVerifyingId(null);
    setBannerNotice(
      `Approved! Your ${session.platform} classroom link is now unlocked in the Active Classroom Lobby.`
    );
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
    saveStoredLiveSessions(updated);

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
    saveStoredLiveSessions(updated);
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

  return (
    <div className="space-y-6">
      {/* 1. Header & + Book New 1-on-1 Slot */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif font-bold text-2xl sm:text-3xl text-[#231915]">
            Live 1-on-1 Mentorship &amp; Classroom
          </h1>
          <p className="mt-1 text-sm text-[#5E504A] max-w-2xl">
            Join your private live session with Mimsy, review patterns together,
            or book a new troubleshooting slot.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowBookModal(true)}
          className="inline-flex items-center justify-center gap-2 rounded-full bg-[#C86442] hover:bg-[#B25434] text-white font-semibold text-sm px-5 py-3 shadow-sm transition-colors shrink-0 self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          Book New 1-on-1 Slot
        </button>
      </div>

      {bannerNotice && (
        <div className="rounded-2xl bg-[#DCE3D6] border border-[#BFD0B4] px-4 py-3 flex items-center justify-between gap-3 text-sm font-medium text-[#4D5E46]">
          <span>{bannerNotice}</span>
          <button
            type="button"
            onClick={() => setBannerNotice("")}
            className="text-xs underline hover:no-underline"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* 2. Pending Verification Banner(s) */}
      {pendingVerificationSessions.map((pending) => (
        <div
          key={pending.id}
          className="bg-[#FEF3C7]/60 border border-[#F59E0B]/40 rounded-2xl p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3"
        >
          <div className="flex items-start gap-3 text-sm text-[#92400E]">
            <Clock className="w-5 h-5 shrink-0 mt-0.5 text-[#D97706]" />
            <p className="leading-relaxed">
              <strong>Booking Under Review:</strong> {pending.topic} on{" "}
              <strong>{pending.dateStr}</strong> ({pending.timeSlotGMT8} /{" "}
              {pending.timeSlotStudentLocal}) • Waiting for Mimsy to verify your
              payment receipt before unlocking your {pending.platform} link.
            </p>
          </div>
          <button
            type="button"
            disabled={verifyingId === pending.id}
            onClick={() => handleSimulateAdminApproval(pending)}
            className="rounded-full bg-white border border-[#F59E0B]/60 px-4 py-2 text-xs font-semibold text-[#92400E] hover:bg-[#FEF3C7] transition-colors shrink-0 self-start lg:self-auto"
          >
            {verifyingId === pending.id
              ? "Unlocking Classroom..."
              : "Simulate Admin Approval"}
          </button>
        </div>
      ))}

      {/* 3. Active Confirmed Classroom Lobby */}
      {upcomingConfirmedSession ? (
        <div className="space-y-6">
          {/* Session Banner Card */}
          <div className="bg-white border border-[#EFE4DD] rounded-2xl p-5 shadow-xs">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="space-y-1.5">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F4E7E0] px-3 py-1 text-xs font-semibold text-[#9A4B30]">
                  <Sparkles className="w-3.5 h-3.5 text-[#C86442]" />
                  Live 1-on-1 Mentorship Session
                </span>
                <h2 className="font-serif text-xl sm:text-2xl font-bold text-[#231915]">
                  {upcomingConfirmedSession.topic}
                </h2>
                <p className="text-sm text-[#5E504A]">
                  Instructor:{" "}
                  <strong className="text-[#231915]">
                    {upcomingConfirmedSession.mentorName}
                  </strong>{" "}
                  • Student:{" "}
                  <strong className="text-[#231915]">
                    {user?.name || upcomingConfirmedSession.studentName}
                  </strong>{" "}
                  • {upcomingConfirmedSession.dateStr}
                </p>
              </div>

              <div className="flex flex-col sm:flex-row lg:flex-col items-start lg:items-end gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FAF6F2] border border-[#EFE4DD] px-3.5 py-1.5 text-xs font-medium text-[#231915]">
                  <Clock className="w-3.5 h-3.5 text-[#C86442]" />
                  Synced: China (GMT+8) • PKT (GMT+5) •{" "}
                  {upcomingConfirmedSession.timeSlotStudentLocal.replace(
                    /\s*\(PKT\)$/i,
                    ""
                  )}
                </span>
                <span className="inline-flex items-center gap-2 rounded-full bg-[#DCE3D6] px-3.5 py-1 text-xs font-semibold text-[#4D5E46]">
                  <span className="h-2 w-2 rounded-full bg-[#4D5E46] animate-pulse" />
                  Live Session Ready
                </span>
              </div>
            </div>
          </div>

          {/* 2-Column Split */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
            {/* Left Card — Your Live Classroom Portal */}
            <div className="bg-white border border-[#EFE4DD] rounded-2xl p-6 flex flex-col justify-between gap-5 shadow-xs">
              <div className="space-y-4">
                <div>
                  <h3 className="font-serif text-xl font-bold text-[#231915]">
                    Your Live Classroom Portal
                  </h3>
                  <p className="text-xs sm:text-sm text-[#5E504A] mt-1">
                    Join straight from your browser or desktop app. Keep your hook
                    and yarn swatch close by!
                  </p>
                </div>

                {/* Launch Buttons */}
                <div className="flex flex-col sm:flex-row gap-3">
                  <a
                    href={
                      upcomingConfirmedSession.meetingLink ||
                      "https://meet.google.com/mimsy-crochet-live"
                    }
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 inline-flex items-center justify-center gap-2 rounded-full bg-[#C86442] hover:bg-[#B25434] text-white font-semibold text-sm px-5 py-3 shadow-xs transition-colors"
                  >
                    <Video className="w-4 h-4" />
                    Launch Live Classroom ({upcomingConfirmedSession.platform})
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>

                  <a
                    href={
                      upcomingConfirmedSession.platform === "Zoom"
                        ? upcomingConfirmedSession.meetingLink
                        : "https://zoom.us/j/8945123490"
                    }
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 rounded-full border border-[#DFC7BA] bg-[#FAF6F2] hover:border-[#C86442] text-[#231915] font-semibold text-sm px-4 py-3 transition-colors"
                  >
                    Join via Zoom
                  </a>
                </div>

                {/* Copyable Meeting ID & Passcode */}
                <div className="rounded-2xl bg-[#FAF6F2] border border-[#EFE4DD] p-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="flex items-center justify-between gap-2 bg-white rounded-xl px-3.5 py-2.5 border border-[#EFE4DD]">
                    <div className="min-w-0">
                      <p className="text-[11px] font-medium uppercase tracking-wide text-[#7D6C63]">
                        Meeting ID
                      </p>
                      <p className="font-mono text-xs sm:text-sm font-bold text-[#231915] truncate">
                        {upcomingConfirmedSession.meetingId ||
                          "mimsy-crochet-live"}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        handleCopy(
                          "id",
                          upcomingConfirmedSession.meetingId ||
                            "mimsy-crochet-live"
                        )
                      }
                      aria-label="Copy Meeting ID"
                      className="p-1.5 rounded-lg text-[#C86442] hover:bg-[#F4E7E0] transition-colors shrink-0"
                    >
                      {copiedField === "id" ? (
                        <Check className="w-4 h-4 text-[#4D5E46]" />
                      ) : (
                        <Copy className="w-4 h-4" />
                      )}
                    </button>
                  </div>

                  <div className="flex items-center justify-between gap-2 bg-white rounded-xl px-3.5 py-2.5 border border-[#EFE4DD]">
                    <div className="min-w-0">
                      <p className="text-[11px] font-medium uppercase tracking-wide text-[#7D6C63]">
                        Passcode
                      </p>
                      <p className="font-mono text-xs sm:text-sm font-bold text-[#231915] truncate">
                        {upcomingConfirmedSession.meetingPasscode || "813740"}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        handleCopy(
                          "passcode",
                          upcomingConfirmedSession.meetingPasscode || "813740"
                        )
                      }
                      aria-label="Copy Passcode"
                      className="p-1.5 rounded-lg text-[#C86442] hover:bg-[#F4E7E0] transition-colors shrink-0"
                    >
                      {copiedField === "passcode" ? (
                        <Check className="w-4 h-4 text-[#4D5E46]" />
                      ) : (
                        <Copy className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>

                {/* Pre-Flight Camera & Mic Readiness Check */}
                <div className="space-y-2">
                  <p className="text-xs font-semibold uppercase tracking-wide text-[#5E504A]">
                    Pre-Flight Camera &amp; Mic Readiness Check
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => setCameraReady((prev) => !prev)}
                      className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold border transition-colors ${
                        cameraReady
                          ? "bg-[#DCE3D6] border-[#BFD0B4] text-[#4D5E46]"
                          : "bg-[#FAF6F2] border-[#E6D6CC] text-[#7D6C63]"
                      }`}
                    >
                      <Camera className="w-3.5 h-3.5" />
                      {cameraReady ? "Camera Ready ✓" : "Check Camera"}
                    </button>

                    <button
                      type="button"
                      onClick={() => setMicReady((prev) => !prev)}
                      className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold border transition-colors ${
                        micReady
                          ? "bg-[#DCE3D6] border-[#BFD0B4] text-[#4D5E46]"
                          : "bg-[#FAF6F2] border-[#E6D6CC] text-[#7D6C63]"
                      }`}
                    >
                      <Mic className="w-3.5 h-3.5" />
                      {micReady ? "Mic Ready ✓" : "Check Mic"}
                    </button>

                    <button
                      type="button"
                      onClick={() => setNetworkStrong((prev) => !prev)}
                      className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold border transition-colors ${
                        networkStrong
                          ? "bg-[#DCE3D6] border-[#BFD0B4] text-[#4D5E46]"
                          : "bg-[#FAF6F2] border-[#E6D6CC] text-[#7D6C63]"
                      }`}
                    >
                      <Wifi className="w-3.5 h-3.5" />
                      {networkStrong ? "Network Strong" : "Recheck Wi-Fi"}
                    </button>
                  </div>
                </div>
              </div>

              {/* Bottom Status Strip */}
              <div className="pt-4 border-t border-[#F4E7E0] flex items-center justify-between gap-2 text-xs font-medium text-[#4D5E46]">
                <span className="inline-flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#4D5E46]" />
                  Mimsy • Instructor is Online
                </span>
                <span className="text-[#7D6C63]">
                  GMT+8 ({upcomingConfirmedSession.timeSlotGMT8})
                </span>
              </div>
            </div>

            {/* Right Card — Shared Session Materials (Interactive Pattern Viewer) */}
            <div className="bg-white border border-[#EFE4DD] rounded-2xl p-6 flex flex-col justify-between gap-4 shadow-xs">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h3 className="font-serif text-xl font-bold text-[#231915]">
                    Shared Session Materials
                  </h3>
                  <p className="text-xs sm:text-sm font-medium text-[#C86442] mt-0.5">
                    Pattern: {sharedMaterial.title}
                  </p>
                  <p className="text-xs text-[#5E504A]">
                    {sharedMaterial.hookAndYarn}
                  </p>
                </div>

                {/* Zoom In / Zoom Out Controls */}
                <div className="inline-flex items-center gap-1 rounded-full border border-[#E6D6CC] bg-[#FAF6F2] p-1">
                  <button
                    type="button"
                    onClick={() =>
                      setDiagramZoom((z) => Math.max(1, Number((z - 0.15).toFixed(2))))
                    }
                    aria-label="Zoom out stitch diagram"
                    className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium text-[#5E504A] hover:bg-white transition-colors"
                  >
                    <ZoomOut className="w-3.5 h-3.5" />
                    Zoom Out
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setDiagramZoom((z) =>
                        Math.min(1.45, Number((z + 0.15).toFixed(2)))
                      )
                    }
                    aria-label="Zoom in stitch diagram"
                    className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium text-[#231915] hover:bg-white transition-colors"
                  >
                    <ZoomIn className="w-3.5 h-3.5 text-[#C86442]" />
                    Zoom In
                  </button>
                </div>
              </div>

              {/* Stitch Diagram Placeholder with smooth zoom */}
              <div className="rounded-2xl overflow-hidden border border-[#EFE4DD]">
                <div
                  className="transition-transform duration-200 origin-center"
                  style={{ transform: `scale(${diagramZoom})` }}
                >
                  <MediaPlaceholder
                    type="image"
                    aspectClassName="aspect-[16/9] w-full"
                    label={sharedMaterial.diagramLabel}
                  />
                </div>
              </div>

              {/* Clickable Row Highlighter Buttons */}
              <div className="space-y-2">
                <p className="text-xs font-semibold uppercase tracking-wide text-[#5E504A]">
                  Highlight Live Row Together
                </p>
                <div className="flex flex-wrap gap-2">
                  {sharedMaterial.rows.map((row, idx) => (
                    <button
                      key={row.code}
                      type="button"
                      onClick={() => setActiveRowIndex(idx)}
                      className={`rounded-xl px-3 py-1.5 text-xs font-semibold border transition-all ${
                        activeRowIndex === idx
                          ? "bg-[#C86442] border-[#C86442] text-white shadow-xs"
                          : "bg-[#FAF6F2] border-[#E6D6CC] text-[#231915] hover:border-[#C86442]/50"
                      }`}
                    >
                      {row.code}
                    </button>
                  ))}
                </div>
                {sharedMaterial.rows[activeRowIndex] && (
                  <p className="rounded-xl bg-[#F4E7E0]/75 border border-[#E6D6CC] px-3.5 py-2 text-xs text-[#231915]">
                    <strong>Active Focus:</strong>{" "}
                    {sharedMaterial.rows[activeRowIndex].detail}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Bottom Card — Session Notes & Post-Class Action Items */}
          <div className="bg-white border border-[#EFE4DD] rounded-2xl p-6 shadow-xs">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Left: Live Instructor Notes */}
              <div className="lg:col-span-6 space-y-2.5">
                <h3 className="font-serif text-lg font-bold text-[#231915] flex items-center gap-2">
                  <FileText className="w-4 h-4 text-[#C86442]" />
                  Live Instructor Notes
                </h3>
                <p className="text-xs text-[#5E504A]">
                  Shared notes from Mimsy — jot extra reminders during your session
                  before saving.
                </p>
                <textarea
                  rows={4}
                  value={notesDraft}
                  onChange={(e) => setNotesDraft(e.target.value)}
                  className="w-full rounded-2xl border border-[#E6D6CC] bg-[#FAF6F2] p-4 text-sm text-[#231915] leading-relaxed focus:border-[#C86442] focus:outline-none"
                />
              </div>

              {/* Right: Post-Class Checklist + Mark Complete Button */}
              <div className="lg:col-span-6 space-y-3">
                <h3 className="font-serif text-lg font-bold text-[#231915]">
                  Post-Class Checklist
                </h3>

                <div className="space-y-2">
                  {upcomingConfirmedSession.postClassChecklist.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleToggleChecklistItem(item.id)}
                      className={`w-full text-left rounded-xl px-3.5 py-2.5 border flex items-start gap-2.5 transition-colors ${
                        item.done
                          ? "bg-[#DCE3D6]/45 border-[#BFD0B4]"
                          : "bg-[#FAF6F2] border-[#EFE4DD] hover:border-[#DFC7BA]"
                      }`}
                    >
                      <span className="mt-0.5 shrink-0">
                        {item.done ? (
                          <CheckCircle2 className="w-4 h-4 text-[#4D5E46]" />
                        ) : (
                          <Circle className="w-4 h-4 text-[#B8A59B]" />
                        )}
                      </span>
                      <span
                        className={`text-xs sm:text-sm leading-snug ${
                          item.done
                            ? "text-[#4D5E46] line-through"
                            : "text-[#231915]"
                        }`}
                      >
                        {item.label}
                      </span>
                    </button>
                  ))}
                </div>

                <div className="pt-2 flex justify-end">
                  <button
                    type="button"
                    disabled={savingChecklist}
                    onClick={handleMarkSessionComplete}
                    className="rounded-full bg-[#C86442] hover:bg-[#B25434] disabled:opacity-60 text-white font-semibold text-sm px-5 py-2.5 transition-colors"
                  >
                    {savingChecklist
                      ? "Saving Notes..."
                      : "Mark Session Complete & Save Notes"}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-white border border-[#EFE4DD] rounded-2xl p-8 text-center space-y-3">
          <h2 className="font-serif text-xl font-bold text-[#231915]">
            No Active Confirmed Live Classroom Yet
          </h2>
          <p className="text-sm text-[#5E504A] max-w-md mx-auto">
            {pendingVerificationSessions.length > 0
              ? "Your new session is currently awaiting payment verification above. Click Simulate Admin Approval to preview your unlocked Google Meet/Zoom classroom."
              : "Book a 45-minute 1-on-1 call with Mimsy to review tricky decreases, stitch gauge, or garment shaping."}
          </p>
          <button
            type="button"
            onClick={() => setShowBookModal(true)}
            className="inline-flex items-center gap-2 rounded-full bg-[#C86442] hover:bg-[#B25434] text-white font-semibold text-sm px-5 py-2.5 transition-colors"
          >
            <Plus className="w-4 h-4" />
            Book New 1-on-1 Slot
          </button>
        </div>
      )}

      {/* 4. Past & Completed 1-on-1 Sessions History */}
      <div className="bg-white border border-[#EFE4DD] rounded-2xl p-6 mt-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-serif text-xl font-bold text-[#231915]">
              Past &amp; Completed 1-on-1 Sessions
            </h2>
            <p className="text-xs sm:text-sm text-[#5E504A] mt-0.5">
              Review Mimsy&apos;s saved feedback notes and download your study summaries anytime.
            </p>
          </div>
          <span className="rounded-full bg-[#F4E7E0] px-3 py-1 text-xs font-semibold text-[#9A4B30]">
            {completedHistorySessions.length} Completed
          </span>
        </div>

        {completedHistorySessions.length === 0 ? (
          <p className="text-sm text-[#7D6C63] py-4">
            Completed sessions and instructor feedback notes will appear here after
            your live calls finish.
          </p>
        ) : (
          <div className="space-y-3">
            {completedHistorySessions.map((past) => (
              <div
                key={past.id}
                className="rounded-2xl bg-[#FAF6F2] border border-[#EFE4DD] p-4 flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="space-y-1.5 max-w-3xl">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#5E504A]">
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#DCE3D6] px-2.5 py-0.5 font-semibold text-[#4D5E46]">
                      Completed
                    </span>
                    <span className="inline-flex items-center gap-1 font-medium text-[#231915]">
                      <Calendar className="w-3.5 h-3.5 text-[#C86442]" />
                      {past.dateStr}
                    </span>
                    <span>•</span>
                    <span>{past.platform}</span>
                  </div>

                  <h3 className="font-serif text-lg font-bold text-[#231915]">
                    {past.topic}
                  </h3>

                  <p className="text-xs sm:text-sm text-[#5E504A] leading-relaxed">
                    {past.instructorNotes}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => handleDownloadNotes(past)}
                  className="inline-flex items-center justify-center gap-2 rounded-full border border-[#DFC7BA] bg-white hover:border-[#C86442] px-4 py-2 text-xs font-semibold text-[#231915] transition-colors shrink-0 self-start md:self-center"
                >
                  <Download className="w-3.5 h-3.5 text-[#C86442]" />
                  Download Notes PDF
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {showBookModal && (
        <BookLiveClassModal
          availability={availability}
          isSubmitting={isSubmittingBooking}
          onClose={() => setShowBookModal(false)}
          onSubmit={handleCreateBookingReceipt}
        />
      )}
    </div>
  );
}
