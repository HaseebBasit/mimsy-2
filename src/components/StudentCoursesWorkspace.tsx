"use client";

import { announcePaymentSubmitted } from "@/lib/paymentSubmitted";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  BadgeCheck,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Download,
  FileText,
  Lock,
  MessageSquare,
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

type LessonTab = "notes" | "pdfs" | "qa";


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
  const [activeCourseSlug, setActiveCourseSlug] = useState<string>(
    initialCourseSlug || ""
  );
  const [activeLectureId, setActiveLectureId] = useState<string>("");
  const [activeChapterTime, setActiveChapterTime] = useState<string>("08:15");
  const [openModuleIndexes, setOpenModuleIndexes] = useState<number[]>([0]);
  const [lessonTab, setLessonTab] = useState<LessonTab>("notes");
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

  const handleSelectUnlockedCourse = (slug: string) => {
    setActiveCourseSlug(slug);
    const target = courses.find((c) => c.slug === slug);
    if (target) {
      setActiveLectureId(target.lastWatchedLectureId || "");
    }
    playerSectionRef.current?.scrollIntoView({ behavior: "smooth" });
  };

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

  return (
    <div className="space-y-10">
      {/* 1. Top Section: All Paid Courses Catalog & Enrollment Status */}
      <section aria-label="My Courses and Catalog">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div>
            <h1 className="font-serif font-bold text-3xl sm:text-4xl text-[#231915]">
              My Courses &amp; Masterclasses
            </h1>
            <p className="mt-1.5 text-sm sm:text-base text-[#5E504A]">
              Watch unlocked classes, check payment receipt reviews, or enroll in
              a new crochet track.
            </p>
          </div>

          {/* Filter Pills */}
          <div
            role="tablist"
            aria-label="Filter your courses"
            className="bg-[#F4E7E0] p-1 rounded-xl inline-flex flex-wrap gap-1 self-start"
          >
            {(
              [
                "All Courses",
                "Unlocked & Active",
                "Pending Verification",
                "Available to Enroll",
              ] as CatalogFilter[]
            ).map((tab) => {
              const active = filterTab === tab;
              const label =
                tab === "All Courses" ? `All Courses (${courses.length})` : tab;
              return (
                <button
                  key={tab}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setFilterTab(tab)}
                  className={`px-3.5 py-2 rounded-lg text-xs sm:text-sm transition-all ${
                    active
                      ? "bg-white text-[#231915] font-bold shadow-sm"
                      : "text-[#5E504A] hover:text-[#231915] font-medium"
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>

        {/* 3-Column Course Cards Grid */}
        {isLoading ? (
          <div className="mt-6 bg-white border border-[#EFE4DD] rounded-2xl p-10 text-center text-sm text-[#5E504A] mb-8">
            Loading courses catalog...
          </div>
        ) : filteredCourses.length === 0 ? (
          <div className="mt-6 bg-white border border-dashed border-[#D5C2B7] rounded-2xl p-10 text-center mb-8 space-y-2">
            <h2 className="font-serif font-bold text-xl text-[#231915]">
              {courses.length === 0
                ? "New courses are being filmed by Mimsy — check back soon!"
                : "No courses match this filter"}
            </h2>
            <p className="text-sm text-[#5E504A] max-w-md mx-auto">
              {courses.length === 0
                ? "As soon as Mimsy publishes video courses in the admin studio, they will appear right here."
                : "Switch back to All Courses to explore available masterclasses."}
            </p>
          </div>
        ) : (
        <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-5 mb-8 items-stretch">
          {filteredCourses.map((course) => {
            const isUnlocked = course.enrollmentStatus === "unlocked";
            const isPending = course.enrollmentStatus === "pending";

            return (
              <article
                key={course.slug}
                className="flex flex-col h-full bg-white border border-[#EFE4DD] rounded-2xl p-5 shadow-[0_4px_20px_rgba(35,25,21,0.04)] transition-all duration-300 ease-out hover:-translate-y-1 hover:shadow-[0_10px_28px_rgba(200,100,66,0.10)]"
              >
                <div className="flex-1">
                  <MediaPlaceholder
                    type="video"
                    aspectClassName="aspect-[16/10]"
                    showPlayButton={isUnlocked}
                    playButtonVariant="terracotta"
                    label={`${course.title} Preview`}
                    className="rounded-xl"
                  />

                  {/* Status Badge */}
                  <div className="mt-4 flex flex-wrap items-center gap-2">
                    {isUnlocked ? (
                      <>
                        {course.verifiedPurchase && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-[#231915] text-white">
                            <BadgeCheck className="w-3.5 h-3.5 text-[#DCE3D6]" aria-hidden="true" />
                            Verified Purchase
                          </span>
                        )}
                        <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-[#DCE3D6] text-[#4D5E46]">
                          ✓ Unlocked • {course.percentComplete}% Complete
                        </span>
                      </>
                    ) : isPending ? (
                      <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-[#FEF3C7] text-[#92400E]">
                        ⏳ Receipt Under Review
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-[#F4E7E0] text-[#5E504A]">
                        <Lock className="w-3 h-3" aria-hidden="true" />
                        Locked • Full Course Access
                      </span>
                    )}
                  </div>

                  <h2 className="mt-3 font-serif font-bold text-xl text-[#231915] leading-snug">
                    {course.title}
                  </h2>

                  <p className="mt-1.5 text-xs sm:text-sm text-[#5E504A] leading-relaxed">
                    {course.description}
                  </p>

                  {/* State-specific Progress / Pending Info / Price */}
                  {isUnlocked ? (
                    <div className="mt-4">
                      <div className="flex items-center justify-between text-xs font-bold mb-1.5">
                        <span className="text-[#5E504A]">
                          {course.completedLectureIds.length}/{course.totalLectures}{" "}
                          Lectures
                        </span>
                        <span className="text-[#9E4427]">
                          {course.percentComplete}%
                        </span>
                      </div>
                      <div className="w-full h-2 rounded-full bg-[#EFE4DD] overflow-hidden">
                        <div
                          className="h-full rounded-full bg-[#9E4427] transition-all duration-300"
                          style={{ width: `${course.percentComplete}%` }}
                        />
                      </div>
                    </div>
                  ) : isPending && course.pendingOrder ? (
                    <div className="mt-4 bg-[#FEF3C7]/60 border border-[#FDE68A] rounded-xl p-3 text-xs text-[#92400E] space-y-1">
                      <p className="font-bold">
                        TX ID: {course.pendingOrder.transactionId}
                      </p>
                      <p>
                        Submitted{" "}
                        {new Date(
                          course.pendingOrder.submittedAt
                        ).toLocaleDateString()}
                      </p>
                      <p>Waiting for Mimsy to verify your transfer screenshot</p>
                    </div>
                  ) : (
                    <div className="mt-4 pt-3 border-t border-[#EFE4DD] flex items-center justify-between text-xs sm:text-sm">
                      <div>
                        <span className="font-bold text-base text-[#9E4427]">
                          ${course.priceUSD}
                        </span>{" "}
                        <span className="text-[#5E504A]">
                          / PKR {course.pricePKR.toLocaleString()}
                        </span>
                      </div>
                      <span className="text-xs font-medium text-[#5E504A]">
                        {course.totalLectures} Lectures • {course.pdfCount} PDFs
                      </span>
                    </div>
                  )}
                </div>

                {/* Bottom Card CTA */}
                <div className="mt-auto pt-4 space-y-2">
                  {isUnlocked ? (
                    <button
                      type="button"
                      onClick={() => handleSelectUnlockedCourse(course.slug)}
                      className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#9E4427] hover:bg-[#85381F] text-white font-bold text-sm px-4 py-3 shadow-sm transition-all duration-200 active:scale-[0.98]"
                    >
                      <Play className="w-4 h-4 fill-current" aria-hidden="true" />
                      Continue Watching
                    </button>
                  ) : isPending ? (
                    <button
                      type="button"
                      disabled
                      className="w-full min-h-[44px] rounded-xl bg-[#EFE4DD] text-[#5E504A] font-bold text-sm px-4 py-3 cursor-not-allowed"
                    >
                      Verification Pending
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setReceiptTargetCourse(course)}
                      className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#9E4427] hover:bg-[#85381F] text-white font-bold text-sm px-4 py-3 shadow-sm transition-all duration-200 active:scale-[0.98]"
                    >
                      Buy Course • Upload Receipt
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
        )}
      </section>

      {/* 3. Bottom Section: Active Course Video Player & Curriculum Workspace */}
      {activeCourse && currentLecture && (
        <section
          ref={playerSectionRef}
          aria-label="Active Course Video Player"
          className="space-y-6 pt-4 border-t border-[#EBD7CC]"
        >
          {/* Course Progress Header Bar */}
          <div className="bg-white border border-[#EFE4DD] rounded-2xl p-5 shadow-card flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#F4E7E0] text-[#9E4427]">
                  {activeCourse.modules[activeModuleIndex]?.moduleTitle ||
                    "Module 3"}
                </span>
                {activeCourse.verifiedPurchase && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#231915] text-white">
                    <BadgeCheck className="w-3.5 h-3.5 text-[#DCE3D6]" aria-hidden="true" />
                    Verified Purchase
                  </span>
                )}
                <span className="text-xs font-bold text-[#4D5E46]">
                  Course Progress: {activeCourse.percentComplete}% Complete (
                  {activeCourse.completedLectureIds.length}/
                  {activeCourse.totalLectures} Lectures Watched)
                </span>
              </div>
              <h2 className="mt-2 font-serif font-bold text-xl sm:text-2xl text-[#231915]">
                {activeCourse.title} — {currentLecture.title}
              </h2>
            </div>

            <button
              type="button"
              onClick={() => void handleToggleLectureComplete()}
              aria-pressed={isCurrentCompleted}
              className={`shrink-0 min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition-colors ${
                isCurrentCompleted
                  ? "bg-[#DCE3D6] text-[#4D5E46]"
                  : "bg-[#9E4427] hover:bg-[#85381F] text-white shadow-sm"
              }`}
            >
              <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
              {isCurrentCompleted
                ? "Lecture Completed ✓"
                : "Mark Lecture Complete"}
            </button>
          </div>

          {/* 2-Column Player + Curriculum Layout */}
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 items-start">
            {/* Left 2 Columns: Player + Chapter Markers + Tabbed Lesson Drawer */}
            <div className="xl:col-span-2 space-y-5">
              <div className="bg-white border border-[#EFE4DD] rounded-2xl p-4 shadow-card space-y-4">
                <MediaPlaceholder
                  type="video"
                  youtubeId={currentLecture.youtubeId}
                  aspectClassName="aspect-video"
                  showPlayButton
                  playButtonVariant="terracotta"
                  durationBadge={`${currentLecture.durationMins} mins • ${activeChapterTime}`}
                  label="Gated Unlisted YouTube Player (1080p • 1.0x)"
                  className="rounded-xl"
                />

                {/* Clickable Stitch Chapter Markers */}
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-[#5E504A] mb-2 flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-[#9E4427]" aria-hidden="true" />
                    Stitch Chapter Markers
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {currentLecture.timestamps.map((marker) => {
                      const active = activeChapterTime === marker.time;
                      return (
                        <button
                          key={marker.time}
                          type="button"
                          onClick={() => setActiveChapterTime(marker.time)}
                          className={`min-h-[44px] px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors ${
                            active
                              ? "bg-[#9E4427] border-[#9E4427] text-white"
                              : "bg-[#FAF6F2] border-[#E5D8D0] text-[#231915] hover:border-[#9E4427]"
                          }`}
                        >
                          {marker.time} {marker.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Tabbed Lesson Drawer */}
              <div className="bg-white border border-[#EFE4DD] rounded-2xl p-5 shadow-card">
                <div
                  role="tablist"
                  aria-label="Lesson Tabs"
                  className="flex flex-wrap gap-4 border-b border-[#EFE4DD] pb-3"
                >
                  {(
                    [
                      { id: "notes", label: "Lesson Notes & Resources" },
                      { id: "pdfs", label: "PDF Attachments (1)" },
                      { id: "qa", label: "Stitch Q&A & Comments" },
                    ] as const
                  ).map((tab) => {
                    const active = lessonTab === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => setLessonTab(tab.id)}
                        className={`min-h-[44px] text-sm font-bold pb-1 border-b-2 transition-colors ${
                          active
                            ? "text-[#9E4427] border-[#9E4427]"
                            : "text-[#5E504A] border-transparent hover:text-[#231915]"
                        }`}
                      >
                        {tab.label}
                      </button>
                    );
                  })}
                </div>

                {lessonTab === "notes" && (
                  <div className="mt-4 space-y-4">
                    <p className="text-sm text-[#5E504A] leading-relaxed">
                      {currentLecture.notes}
                    </p>
                    <div className="bg-[#FAF6F2] border border-[#EFE4DD] rounded-xl p-3.5 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5">
                        <FileText
                          className="w-5 h-5 text-[#9E4427] shrink-0"
                          aria-hidden="true"
                        />
                        <div>
                          <p className="text-sm font-bold text-[#231915]">
                            Magic Ring Stitch Guide.pdf
                          </p>
                          <p className="text-xs text-[#5E504A]">
                            Printable stitch diagram &amp; tension checklist
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={handleDownloadLecturePdf}
                        className="min-h-[44px] inline-flex items-center gap-1.5 rounded-xl bg-[#9E4427] hover:bg-[#85381F] text-white text-xs font-bold px-3.5 py-2 transition-colors shrink-0"
                      >
                        <Download className="w-3.5 h-3.5" aria-hidden="true" />
                        Download
                      </button>
                    </div>
                  </div>
                )}

                {lessonTab === "pdfs" && (
                  <div className="mt-4">
                    <div className="bg-[#FAF6F2] border border-[#EFE4DD] rounded-xl p-4 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <FileText
                          className="w-5 h-5 text-[#9E4427]"
                          aria-hidden="true"
                        />
                        <div>
                          <p className="text-sm font-bold text-[#231915]">
                            Magic Ring Stitch Guide.pdf
                          </p>
                          <p className="text-xs text-[#5E504A]">
                            2.4 MB • Companion sheet for {currentLecture.title}
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={handleDownloadLecturePdf}
                        className="min-h-[44px] inline-flex items-center gap-1.5 rounded-xl bg-[#9E4427] hover:bg-[#85381F] text-white text-xs font-bold px-4 py-2 transition-colors"
                      >
                        <Download className="w-3.5 h-3.5" aria-hidden="true" />
                        Download PDF
                      </button>
                    </div>
                  </div>
                )}

                {lessonTab === "qa" && (
                  <div className="mt-4 space-y-4">
                    <form onSubmit={handlePostComment} className="flex gap-2">
                      <input
                        type="text"
                        value={qaInput}
                        onChange={(e) => setQaInput(e.target.value)}
                        aria-label="Ask Mimsy a stitch question"
                        placeholder="Ask Mimsy a question about this timestamp..."
                        className="flex-1 min-h-[44px] bg-[#FAF6F2] border border-[#E5D8D0] focus:border-[#9E4427] focus:bg-white focus-visible:ring-2 focus-visible:ring-[#9E4427] focus-visible:ring-offset-1 rounded-xl px-4 py-2.5 text-sm text-[#231915]"
                      />
                      <button
                        type="submit"
                        className="min-h-[44px] inline-flex items-center gap-1.5 rounded-xl bg-[#9E4427] hover:bg-[#85381F] text-white font-bold text-sm px-4 py-2.5 transition-colors"
                      >
                        <Send className="w-4 h-4" aria-hidden="true" />
                        Post
                      </button>
                    </form>

                    <ul className="space-y-2.5">
                      {qaComments.map((comment, idx) => (
                        <li
                          key={`${comment.author}-${idx}`}
                          className="bg-[#FAF6F2] border border-[#EFE4DD] rounded-xl p-3 text-sm"
                        >
                          <div className="flex items-center justify-between text-xs text-[#5E504A] mb-1">
                            <span className="font-bold text-[#231915] inline-flex items-center gap-1.5">
                              <MessageSquare
                                className="w-3.5 h-3.5 text-[#9E4427]"
                                aria-hidden="true"
                              />
                              {comment.author}
                            </span>
                            <span>{comment.time}</span>
                          </div>
                          <p className="text-[#5E504A]">{comment.text}</p>
                          {comment.instructorReply && (
                            <div className="mt-2 rounded-lg bg-[#F4E7E0]/80 border border-[#EBD7CC] px-3 py-2 text-xs text-[#231915]">
                              <strong className="text-[#9E4427]">
                                Mimsy&apos;s Reply:
                              </strong>{" "}
                              {comment.instructorReply}
                            </div>
                          )}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>

            {/* Right 1 Column: Course Curriculum */}
            <aside
              aria-label="Course Curriculum"
              className="bg-white border border-[#EFE4DD] rounded-2xl p-5 shadow-card space-y-4"
            >
              <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#EFE4DD]">
                <h3 className="font-serif font-bold text-lg text-[#231915]">
                  Course Curriculum — {activeCourse.totalLectures} Lectures
                </h3>
              </div>

              <div className="space-y-2.5 max-h-[520px] overflow-y-auto pr-1">
                {activeCourse.modules.map((mod, modIdx) => {
                  const isOpen = openModuleIndexes.includes(modIdx);
                  const allDone = mod.lectures.every((l) =>
                    activeCourse.completedLectureIds.includes(l.id)
                  );

                  return (
                    <div
                      key={mod.moduleTitle}
                      className="border border-[#EFE4DD] rounded-xl overflow-hidden"
                    >
                      <button
                        type="button"
                        onClick={() => toggleModuleAccordion(modIdx)}
                        className="w-full min-h-[44px] flex items-center justify-between gap-2 px-3.5 py-3 bg-[#FAF6F2] text-left text-xs sm:text-sm font-bold text-[#231915]"
                      >
                        <span>
                          {mod.moduleTitle} {allDone ? "✓" : ""}
                        </span>
                        {isOpen ? (
                          <ChevronUp className="w-4 h-4 shrink-0 text-[#5E504A]" />
                        ) : (
                          <ChevronDown className="w-4 h-4 shrink-0 text-[#5E504A]" />
                        )}
                      </button>

                      {isOpen && (
                        <ul className="divide-y divide-[#EFE4DD]">
                          {mod.lectures.map((lecture) => {
                            const isCurrent = lecture.id === currentLecture.id;
                            const isDone =
                              activeCourse.completedLectureIds.includes(
                                lecture.id
                              );

                            return (
                              <li key={lecture.id}>
                                <button
                                  type="button"
                                  onClick={() => setActiveLectureId(lecture.id)}
                                  className={`w-full min-h-[44px] text-left px-3.5 py-2.5 flex items-start gap-2.5 text-xs transition-colors ${
                                    isCurrent
                                      ? "bg-[#F4E7E0] text-[#9E4427] font-bold"
                                      : "bg-white hover:bg-[#FAF6F2] text-[#231915]"
                                  }`}
                                >
                                  {isDone ? (
                                    <Check
                                      className="w-3.5 h-3.5 text-[#4D5E46] shrink-0 mt-0.5"
                                      aria-hidden="true"
                                    />
                                  ) : (
                                    <Play
                                      className="w-3.5 h-3.5 text-[#9E4427] shrink-0 mt-0.5"
                                      aria-hidden="true"
                                    />
                                  )}
                                  <div className="flex-1 min-w-0">
                                    <p className="leading-snug">{lecture.title}</p>
                                    <p className="text-xs text-[#5E504A] mt-0.5">
                                      {lecture.durationMins} mins
                                    </p>
                                  </div>
                                </button>
                              </li>
                            );
                          })}
                        </ul>
                      )}
                    </div>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() =>
                  setToastMessage(
                    `Downloading "${activeCourse.title} Syllabus.pdf"!`
                  )
                }
                className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl border border-[#9E4427] text-[#9E4427] hover:bg-[#9E4427] hover:text-white font-bold text-xs sm:text-sm px-4 py-2.5 transition-colors"
              >
                <Download className="w-4 h-4" aria-hidden="true" />
                Download Full Course Syllabus (PDF)
              </button>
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
          className="fixed bottom-5 right-5 z-50 bg-white border border-[#DCE3D6] rounded-2xl px-4 py-3 shadow-xl flex items-center gap-3 max-w-sm"
        >
          <CheckCircle2
            className="w-5 h-5 text-[#4D5E46] shrink-0"
            aria-hidden="true"
          />
          <p className="text-xs sm:text-sm font-bold text-[#231915]">
            {toastMessage}
          </p>
          <button
            type="button"
            onClick={() => setToastMessage(null)}
            aria-label="Close notification"
            className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-lg text-[#5E504A] hover:text-[#231915]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
}
