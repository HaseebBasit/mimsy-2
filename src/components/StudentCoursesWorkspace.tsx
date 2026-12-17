"use client";
/* eslint-disable @next/next/no-img-element */

import { announcePaymentSubmitted } from "@/lib/paymentSubmitted";
import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  BadgeCheck,
  ChevronLeft,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Download,
  FileText,
  Lock,
  Play,
  Send,
  X,
} from "lucide-react";
import { MediaPlaceholder } from "@/components/MediaPlaceholder";
import { CourseReceiptModal } from "@/components/CourseReceiptModal";
import { CourseWelcomeDialog } from "@/components/CourseWelcomeDialog";
import { useAuth } from "@/context/AuthContext";
import {
  type StudentCatalogCourse,
} from "@/data/studentCourses";
import {
  fetchCourseQuestionsApi,
  fetchStudentCourseCatalog,
  openStudentCourseApi,
  postCourseQuestionApi,
  resolveApiAssetUrl,
  submitCourseReceipt,
  toggleCatalogLectureApi,
} from "@/lib/api";

type CatalogFilter =
  | "All Courses"
  | "Unlocked & Active"
  | "Pending Verification"
  | "Available to Enroll";



interface StudentCoursesWorkspaceProps {
  initialCourseSlug?: string;
}

export function StudentCoursesWorkspace({
  initialCourseSlug,
}: StudentCoursesWorkspaceProps) {
  const playerSectionRef = useRef<HTMLElement | null>(null);

  const [courses, setCourses] = useState<StudentCatalogCourse[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filterTab, setFilterTab] = useState<CatalogFilter>("All Courses");
  const [receiptTargetCourse, setReceiptTargetCourse] =
    useState<StudentCatalogCourse | null>(null);
  const [activeCourseSlug] = useState<string>(
    initialCourseSlug || ""
  );
  const [activeLectureId, setActiveLectureId] = useState<string>("");
  const [activeChapterTime, setActiveChapterTime] = useState<string>("08:15");
  const [openModuleIndexes, setOpenModuleIndexes] = useState<number[]>([0]);
  const [qaInput, setQaInput] = useState("");
  const [qaComments, setQaComments] = useState<
    {
      author: string;
      text: string;
      time: string;
      instructorReply?: string;
      status?: string;
    }[]
  >([]);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const { user } = useAuth();
  const [welcomeCourse, setWelcomeCourse] = useState<{
    title: string;
    totalLectures: number;
    verifiedPurchase: boolean;
  } | null>(null);
  const openedCourseSlugs = useRef<Set<string>>(new Set());

  // Hydrate catalog strictly from backend API
  useEffect(() => {
    let active = true;
    async function loadCatalog() {
      const apiRes = await fetchStudentCourseCatalog();
      if (!active) return;

      if (apiRes.source === "api" && Array.isArray(apiRes.courses)) {
        setCourses(apiRes.courses);
      }
      setIsLoading(false);
    }
    void loadCatalog();
    return () => {
      active = false;
    };
  }, []);

  const filteredCourses = useMemo(() => {
    switch (filterTab) {
      case "Unlocked & Active":
        return courses.filter((c) => c.enrollmentStatus === "unlocked");
      case "Pending Verification":
        return courses.filter((c) => c.enrollmentStatus === "pending");
      case "Available to Enroll":
        return courses.filter((c) => c.enrollmentStatus === "locked");
      case "All Courses":
      default:
        return courses;
    }
  }, [courses, filterTab]);

  const activeCourse = useMemo(() => {
    const requested = courses.find(
      (c) => c.slug === activeCourseSlug && c.enrollmentStatus === "unlocked"
    );
    if (requested) return requested;
    return courses.find((c) => c.enrollmentStatus === "unlocked") ?? null;
  }, [courses, activeCourseSlug]);

  // The first time a student opens a course they own, celebrate it.
  const activeCourseSlugResolved = activeCourse?.slug;
  useEffect(() => {
    if (!activeCourse || openedCourseSlugs.current.has(activeCourse.slug)) return;
    openedCourseSlugs.current.add(activeCourse.slug);
    const { title, totalLectures } = activeCourse;
    void openStudentCourseApi(activeCourse.slug).then((res) => {
      if (res?.firstOpen) {
        setWelcomeCourse({
          title,
          totalLectures,
          verifiedPurchase: res.verifiedPurchase,
        });
      }
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- run once per course
  }, [activeCourseSlugResolved]);

  const currentLecture = useMemo(() => {
    if (!activeCourse) return null;
    const allLectures = activeCourse.modules.flatMap((m) => m.lectures);
    return (
      allLectures.find((l) => l.id === activeLectureId) ||
      allLectures.find((l) => l.id === activeCourse.lastWatchedLectureId) ||
      allLectures[0] ||
      null
    );
  }, [activeCourse, activeLectureId]);

  const activeModuleIndex = useMemo(() => {
    if (!activeCourse || !currentLecture) return 0;
    const found = activeCourse.modules.findIndex((m) =>
      m.lectures.some((l) => l.id === currentLecture.id)
    );
    return found >= 0 ? found : 0;
  }, [activeCourse, currentLecture]);


  const handleSubmitReceipt = async (payload: {
    paymentMethod: "Local Bank" | "JazzCash" | "EasyPaisa";
    transactionId: string;
    receiptImageUrl: string;
    receiptFile?: File | null;
  }) => {
    if (!receiptTargetCourse) return;
    const targetSlug = receiptTargetCourse.slug;

    const res = await submitCourseReceipt(targetSlug, payload);
    const submittedOrder = res.order;
    if (res.error || res.source !== "api" || !submittedOrder) {
      setToastMessage(
        res.error || "Unable to submit payment receipt. Please try again."
      );
      return;
    }

    setCourses((prev) =>
      prev.map((c) =>
        c.slug === targetSlug
          ? {
              ...c,
              enrollmentStatus: "pending",
              pendingOrder: submittedOrder,
            }
          : c
      )
    );

    setReceiptTargetCourse(null);
    setToastMessage(
      `Receipt submitted for ${receiptTargetCourse.title}! Status: Receipt Under Review.`
    );
    announcePaymentSubmitted({ kind: "course", title: receiptTargetCourse.title });
  };

  const handleToggleLectureComplete = async () => {
    if (!activeCourse || !currentLecture) return;
    const slug = activeCourse.slug;
    const lectureId = currentLecture.id;

    const apiRes = await toggleCatalogLectureApi(
      slug,
      lectureId,
      currentLecture.title
    );

    setCourses((prev) =>
      prev.map((c) => {
        if (c.slug !== slug) return c;

        if (apiRes.source === "api" && apiRes.completedLectureIds) {
          return {
            ...c,
            completedLectureIds: apiRes.completedLectureIds,
            percentComplete: apiRes.percentComplete ?? c.percentComplete,
            lastWatchedLectureId: lectureId,
            lastWatchedLectureTitle: currentLecture.title,
          };
        }

        const exists = c.completedLectureIds.includes(lectureId);
        const nextIds = exists
          ? c.completedLectureIds.filter((id) => id !== lectureId)
          : [...c.completedLectureIds, lectureId];
        const nextPercent = Math.min(
          100,
          Math.round((nextIds.length / Math.max(1, c.totalLectures)) * 100)
        );

        return {
          ...c,
          completedLectureIds: nextIds,
          percentComplete: nextPercent,
          lastWatchedLectureId: lectureId,
          lastWatchedLectureTitle: currentLecture.title,
        };
      })
    );
  };

  const toggleModuleAccordion = (idx: number) => {
    setOpenModuleIndexes((prev) =>
      prev.includes(idx) ? prev.filter((i) => i !== idx) : [...prev, idx]
    );
  };

  useEffect(() => {
    let active = true;
    if (!activeCourseSlug) return;
    fetchCourseQuestionsApi(activeCourseSlug).then((res) => {
      if (!active) return;
      if (res.source === "api" && res.questions.length > 0) {
        setQaComments(
          res.questions.map((q) => ({
            author: q.studentName,
            text: q.questionText,
            time: `${q.lectureTitle} (${q.timestampLabel})`,
            instructorReply: q.instructorReply,
            status: q.status,
          }))
        );
      }
    });
    return () => {
      active = false;
    };
  }, [activeCourseSlug]);

  const handlePostComment = async (e: React.FormEvent) => {
    e.preventDefault();
    const text = qaInput.trim();
    if (!text) return;

    const lectureTitle = currentLecture?.title || "Course Lecture";
    const apiRes = activeCourse
      ? await postCourseQuestionApi(activeCourse.slug, {
          lectureTitle,
          timestampLabel: activeChapterTime,
          questionText: text,
        })
      : { source: "fallback" as const };

    setQaComments((prev) => [
      {
        author:
          apiRes.source === "api" ? apiRes.question.studentName : "You",
        text,
        time: `${lectureTitle} (${activeChapterTime}) • Just now`,
        instructorReply:
          apiRes.source === "api" ? apiRes.question.instructorReply : "",
        status: "pending",
      },
      ...prev,
    ]);
    setQaInput("");
    setToastMessage("Stitch question sent to Mimsy's troubleshooting inbox!");
  };

  const isCurrentCompleted = Boolean(
    activeCourse &&
      currentLecture &&
      activeCourse.completedLectureIds.includes(currentLecture.id)
  );

  const handleDownloadLecturePdf = () => {
    const rawPdfUrl = String(currentLecture?.pdfGuideUrl || "").trim();
    if (
      rawPdfUrl &&
      (rawPdfUrl.startsWith("https://") ||
        rawPdfUrl.startsWith("http://") ||
        rawPdfUrl.startsWith("/uploads/"))
    ) {
      const resolvedUrl = resolveApiAssetUrl(rawPdfUrl);

      window.open(resolvedUrl, "_blank", "noopener,noreferrer");
      setToastMessage('Opening "Magic Ring Stitch Guide.pdf"!');
      return;
    }

    setToastMessage('Downloading "Magic Ring Stitch Guide.pdf"!');
  };

  const COVERS = ["/design/cardigan.jpg", "/design/shell.jpg", "/design/coasters.jpg", "/design/rabbit.jpg", "/design/tote.jpg", "/design/shawl.jpg"];
  const allLectures = activeCourse ? activeCourse.modules.flatMap((m) => m.lectures) : [];
  const lectureIndex = currentLecture ? allLectures.findIndex((l) => l.id === currentLecture.id) : -1;
  const goToLecture = (idx: number) => {
    const target = allLectures[idx];
    if (target) setActiveLectureId(target.id);
  };
  const handleCompleteAndContinue = async () => {
    if (!isCurrentCompleted) await handleToggleLectureComplete();
    if (lectureIndex >= 0 && lectureIndex < allLectures.length - 1) goToLecture(lectureIndex + 1);
  };
  const unlockedList = courses.filter((c) => c.enrollmentStatus === "unlocked");
  const resumeCourse = unlockedList.find((c) => c.percentComplete < 100) ?? unlockedList[0] ?? null;
  const resumeLecture = resumeCourse ? resumeCourse.modules.flatMap((m) => m.lectures).find((l) => l.id === resumeCourse.lastWatchedLectureId) ?? resumeCourse.modules[0]?.lectures[0] : null;
  const lecturesLeft = unlockedList.reduce((n, c) => n + Math.max(0, c.totalLectures - c.completedLectureIds.length), 0);
  const cardShell = "m-lift flex flex-col bg-white rounded-lg overflow-hidden border border-[#EADCD2]";
  const showPlayer = Boolean(initialCourseSlug);

  return (
    <div className="flex flex-col gap-8">
      {!showPlayer && (
        <>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h1 className="m-h2">My courses</h1>
              <p className="m-0 mt-1 text-base text-[#6E5B53]">
                {isLoading ? "Loading your courses..." : `${unlockedList.length} unlocked${courses.some((c) => c.enrollmentStatus === "pending") ? ", some waiting for payment approval" : ""}.`}
              </p>
            </div>
            <div role="tablist" aria-label="Filter courses" className="flex flex-wrap gap-2">
              {(["All Courses", "Unlocked & Active", "Pending Verification", "Available to Enroll"] as CatalogFilter[]).map((tab) => {
                const on = filterTab === tab;
                const label = { "All Courses": "All", "Unlocked & Active": "Unlocked", "Pending Verification": "Pending", "Available to Enroll": "Available" }[tab];
                return (
                  <button key={tab} type="button" role="tab" aria-selected={on} onClick={() => setFilterTab(tab)}
                    className={`min-h-[44px] px-4 rounded-full text-[15px] font-semibold border transition-colors ${on ? "bg-[#B54E30] border-[#B54E30] text-white" : "bg-white border-[#CDB8AC] hover:border-[#B54E30]"}`}>{label}</button>
                );
              })}
            </div>
          </div>

          {resumeCourse && filterTab === "All Courses" && (
            <section aria-label="Pick up where you stopped" className="relative overflow-hidden rounded-[10px] bg-[#3A241D] flex flex-wrap">
              <div className="relative flex-[1_1_320px] min-h-[300px]">
                <img src={COVERS[0]} alt={resumeCourse.title} className="absolute inset-0 w-full h-full object-cover" />
              </div>
              <div className="relative overflow-hidden flex-[1.3_1_380px] min-w-0 p-[clamp(24px,3vw,40px)] flex flex-col gap-4 justify-center">
                <img src="/design/doily-peach.svg" alt="" aria-hidden="true" className="m-spin absolute max-w-none pointer-events-none w-[520px] right-[-220px] bottom-[-260px] opacity-[.16]" />
                <span className="relative text-[15px] font-semibold text-[#F8CDB5]">Pick up where you stopped</span>
                <h2 className="relative m-0 m-serif text-[clamp(30px,3vw,42px)] leading-[1.15] text-white">{resumeLecture?.title || resumeCourse.title}</h2>
                <p className="relative m-0 text-base text-[#EADCD2]">{resumeCourse.title}, {resumeCourse.completedLectureIds.length} of {resumeCourse.totalLectures} lectures watched</p>
                {resumeLecture && resumeLecture.timestamps.length > 0 && (
                  <ul className="relative m-0 p-0 list-none flex flex-wrap gap-2">
                    {resumeLecture.timestamps.slice(0, 3).map((t) => (<li key={t.time} className="px-3 py-1.5 rounded bg-white/10 text-[14px] text-white">{t.label}</li>))}
                  </ul>
                )}
                <div className="relative"><Link href={`/dashboard/courses/${resumeCourse.slug}`} className="m-btn m-btn-peach m-btn-lg"><Play className="w-4 h-4 fill-current" aria-hidden="true" />Continue watching</Link></div>
              </div>
            </section>
          )}

          {isLoading ? (
            <div className="grid gap-6" style={{ gridTemplateColumns: "repeat(auto-fill,minmax(min(100%,280px),1fr))" }} aria-busy="true">
              {[1, 2, 3].map((n) => (<div key={n} className="h-[380px] rounded-lg bg-[#FBF4EE] animate-pulse" />))}
            </div>
          ) : filteredCourses.length === 0 ? (
            <div className="bg-[#FBF4EE] rounded-[10px] p-12 text-center flex flex-col items-center gap-4">
              <h2 className="m-h3">{courses.length === 0 ? "No courses yet" : "Nothing in this list"}</h2>
              <Link href="/courses" className="m-btn m-btn-clay">Browse courses</Link>
            </div>
          ) : (
            <div className="grid gap-6" style={{ gridTemplateColumns: "repeat(auto-fill,minmax(min(100%,280px),1fr))" }}>
              {filteredCourses.map((course, i) => {
                const done = course.enrollmentStatus === "unlocked" && course.percentComplete >= 100;
                return (
                  <article key={course.slug} className={cardShell}>
                    <div className="relative">
                      <img src={COVERS[(i + 1) % COVERS.length]} alt={course.title} className="block w-full aspect-[4/3] object-cover" />
                      {course.enrollmentStatus === "pending" && <span className="m-tag bg-[#FBF4EE] absolute left-3 top-3"><Clock className="w-4 h-4" aria-hidden="true" />Verification pending</span>}
                      {done && <span className="m-tag bg-[#E5EDE1] text-[#4E6248] absolute left-3 top-3"><BadgeCheck className="w-4 h-4" aria-hidden="true" />Completed</span>}
                      {course.enrollmentStatus === "locked" && <span className="m-tag bg-white absolute left-3 top-3"><Lock className="w-4 h-4" aria-hidden="true" />Not enrolled</span>}
                    </div>
                    <div className="flex flex-col gap-3 p-6 flex-1">
                      <h2 className="m-serif m-0 text-[24px] leading-[1.25]">{course.title}</h2>
                      {course.enrollmentStatus === "unlocked" ? (
                        <>
                          <p className="m-0 text-[15px] text-[#6E5B53]">{course.completedLectureIds.length} of {course.totalLectures} lectures</p>
                          <div className="h-2 rounded bg-[#EADCD2]"><div className="h-2 rounded bg-[#B54E30] transition-all duration-500" style={{ width: `${course.percentComplete}%` }} /></div>
                          <div className="mt-auto pt-2"><Link href={`/dashboard/courses/${course.slug}`} className={`m-btn w-full ${done ? "m-btn-outline" : "m-btn-clay"}`}>{done ? "Watch again" : "Continue watching"}</Link></div>
                        </>
                      ) : course.enrollmentStatus === "pending" ? (
                        <>
                          <p className="m-0 text-[15px] leading-[1.55] text-[#6E5B53]">
                            Receipt sent{course.pendingOrder ? ` ${new Date(course.pendingOrder.submittedAt).toLocaleDateString("en-GB", { day: "numeric", month: "long" })}, transaction ${course.pendingOrder.transactionId}` : ""}. It usually takes less than a day.
                          </p>
                        </>
                      ) : (
                        <>
                          <p className="m-0 text-[15px] text-[#6E5B53]">{course.totalLectures} lectures, {course.pdfCount} PDFs</p>
                          <div className="mt-auto pt-2 flex items-center justify-between gap-3">
                            <span className="text-[17px] font-semibold">Rs {course.pricePKR.toLocaleString()} / ${course.priceUSD}</span>
                            <button type="button" onClick={() => setReceiptTargetCourse(course)} className="m-btn m-btn-clay">Enroll</button>
                          </div>
                        </>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          {unlockedList.length > 0 && lecturesLeft > 0 && (
            <section className="rounded-[10px] bg-[#F8CDB5] p-[clamp(24px,3vw,36px)] flex flex-wrap items-center justify-between gap-5 outline-2 outline-dashed outline-[#B54E30] -outline-offset-[10px]">
              <div className="flex flex-col gap-2 max-w-[640px]">
                <span className="m-tag bg-white self-start"><Clock className="w-4 h-4" aria-hidden="true" />{lecturesLeft} lectures left</span>
                <h2 className="m-h3">Keep going, one lecture at a time</h2>
                <p className="m-0 text-base leading-[1.55]">Finish your unlocked courses, or add a new one when you are ready.</p>
              </div>
              <Link href="/courses" className="m-btn m-btn-cocoa m-btn-lg">Browse courses</Link>
            </section>
          )}
        </>
      )}

      {showPlayer && !isLoading && (!activeCourse || !currentLecture) && (
        <div className="bg-[#FBF4EE] rounded-[10px] p-12 text-center flex flex-col items-center gap-4">
          <h1 className="m-h3">This course is not unlocked yet</h1>
          <p className="m-0 text-base text-[#6E5B53]">If you sent a receipt, it unlocks as soon as Mimsy approves it.</p>
          <Link href="/dashboard/courses" className="m-btn m-btn-clay">Back to my courses</Link>
        </div>
      )}

      {showPlayer && activeCourse && currentLecture && (
        <section ref={playerSectionRef} className="flex flex-col gap-6">
          <div>
            <Link href="/dashboard/courses" className="inline-flex items-center gap-2 text-[15px] font-semibold text-[#B54E30] mb-3"><ChevronLeft className="w-4 h-4" aria-hidden="true" />My courses</Link>
            <h1 className="m-h2">{activeCourse.title}</h1>
            <p className="m-0 mt-1 text-base text-[#6E5B53]">Lecture {lectureIndex + 1} of {allLectures.length}, {currentLecture.title}</p>
          </div>

          <div className="flex flex-wrap gap-x-8 gap-y-8 items-start">
            <div className="flex-[2_1_560px] min-w-0 flex flex-col gap-6">
              <MediaPlaceholder type="video" youtubeId={currentLecture.youtubeId} aspectClassName="aspect-video" playButtonVariant="terracotta" label={currentLecture.title} durationBadge={`${currentLecture.durationMins} min`} className="rounded-[10px] overflow-hidden" />

              {currentLecture.timestamps.length > 0 && (
                <div className="flex flex-wrap gap-2" role="group" aria-label="Chapters">
                  {currentLecture.timestamps.map((m) => {
                    const on = activeChapterTime === m.time;
                    return (
                      <button key={m.time} type="button" onClick={() => setActiveChapterTime(m.time)} aria-pressed={on}
                        className={`min-h-[44px] px-4 rounded text-[15px] border transition-colors ${on ? "bg-[#F8CDB5] border-[#B54E30]" : "bg-[#FBF4EE] border-transparent hover:border-[#CDB8AC]"}`}>
                        <span className="font-semibold text-[#B54E30] mr-2">{m.time}</span>{m.label}
                      </button>
                    );
                  })}
                </div>
              )}

              <div className="flex flex-wrap justify-between gap-3">
                <button type="button" disabled={lectureIndex <= 0} onClick={() => goToLecture(lectureIndex - 1)} className="m-btn m-btn-outline disabled:opacity-50">Previous lecture</button>
                <button type="button" onClick={() => void handleCompleteAndContinue()} className="m-btn m-btn-clay">
                  {isCurrentCompleted ? (lectureIndex < allLectures.length - 1 ? "Next lecture" : "Completed") : lectureIndex < allLectures.length - 1 ? "Mark complete and continue" : "Mark complete"}
                </button>
              </div>

              {currentLecture.notes && <p className="m-0 text-[17px] leading-[1.65] text-[#6E5B53]">{currentLecture.notes}</p>}

              <section className="flex flex-col gap-3">
                <h2 className="m-h3">PDF downloads</h2>
                <div className="flex items-center justify-between gap-4 bg-[#FBF4EE] rounded-lg px-5 py-4">
                  <div className="flex items-center gap-3 min-w-0">
                    <FileText className="w-6 h-6 text-[#B54E30] shrink-0" aria-hidden="true" />
                    <div className="min-w-0"><p className="m-0 text-[16px] font-semibold truncate">{currentLecture.title} guide</p><p className="m-0 text-[14px] text-[#6E5B53]">PDF</p></div>
                  </div>
                  <button type="button" onClick={handleDownloadLecturePdf} className="m-btn m-btn-outline m-btn-sm bg-white"><Download className="w-4 h-4" aria-hidden="true" />Download</button>
                </div>
              </section>

              <section className="flex flex-col gap-4">
                <h2 className="m-h3">Ask a stitch question</h2>
                <form onSubmit={handlePostComment} className="flex flex-col gap-3">
                  <label htmlFor="qa-input" className="text-[15px] font-semibold">Your question</label>
                  <textarea id="qa-input" rows={3} value={qaInput} onChange={(e) => setQaInput(e.target.value)} placeholder="Say which row you are on and what you see"
                    className="w-full rounded border border-[#CDB8AC] bg-white px-4 py-3 text-base focus:border-[#B54E30] focus-visible:outline-none" />
                  <div><button type="submit" disabled={!qaInput.trim()} className="m-btn m-btn-clay disabled:opacity-50"><Send className="w-4 h-4" aria-hidden="true" />Send to Mimsy</button></div>
                </form>
                {qaComments.length > 0 && (
                  <ul className="m-0 p-0 list-none flex flex-col gap-4">
                    {qaComments.map((c, idx) => (
                      <li key={`${c.author}-${idx}`} className="flex flex-col gap-3">
                        <div className="flex gap-3">
                          <span className="w-10 h-10 rounded-full bg-[#3A241D] text-white text-[13px] font-semibold flex items-center justify-center flex-none">{c.author.slice(0, 2).toUpperCase()}</span>
                          <div className="bg-[#FBF4EE] rounded-lg px-4 py-3 flex-1"><p className="m-0 text-[14px] text-[#6E5B53]">{c.author}, {c.time}</p><p className="m-0 mt-1 text-base">{c.text}</p></div>
                        </div>
                        {c.instructorReply && (
                          <div className="flex gap-3 pl-[52px]">
                            <img src="/design/badge.png" alt="" className="w-10 h-10 rounded-full flex-none bg-[#FBF4EE]" />
                            <div className="bg-[#F8CDB5] rounded-lg px-4 py-3 flex-1"><p className="m-0 text-[14px]">Mimsy</p><p className="m-0 mt-1 text-base">{c.instructorReply}</p></div>
                          </div>
                        )}
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            </div>

            <aside className="flex-[1_1_300px] min-w-0 lg:sticky lg:top-6 flex flex-col gap-3">
              <div className="flex items-baseline justify-between gap-3">
                <h2 className="m-h3">Lectures</h2>
                <p className="m-0 text-[15px] text-[#6E5B53]">{activeCourse.completedLectureIds.length} of {activeCourse.totalLectures} watched</p>
              </div>
              <div className="h-2 rounded bg-[#EADCD2]"><div className="h-2 rounded bg-[#B54E30] transition-all duration-500" style={{ width: `${activeCourse.percentComplete}%` }} /></div>
              {activeCourse.modules.map((mod, modIdx) => {
                const isOpen = openModuleIndexes.includes(modIdx) || modIdx === activeModuleIndex;
                return (
                  <div key={mod.moduleTitle} className="border-b-2 border-dashed border-[#EADCD2]">
                    {activeCourse.modules.length > 1 && (
                      <button type="button" onClick={() => toggleModuleAccordion(modIdx)} aria-expanded={isOpen} className="w-full min-h-[48px] flex items-center justify-between gap-2 text-left text-[16px] font-semibold">
                        {mod.moduleTitle}{isOpen ? <ChevronUp className="w-4 h-4" aria-hidden="true" /> : <ChevronDown className="w-4 h-4" aria-hidden="true" />}
                      </button>
                    )}
                    {isOpen && (
                      <ol className="m-0 p-0 list-none flex flex-col gap-[2px] pb-2">
                        {mod.lectures.map((lec) => {
                          const n = allLectures.findIndex((l) => l.id === lec.id) + 1;
                          const isDone = activeCourse.completedLectureIds.includes(lec.id);
                          const on = lec.id === currentLecture.id;
                          return (
                            <li key={lec.id}>
                              <button type="button" onClick={() => setActiveLectureId(lec.id)} aria-current={on ? "true" : undefined}
                                className={`w-full min-h-[48px] px-3 rounded flex items-center gap-3 text-left text-[15px] transition-colors ${on ? "bg-[#F8CDB5] font-semibold" : "hover:bg-[#FBF4EE]"}`}>
                                <span className={`w-7 h-7 flex-none rounded-full flex items-center justify-center text-[13px] font-semibold ${isDone ? "bg-[#4E6248] text-white" : "bg-[#FBF4EE] text-[#6E5B53]"}`}>{isDone ? <Check className="w-4 h-4" aria-hidden="true" /> : n}</span>
                                <span className="flex-1 min-w-0">{lec.title}</span>
                                <span className="text-[14px] text-[#6E5B53]">{lec.durationMins} min</span>
                              </button>
                            </li>
                          );
                        })}
                      </ol>
                    )}
                  </div>
                );
              })}
            </aside>
          </div>
        </section>
      )}

      {/* Manual Transfer Screenshot Upload Modal */}
      <CourseReceiptModal
        course={receiptTargetCourse}
        onClose={() => setReceiptTargetCourse(null)}
        onSubmitReceipt={handleSubmitReceipt}
      />

      {/* Feedback Toast */}
      {welcomeCourse && (
        <CourseWelcomeDialog
          courseTitle={welcomeCourse.title}
          studentName={user?.name}
          totalLectures={welcomeCourse.totalLectures}
          verifiedPurchase={welcomeCourse.verifiedPurchase}
          onStart={() => {
            setWelcomeCourse(null);
            playerSectionRef.current?.scrollIntoView({ behavior: "smooth" });
          }}
        />
      )}

      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="m-reveal fixed bottom-5 right-5 z-50 bg-white border border-[#EADCD2] rounded-[10px] px-4 py-3 shadow-[0_20px_40px_rgba(58,36,29,.2)] flex items-center gap-3 max-w-sm"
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
            className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-lg text-[#6E5B53] hover:text-[#261A17]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
}
