"use client";
/* eslint-disable @next/next/no-img-element */

import React, { useEffect, useMemo, useState } from "react";
import {
  Calendar,
  Check,
  CheckCircle2,
  FileText,
  MessageSquare,
  Search,
  Send,
  TrendingUp,
  X,
} from "lucide-react";
import { MediaPlaceholder } from "@/components/MediaPlaceholder";
import {
  type AdminStitchQuestionRecord,
  type AdminStudentDirectoryEntry,
  type AdminStudentProgressData,
  EMPTY_ADMIN_STUDENT_PROGRESS,
} from "@/data/adminStudentProgress";
import {
  fetchAdminStudentProgressApi,
  replyAdminStitchQuestionApi,
} from "@/lib/api";
import { useDialogA11y } from "@/lib/useDialogA11y";

export default function AdminStudentProgressPage() {
  const [data, setData] = useState<AdminStudentProgressData>(
    EMPTY_ADMIN_STUDENT_PROGRESS
  );
  const [isLoading, setIsLoading] = useState(true);
  const [studentSearch, setStudentSearch] = useState("");
  const [selectedStudent, setSelectedStudent] =
    useState<AdminStudentDirectoryEntry | null>(null);
  const selectedStudentDialogRef = useDialogA11y<HTMLDivElement>(Boolean(selectedStudent), () =>
    setSelectedStudent(null)
  );

  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});
  const [busyQuestionId, setBusyQuestionId] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [activeQuestionId, setActiveQuestionId] = useState<string | null>(null);
  const [savedReplies, setSavedReplies] = useState<string[]>([]);
  useEffect(() => {
    try {
      const raw = localStorage.getItem("mimsy-admin-saved-replies");
      if (raw) setSavedReplies(JSON.parse(raw));
    } catch {}
  }, []);

  useEffect(() => {
    let active = true;
    fetchAdminStudentProgressApi()
      .then((res) => {
        if (!active) return;
        if (res.source === "api") {
          setData(res.data);
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const filteredStudents = useMemo(() => {
    const q = studentSearch.trim().toLowerCase();
    if (!q) return data.studentsDirectory;
    return data.studentsDirectory.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        s.email.toLowerCase().includes(q) ||
        s.enrolledCourseTitle.toLowerCase().includes(q)
    );
  }, [data.studentsDirectory, studentSearch]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((curr) => (curr === msg ? null : curr));
    }, 3000);
  };

  const handleReplyAction = async (
    question: AdminStitchQuestionRecord,
    markResolved: boolean
  ) => {
    const draftText = (replyDrafts[question.id] ?? "").trim();
    const resolvedReply =
      draftText ||
      question.instructorReply ||
      "Try loosening your grip slightly and pulling the yarn tail slowly while keeping the base flat.";

    setBusyQuestionId(question.id);
    const res = await replyAdminStitchQuestionApi(question.id, {
      replyText: resolvedReply,
      markResolved,
    });
    setBusyQuestionId(null);

    if (!res.ok) {
      showToast("Could not save reply to stitch question.");
      return;
    }

    setData((prev) => {
      const nextQuestions = prev.stitchQuestions.map((q) => {
        if (q.id !== question.id) return q;
        if (res.source === "api" && res.question) return res.question;
        return {
          ...q,
          instructorReply: resolvedReply,
          status: markResolved ? ("resolved" as const) : ("pending" as const),
          repliedAt: new Date().toISOString(),
        };
      });

      const unanswered =
        typeof res.unansweredQuestionsCount === "number"
          ? res.unansweredQuestionsCount
          : nextQuestions.filter((q) => q.status === "pending").length;

      return {
        ...prev,
        kpis: {
          ...prev.kpis,
          unansweredQuestionsCount: unanswered,
        },
        stitchQuestions: nextQuestions,
      };
    });

    showToast(
      markResolved
        ? `Sent reply & resolved ${question.studentName}'s stitch question!`
        : `Saved draft reply for ${question.studentName}.`
    );
  };

  const k = data.kpis;
  const pct = Math.max(0, Math.min(100, Math.round(k.avgCompletionRate)));
  const R = 52, C = 2 * Math.PI * R;
  const questions = data.stitchQuestions;
  const pendingQs = questions.filter((q) => q.status === "pending");
  const activeQ = questions.find((q) => q.id === activeQuestionId) ?? pendingQs[0] ?? questions[0] ?? null;
  const oldestPending = pendingQs.length > 0 ? pendingQs[pendingQs.length - 1] : null;
  const initials = (n: string) => n.split(/\s+/).map((w) => w[0]).slice(0, 2).join("").toUpperCase();
  const when = (iso: string) => {
    const mins = Math.max(1, Math.round((Date.now() - new Date(iso).getTime()) / 60000));
    if (mins < 60) return `${mins} min ago`;
    if (mins < 1440) return `${Math.round(mins / 60)} hours ago`;
    return new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short" });
  };
  const field = "w-full rounded border border-[#CDB8AC] bg-white px-4 text-base focus:border-[#B54E30] focus-visible:outline-none";
  const activeStudent = activeQ ? data.studentsDirectory.find((st) => st.name === activeQ.studentName) : undefined;
  const addSavedReply = () => {
    const t = (activeQ ? replyDrafts[activeQ.id] ?? "" : "").trim();
    if (!t || savedReplies.includes(t)) return;
    const next = [...savedReplies, t];
    setSavedReplies(next);
    try { localStorage.setItem("mimsy-admin-saved-replies", JSON.stringify(next)); } catch {}
    showToast("Saved as a reply on this device.");
  };

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="m-h2">Student progress</h1>
        <p className="m-0 mt-1 text-base text-[#6E5B53]">{k.totalStudents ?? data.studentsDirectory.length} active students</p>
      </div>

      <div className="flex flex-wrap gap-4" aria-busy={isLoading}>
        <section className="relative overflow-hidden flex-[1.4_1_360px] min-w-0 rounded-[10px] bg-[#3A241D] text-white p-6 flex items-center gap-6">
          <img src="/design/doily-peach.svg" alt="" aria-hidden="true" className="m-spin absolute max-w-none pointer-events-none w-[380px] right-[-160px] top-[-170px] opacity-[.16]" />
          <svg viewBox="0 0 120 120" className="relative w-[120px] h-[120px] flex-none -rotate-90" role="img" aria-label={`${pct}% finished`}>
            <circle cx="60" cy="60" r={R} fill="none" stroke="rgba(255,255,255,.15)" strokeWidth="12" />
            <circle cx="60" cy="60" r={R} fill="none" stroke="#F8CDB5" strokeWidth="12" strokeLinecap="round" strokeDasharray={C} strokeDashoffset={C * (1 - pct / 100)} style={{ transition: "stroke-dashoffset .8s ease" }} />
          </svg>
          <div className="relative flex flex-col gap-1">
            <span className="m-serif text-[40px] leading-none">{pct}%</span>
            <h2 className="m-0 text-[17px] font-semibold">Average completion rate</h2>
            <p className="m-0 text-[14px] text-[#EADCD2]">{k.trendLabel}</p>
          </div>
        </section>
        <section className="flex-[1_1_220px] min-w-0 rounded-[10px] bg-white border border-[#EADCD2] p-6 flex flex-col gap-1">
          <span className="flex items-center justify-between text-[15px] font-semibold">Active learners this week<TrendingUp className="w-5 h-5 text-[#B54E30]" aria-hidden="true" /></span>
          <span className="m-serif text-[40px] leading-[1.2]">{k.activeLearnersThisWeek}</span>
          <span className="text-[14px] text-[#6E5B53]">people</span>
        </section>
        <section className="flex-[1_1_220px] min-w-0 rounded-[10px] bg-[#F8CDB5] p-6 flex flex-col gap-1 outline-2 outline-dashed outline-[#B54E30] -outline-offset-[8px]">
          <span className="flex items-center justify-between text-[15px] font-semibold">Questions waiting<MessageSquare className="w-5 h-5 text-[#B54E30]" aria-hidden="true" /></span>
          <span className="m-serif text-[40px] leading-[1.2]">{k.unansweredQuestionsCount}</span>
          <span className="text-[14px]">{oldestPending ? `Oldest from ${when(oldestPending.createdAt)}` : "All answered"}</span>
        </section>
      </div>

      <section className="flex flex-col gap-4">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 className="m-h3">Students</h2>
          <label className="relative">
            <span className="sr-only">Search students</span>
            <Search className="w-5 h-5 text-[#6E5B53] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
            <input type="search" value={studentSearch} onChange={(e) => setStudentSearch(e.target.value)} placeholder="Name or course" className={`${field} min-h-[48px] pl-10 w-[260px]`} />
          </label>
        </div>
        <div className="overflow-x-auto rounded-lg border border-[#EADCD2] bg-white">
          <table className="w-full min-w-[760px] border-collapse text-left text-[15px]">
            <thead><tr className="bg-[#FBF4EE]">{["Student", "Course", "Progress", "Last watched", "Completed"].map((h) => (<th key={h} scope="col" className="px-4 py-3 font-semibold">{h}</th>))}</tr></thead>
            <tbody>
              {filteredStudents.length === 0 ? (
                <tr><td colSpan={5} className="px-4 py-8 text-center text-[#6E5B53]">{isLoading ? "Loading students..." : "No students match."}</td></tr>
              ) : filteredStudents.map((st) => (
                <tr key={st.id} className="border-t border-dashed border-[#EADCD2]">
                  <td className="px-4 py-3">
                    <button type="button" onClick={() => setSelectedStudent(st)} className="flex items-center gap-3 text-left font-semibold hover:text-[#B54E30]">
                      <span className="w-9 h-9 rounded-full overflow-hidden bg-[#3A241D] text-white text-[12px] flex items-center justify-center flex-none">{st.avatarUrl ? <img src={st.avatarUrl} alt="" className="w-full h-full object-cover" /> : initials(st.name)}</span>
                      {st.name}
                    </button>
                  </td>
                  <td className="px-4 py-3">{st.enrolledCourseTitle || "No course yet"}{st.otherCoursesCount ? <span className="text-[#6E5B53]"> +{st.otherCoursesCount}</span> : null}</td>
                  <td className="px-4 py-3 min-w-[160px]">
                    <div className="flex items-center gap-3"><div className="flex-1 h-2 rounded bg-[#EADCD2] overflow-hidden"><div className="h-full bg-[#B54E30]" style={{ width: `${st.percentComplete}%` }} /></div><span className="text-[14px] font-semibold w-10 text-right">{st.percentComplete}%</span></div>
                  </td>
                  <td className="px-4 py-3 text-[#6E5B53]">{st.lastWatchedLecture || "Not started"}</td>
                  <td className="px-4 py-3">{st.percentComplete >= 100 ? (st.estimatedCompletionDate || "Finished") : "In progress"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="flex flex-col gap-4">
        <h2 className="m-h3">Stitch questions</h2>
        {questions.length === 0 ? (
          <p className="m-0 rounded-lg bg-[#FBF4EE] px-5 py-6 text-[15px] text-[#6E5B53]">{isLoading ? "Loading questions..." : "No stitch questions yet."}</p>
        ) : (
          <div className="flex flex-wrap gap-6 items-start">
            <div className="flex-[0_1_300px] min-w-[260px] flex flex-col gap-2">
              {questions.map((q) => {
                const on = activeQ?.id === q.id;
                return (
                  <button key={q.id} type="button" aria-pressed={on} onClick={() => setActiveQuestionId(q.id)} className={`flex items-center gap-3 rounded-lg p-4 text-left border ${on ? "bg-[#FBF4EE] border-[#B54E30]" : "bg-white border-[#EADCD2]"}`}>
                    <span className="w-10 h-10 rounded-full bg-[#3A241D] text-white text-[13px] font-semibold flex items-center justify-center flex-none">{initials(q.studentName)}</span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center justify-between gap-2"><span className="text-[16px] font-semibold truncate">{q.studentName}</span>{q.status === "resolved" && <Check className="w-4 h-4 text-[#4E6248] flex-none" aria-label="Answered" />}</span>
                      <span className="block text-[14px] text-[#6E5B53] truncate">{q.courseTitle}, {q.lectureTitle}</span>
                      <span className="block text-[13px] text-[#6E5B53]">{when(q.createdAt)}</span>
                    </span>
                  </button>
                );
              })}
            </div>

            {activeQ && (
              <div className="flex-[1.4_1_380px] min-w-0 bg-white border border-[#EADCD2] rounded-[10px] p-6 flex flex-col gap-4">
                <p className="m-0 text-[15px] font-semibold">{activeQ.studentName}, {activeQ.lectureTitle}{activeQ.timestampLabel ? ` at ${activeQ.timestampLabel}` : ""}</p>
                <p className="m-0 rounded-lg bg-[#FBF4EE] px-4 py-3 text-[16px] leading-[1.55]">{activeQ.questionText}</p>
                {activeQ.status === "resolved" && activeQ.instructorReply && (
                  <p className="m-0 flex gap-2 rounded-lg bg-[#E5EDE1] px-4 py-3 text-[15px] text-[#4E6248]"><CheckCircle2 className="w-5 h-5 flex-none" aria-hidden="true" /><span><strong>Your reply: </strong>{activeQ.instructorReply}</span></p>
                )}
                <label htmlFor="reply-box" className="text-[15px] font-semibold">Your reply</label>
                <textarea id="reply-box" rows={4} value={replyDrafts[activeQ.id] ?? ""} onChange={(e) => setReplyDrafts((d) => ({ ...d, [activeQ.id]: e.target.value }))} placeholder="Write a reply" className={`${field} py-3`} />
                {savedReplies.length > 0 && (
                  <div className="flex flex-col gap-2">
                    <span className="text-[14px] text-[#6E5B53]">Saved replies</span>
                    <div className="flex flex-wrap gap-2">
                      {savedReplies.map((r) => (
                        <button key={r} type="button" onClick={() => setReplyDrafts((d) => ({ ...d, [activeQ.id]: r }))} className="min-h-[40px] max-w-full truncate px-4 rounded-full bg-[#FBF4EE] text-[14px] font-semibold">{r}</button>
                      ))}
                    </div>
                  </div>
                )}
                <div className="flex flex-wrap gap-3">
                  <button type="button" disabled={busyQuestionId === activeQ.id} onClick={() => void handleReplyAction(activeQ, true)} className="m-btn m-btn-clay disabled:opacity-60"><Send className="w-4 h-4" aria-hidden="true" />Send reply</button>
                  <button type="button" onClick={addSavedReply} className="m-btn m-btn-outline">Save as a reply</button>
                </div>
              </div>
            )}

            {activeStudent && (
              <aside className="flex-[1_1_240px] min-w-0 bg-[#FBF4EE] rounded-[10px] p-6 flex flex-col gap-4">
                <div className="flex items-center gap-3">
                  <span className="w-12 h-12 rounded-full bg-[#3A241D] text-white font-semibold flex items-center justify-center">{initials(activeStudent.name)}</span>
                  <div><p className="m-0 text-[16px] font-semibold">{activeStudent.name}</p><p className="m-0 text-[14px] text-[#6E5B53]">{activeStudent.skillLevel}</p></div>
                </div>
                <div><p className="m-0 text-[14px] font-semibold">Courses</p><p className="m-0 text-[15px] text-[#6E5B53]">{activeStudent.enrolledCourses.map((c) => `${c.title}, ${c.percentComplete}%`).join("; ") || "None"}</p></div>
                <div><p className="m-0 text-[14px] font-semibold">Patterns</p><p className="m-0 text-[15px] text-[#6E5B53]">{activeStudent.unlockedPatterns.map((pt) => pt.title).join(", ") || "None"}</p></div>
                <div><p className="m-0 text-[14px] font-semibold">Sessions</p><p className="m-0 text-[15px] text-[#6E5B53]">{activeStudent.liveSessionsCount} booked</p></div>
                <button type="button" onClick={() => setSelectedStudent(activeStudent)} className="m-btn m-btn-outline m-btn-sm bg-white">Full profile</button>
              </aside>
            )}
          </div>
        )}
      </section>

      {/* Student Detail Slide-Over Drawer */}
      {selectedStudent && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-[#261A17]/50"
          role="dialog"
          aria-modal="true"
          aria-labelledby="student-drawer-title"
        >
          <div ref={selectedStudentDialogRef} tabIndex={-1} className="m-reveal outline-none w-full max-w-md bg-[#FBF4EE] h-full border-l border-[#E6D6CC] shadow-[0_30px_80px_rgba(38,26,23,.35)] flex flex-col justify-between overflow-y-auto">
            <div className="p-6 space-y-6">
              <div className="flex items-start justify-between gap-3 pb-4 border-b border-[#EADCD2]">
                <div className="flex items-center gap-3">
                  <div className="h-12 w-12 shrink-0">
                    <MediaPlaceholder
                      type="portrait"
                      src={selectedStudent.avatarUrl || undefined}
                      aspectClassName="aspect-square"
                      compact
                      label={selectedStudent.name}
                      className="rounded-full h-full w-full"
                    />
                  </div>
                  <div>
                    <h3
                      id="student-drawer-title"
                      className="m-serif text-[22px] leading-[1.25] text-[#261A17]"
                    >
                      {selectedStudent.name}
                    </h3>
                    <p className="text-xs text-[#6E5B53]">
                      {selectedStudent.email} • {selectedStudent.skillLevel} Track
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setSelectedStudent(null)}
                  aria-label="Close student detail drawer"
                  className="p-1.5 rounded-full text-[#6E5B53] hover:bg-[#EADCD2]/60"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Course Progress Breakdown */}
              <div className="space-y-3">
                <h4 className="m-serif text-[18px] text-[#261A17]">
                  Course Completion Breakdown
                </h4>
                {selectedStudent.enrolledCourses.length === 0 ? (
                  <p className="text-xs text-[#7D6C63]">
                    No active course enrollments yet.
                  </p>
                ) : (
                  selectedStudent.enrolledCourses.map((course) => (
                    <div
                      key={course.slug}
                      className="rounded-md bg-white border border-[#EADCD2] p-3.5 space-y-2"
                    >
                      <div className="flex items-center justify-between text-xs font-semibold">
                        <span className="text-[#261A17]">{course.title}</span>
                        <span className="text-[#B54E30]">
                          {course.percentComplete}%
                        </span>
                      </div>
                      <div className="h-2 w-full rounded-full bg-[#EADCD2] overflow-hidden">
                        <div
                          className="h-full rounded-full bg-[#B54E30]"
                          style={{ width: `${course.percentComplete}%` }}
                        />
                      </div>
                      <p className="text-[11px] text-[#7D6C63]">
                        {course.completedCount}/{course.totalLectures} lectures
                        completed
                      </p>
                    </div>
                  ))
                )}
              </div>

              {/* Unlocked PDF Patterns */}
              <div className="space-y-3">
                <h4 className="m-serif text-[18px] text-[#261A17] flex items-center gap-1.5">
                  <FileText className="w-4 h-4 text-[#B54E30]" />
                  Unlocked PDF Patterns ({selectedStudent.unlockedPatternsCount})
                </h4>
                {selectedStudent.unlockedPatterns.length === 0 ? (
                  <p className="text-xs text-[#7D6C63]">
                    No unlocked patterns on record yet.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {selectedStudent.unlockedPatterns.map((pat) => (
                      <div
                        key={pat.slug}
                        className="rounded-md bg-white border border-[#EADCD2] px-3.5 py-2.5 flex items-center justify-between text-xs"
                      >
                        <div>
                          <p className="font-semibold text-[#261A17]">
                            {pat.title}
                          </p>
                          <p className="text-[11px] text-[#7D6C63] capitalize">
                            {pat.tier} tier
                          </p>
                        </div>
                        <span className="rounded-full bg-[#E5EDE1] px-2.5 py-0.5 font-semibold text-[#4E6248]">
                          {pat.percentComplete}% rows
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* 1-on-1 Coaching History */}
              <div className="space-y-3">
                <h4 className="m-serif text-[18px] text-[#261A17] flex items-center gap-1.5">
                  <Calendar className="w-4 h-4 text-[#B54E30]" />
                  1-on-1 Coaching History ({selectedStudent.liveSessionsCount})
                </h4>
                {selectedStudent.liveSessions.length === 0 ? (
                  <p className="text-xs text-[#7D6C63]">
                    No 1-on-1 coaching sessions booked yet.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {selectedStudent.liveSessions.map((sess) => (
                      <div
                        key={sess.id}
                        className="rounded-md bg-white border border-[#EADCD2] p-3 text-xs space-y-1"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-semibold text-[#261A17]">
                            {sess.topic}
                          </span>
                          <span className="rounded-full bg-[#FBF4EE] px-2 py-0.5 text-[10px] font-semibold text-[#9A4B30] capitalize">
                            {sess.status}
                          </span>
                        </div>
                        <p className="text-[#7D6C63]">
                          {sess.dateStr} • {sess.platform}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="p-5 border-t border-[#EADCD2] bg-white">
              <button
                type="button"
                onClick={() => setSelectedStudent(null)}
                className="w-full rounded-full bg-[#B54E30] hover:bg-[#7E3118] text-white py-2.5 text-sm font-semibold transition-colors"
              >
                Close Student Profile
              </button>
            </div>
          </div>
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
