"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  Calendar,
  Check,
  CheckCircle2,
  FileText,
  MessageSquare,
  Search,
  Send,
  TrendingUp,
  Users,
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

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#231915]">
          Student Progress &amp; Stitch Q&amp;A Monitor
        </h1>
        <p className="text-sm text-[#5E504A] mt-1">
          Track learner completion rates, student lecture milestones, and
          resolve community stitch questions.
        </p>
      </div>

      {/* 5.1 Top 3-Column Student Engagement KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 my-6">
        {/* KPI 1: Avg. Course Completion Rate */}
        <div className="bg-white border border-[#EFE4DD] rounded-2xl p-5 shadow-xs flex items-center justify-between gap-4">
          <div className="space-y-1.5">
            <p className="text-xs font-semibold uppercase tracking-wide text-[#5E504A]">
              Avg. Course Completion Rate
            </p>
            <p className="font-serif text-3xl font-bold text-[#231915]">
              {data.kpis.avgCompletionRate}%
            </p>
            <span className="inline-flex items-center gap-1 rounded-full bg-[#DCE3D6] px-2.5 py-0.5 text-[11px] font-semibold text-[#4D5E46]">
              <TrendingUp className="w-3 h-3" />
              {data.kpis.trendLabel}
            </span>
          </div>

          {/* Completion ring: drawn from the real average, not decoration */}
          <svg
            width="64"
            height="64"
            viewBox="0 0 64 64"
            className="shrink-0 -rotate-90"
            aria-hidden="true"
          >
            <circle cx="32" cy="32" r="26" fill="none" stroke="#EFE4DD" strokeWidth="7" />
            <circle
              cx="32"
              cy="32"
              r="26"
              fill="none"
              stroke={data.kpis.avgCompletionRate >= 80 ? "#6B8063" : "#9E4427"}
              strokeWidth="7"
              strokeLinecap="round"
              strokeDasharray={2 * Math.PI * 26}
              strokeDashoffset={
                2 * Math.PI * 26 * (1 - Math.min(100, Math.max(0, data.kpis.avgCompletionRate)) / 100)
              }
              style={{ transition: "stroke-dashoffset 0.6s ease" }}
            />
          </svg>
        </div>

        {/* KPI 2: Active Learners This Week */}
        <div className="bg-white border border-[#EFE4DD] rounded-2xl p-5 shadow-xs space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-semibold uppercase tracking-wide text-[#5E504A]">
              Active Learners This Week
            </p>
            <Users className="w-4 h-4 text-[#9E4427]" />
          </div>
          <p className="font-serif text-3xl font-bold text-[#231915]">
            {data.kpis.activeLearnersThisWeek}{" "}
            {data.kpis.activeLearnersThisWeek === 1 ? "Student" : "Students"}
          </p>
          <p className="text-xs text-[#5E504A]">
            {typeof data.kpis.totalStudents === "number"
              ? `of ${data.kpis.totalStudents} signed in or studied in the last 7 days`
              : "Signed in or studied in the last 7 days"}
          </p>
        </div>

        {/* KPI 3: Unanswered Stitch Questions */}
        <div className="bg-[#FFF9F2] border border-[#F59E0B]/40 rounded-2xl p-5 shadow-xs space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-semibold uppercase tracking-wide text-[#92400E]">
              Unanswered Stitch Questions
            </p>
            <MessageSquare className="w-4 h-4 text-[#D97706]" />
          </div>
          <p className="font-serif text-3xl font-bold text-[#231915]">
            {data.kpis.unansweredQuestionsCount} Pending
          </p>
          <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#92400E]">
            {data.kpis.unansweredQuestionsCount > 0 ? (
              <>
                <AlertTriangle className="w-3.5 h-3.5 text-[#D97706]" />
                Immediate troubleshooting required
              </>
            ) : (
              <span className="text-[#4D5E46]">All stitch questions answered</span>
            )}
          </p>
        </div>
      </div>

      {/* Main 2-Column Split */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Left 7 Columns — 5.2 Student Progress Directory */}
        <section className="xl:col-span-7 bg-white border border-[#EFE4DD] rounded-2xl p-6 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="font-serif text-xl font-bold text-[#231915]">
                Student Progress Directory
              </h2>
              <p className="text-xs sm:text-sm text-[#5E504A] mt-0.5">
                Real-time course progression, lecture milestones, and active
                student profiles.
              </p>
            </div>

            <div className="relative w-full sm:w-64 shrink-0">
              <Search className="w-4 h-4 text-[#7D6C63] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={studentSearch}
                onChange={(e) => setStudentSearch(e.target.value)}
                placeholder="Filter students by name or course..."
                className="w-full rounded-full border border-[#E6D6CC] bg-[#FAF6F2] pl-10 pr-4 py-2 text-xs sm:text-sm text-[#231915] focus:border-[#C86442] focus:outline-none"
              />
            </div>
          </div>

          <div className="overflow-x-auto rounded-xl border border-[#EFE4DD]">
            <table className="w-full text-left border-collapse min-w-[700px]">
              <thead>
                <tr className="bg-[#F4E7E0] text-[#231915] text-[11px] font-bold uppercase tracking-wider">
                  <th className="px-4 py-3">Student</th>
                  <th className="px-4 py-3">Enrolled Course</th>
                  <th className="px-4 py-3">Progress Meter</th>
                  <th className="px-4 py-3">Last Watched</th>
                  <th className="px-4 py-3">Completion Date</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFE4DD] text-xs sm:text-sm">
                {filteredStudents.length === 0 ? (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-4 py-8 text-center text-sm text-[#5E504A]"
                    >
                      {isLoading
                        ? "Loading enrolled students from MongoDB..."
                        : studentSearch.trim()
                          ? `No students match "${studentSearch}".`
                          : "No students enrolled yet."}
                    </td>
                  </tr>
                ) : (
                  filteredStudents.map((stu) => {
                    const isHighProgress = stu.percentComplete >= 80;
                    return (
                      <tr key={stu.id} className="hover:bg-[#FAF6F2]/75">
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2.5">
                            <div className="h-9 w-9 shrink-0">
                              <MediaPlaceholder
                                type="portrait"
                                src={stu.avatarUrl || undefined}
                                aspectClassName="aspect-square"
                                compact
                                label="Avatar"
                                className="rounded-full h-full w-full"
                              />
                            </div>
                            <div className="min-w-0">
                              <p className="font-serif font-bold text-[#231915] truncate">
                                {stu.name}
                              </p>
                              <p className="text-[11px] text-[#7D6C63]">
                                {stu.skillLevel}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="px-4 py-3 font-medium text-[#231915]">
                          {stu.enrolledCourseTitle}
                          {(stu.otherCoursesCount ?? 0) > 0 && (
                            <span className="block mt-0.5 text-[11px] font-semibold text-[#9E4427]">
                              +{stu.otherCoursesCount} more course
                              {stu.otherCoursesCount === 1 ? "" : "s"}
                            </span>
                          )}
                        </td>

                        <td className="px-4 py-3 min-w-[165px]">
                          {stu.totalLecturesCount === 0 ? (
                            <span className="text-[11px] font-semibold text-[#7D6C63]">
                              Not enrolled in a course
                            </span>
                          ) : (
                          <>
                          <div className="flex items-center justify-between text-[11px] font-semibold mb-1">
                            <span
                              className={
                                isHighProgress
                                  ? "text-[#4D5E46]"
                                  : "text-[#9E4427]"
                              }
                            >
                              {stu.percentComplete}%
                            </span>
                            <span className="text-[#7D6C63]">
                              {stu.completedLecturesCount}/
                              {stu.totalLecturesCount} Lectures
                            </span>
                          </div>
                          <div className="h-2 w-full rounded-full bg-[#EFE4DD] overflow-hidden">
                            <div
                              className={`h-full rounded-full transition-all duration-300 ${
                                isHighProgress ? "bg-[#6B8063]" : "bg-[#9E4427]"
                              }`}
                              style={{ width: `${stu.percentComplete}%` }}
                            />
                          </div>
                          </>
                          )}
                        </td>

                        <td className="px-4 py-3 text-xs text-[#5E504A]">
                          {stu.lastWatchedLecture}
                        </td>

                        <td className="px-4 py-3 text-xs font-medium text-[#231915] whitespace-nowrap">
                          {stu.estimatedCompletionDate}
                        </td>

                        <td className="px-4 py-3 text-right whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => setSelectedStudent(stu)}
                            className="rounded-lg border border-[#DFC7BA] bg-white hover:border-[#C86442] px-3 py-1.5 text-xs font-semibold text-[#231915] transition-colors"
                          >
                            View Profile
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </section>

        {/* Right 5 Columns — 5.3 Stitch Q&A & Troubleshooting Inbox */}
        <section className="xl:col-span-5 bg-white border border-[#EFE4DD] rounded-2xl p-6 shadow-xs flex flex-col justify-between space-y-4">
          <div>
            <h2 className="font-serif text-xl font-bold text-[#231915]">
              Stitch Q&amp;A &amp; Troubleshooting Inbox
            </h2>
            <p className="text-xs sm:text-sm text-[#5E504A] mt-0.5">
              Replaces manual WhatsApp DMs • Direct lecture Q&amp;A.
            </p>
          </div>

          <div className="space-y-4 max-h-[680px] overflow-y-auto pr-1">
            {data.stitchQuestions.length === 0 ? (
              <div className="rounded-xl bg-[#FAF6F2] border border-[#EFE4DD] p-6 text-center text-sm text-[#5E504A]">
                {isLoading
                  ? "Loading student stitch questions..."
                  : "No stitch questions submitted yet."}
              </div>
            ) : (
              data.stitchQuestions.map((q) => {
              const firstName = q.studentName.split(" ")[0] || "student";
              const isResolved = q.status === "resolved";
              const isBusy = busyQuestionId === q.id;

              return (
                <article
                  key={q.id}
                  className="bg-[#FAF6F2] border border-[#EFE4DD] rounded-xl p-4 space-y-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="h-9 w-9 shrink-0">
                        <MediaPlaceholder
                          type="portrait"
                          aspectClassName="aspect-square"
                          compact
                          label={q.studentName}
                          className="rounded-full h-full w-full"
                        />
                      </div>
                      <div className="min-w-0">
                        <p className="font-serif font-bold text-sm text-[#231915] truncate">
                          {q.studentName}
                        </p>
                        <p className="text-[11px] font-medium text-[#9E4427] truncate">
                          {q.courseTitle} • {q.lectureTitle} ({q.timestampLabel})
                        </p>
                      </div>
                    </div>

                    {isResolved ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#DCE3D6] px-2.5 py-0.5 text-[11px] font-semibold text-[#4D5E46] shrink-0">
                        Resolved ✓
                      </span>
                    ) : (
                      <span className="rounded-full bg-[#FEF3C7] px-2.5 py-0.5 text-[11px] font-semibold text-[#92400E] shrink-0">
                        Pending
                      </span>
                    )}
                  </div>

                  <p className="text-xs sm:text-sm text-[#231915] leading-relaxed">
                    {q.questionText}
                  </p>

                  {isResolved ? (
                    <div className="rounded-xl bg-[#F4E7E0]/80 border border-[#EBD7CC] p-3 text-xs text-[#231915]">
                      <strong className="text-[#9A4B30]">
                        Mimsy&apos;s Saved Reply:
                      </strong>{" "}
                      {q.instructorReply}
                    </div>
                  ) : (
                    <div className="space-y-2.5 pt-1">
                      <textarea
                        rows={2}
                        value={replyDrafts[q.id] ?? ""}
                        onChange={(e) =>
                          setReplyDrafts((prev) => ({
                            ...prev,
                            [q.id]: e.target.value,
                          }))
                        }
                        placeholder={`Type reply to ${firstName}... (e.g., Try pulling the tail slowly while holding base flat)`}
                        className="w-full rounded-xl border border-[#E5D8D0] bg-white p-3 text-xs sm:text-sm text-[#231915] focus:border-[#C86442] focus:outline-none"
                      />

                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => void handleReplyAction(q, true)}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-[#9E4427] hover:bg-[#85381F] disabled:opacity-60 text-white px-4 py-2 text-xs font-semibold transition-colors"
                        >
                          <Send className="w-3.5 h-3.5" />
                          Send Reply
                        </button>

                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => void handleReplyAction(q, true)}
                          className="inline-flex items-center gap-1 rounded-xl border border-[#4D5E46] bg-white hover:bg-[#DCE3D6]/40 disabled:opacity-60 text-[#4D5E46] px-3.5 py-2 text-xs font-semibold transition-colors"
                        >
                          <Check className="w-3.5 h-3.5" />✓ Mark Resolved
                        </button>
                      </div>
                    </div>
                  )}
                </article>
              );
            })
            )}
          </div>
        </section>
      </div>

      {/* Student Detail Slide-Over Drawer */}
      {selectedStudent && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-[#231915]/50 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="student-drawer-title"
        >
          <div ref={selectedStudentDialogRef} tabIndex={-1} className="outline-none w-full max-w-md bg-[#FAF6F2] h-full border-l border-[#E6D6CC] shadow-2xl flex flex-col justify-between overflow-y-auto">
            <div className="p-6 space-y-6">
              <div className="flex items-start justify-between gap-3 pb-4 border-b border-[#EBD7CC]">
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
                      className="font-serif text-xl font-bold text-[#231915]"
                    >
                      {selectedStudent.name}
                    </h3>
                    <p className="text-xs text-[#5E504A]">
                      {selectedStudent.email} • {selectedStudent.skillLevel} Track
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setSelectedStudent(null)}
                  aria-label="Close student detail drawer"
                  className="p-1.5 rounded-full text-[#5E504A] hover:bg-[#EBD7CC]/60"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Course Progress Breakdown */}
              <div className="space-y-3">
                <h4 className="font-serif text-base font-bold text-[#231915]">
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
                      className="rounded-xl bg-white border border-[#EFE4DD] p-3.5 space-y-2"
                    >
                      <div className="flex items-center justify-between text-xs font-semibold">
                        <span className="text-[#231915]">{course.title}</span>
                        <span className="text-[#9E4427]">
                          {course.percentComplete}%
                        </span>
                      </div>
                      <div className="h-2 w-full rounded-full bg-[#EFE4DD] overflow-hidden">
                        <div
                          className="h-full rounded-full bg-[#9E4427]"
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
                <h4 className="font-serif text-base font-bold text-[#231915] flex items-center gap-1.5">
                  <FileText className="w-4 h-4 text-[#9E4427]" />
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
                        className="rounded-xl bg-white border border-[#EFE4DD] px-3.5 py-2.5 flex items-center justify-between text-xs"
                      >
                        <div>
                          <p className="font-semibold text-[#231915]">
                            {pat.title}
                          </p>
                          <p className="text-[11px] text-[#7D6C63] capitalize">
                            {pat.tier} tier
                          </p>
                        </div>
                        <span className="rounded-full bg-[#DCE3D6] px-2.5 py-0.5 font-semibold text-[#4D5E46]">
                          {pat.percentComplete}% rows
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* 1-on-1 Coaching History */}
              <div className="space-y-3">
                <h4 className="font-serif text-base font-bold text-[#231915] flex items-center gap-1.5">
                  <Calendar className="w-4 h-4 text-[#9E4427]" />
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
                        className="rounded-xl bg-white border border-[#EFE4DD] p-3 text-xs space-y-1"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-semibold text-[#231915]">
                            {sess.topic}
                          </span>
                          <span className="rounded-full bg-[#F4E7E0] px-2 py-0.5 text-[10px] font-semibold text-[#9A4B30] capitalize">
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

            <div className="p-5 border-t border-[#EBD7CC] bg-white">
              <button
                type="button"
                onClick={() => setSelectedStudent(null)}
                className="w-full rounded-full bg-[#9E4427] hover:bg-[#85381F] text-white py-2.5 text-sm font-semibold transition-colors"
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
