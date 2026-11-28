export interface LectureTimestamp {
  time: string;
  label: string;
}

export interface StudentCourseLecture {
  id: string;
  title: string;
  durationMins: number;
  youtubeId?: string;
  notes: string;
  pdfGuideUrl: string;
  timestamps: LectureTimestamp[];
}

export interface StudentCourseModule {
  moduleTitle: string;
  lectures: StudentCourseLecture[];
}

export type CourseEnrollmentStatus = "unlocked" | "pending" | "locked";

export interface PendingCourseOrderInfo {
  orderId: string;
  paymentMethod: string;
  transactionId: string;
  submittedAt: string;
}

export interface StudentCatalogCourse {
  id: string;
  title: string;
  slug: string;
  level: "Beginner" | "Beginner to Intermediate" | "Advanced";
  description: string;
  priceUSD: number;
  pricePKR: number;
  totalLectures: number;
  totalHours: number;
  pdfCount: number;
  modules: StudentCourseModule[];
  enrollmentStatus: CourseEnrollmentStatus;
  percentComplete: number;
  completedLectureIds: string[];
  lastWatchedLectureId: string;
  lastWatchedLectureTitle: string;
  pendingOrder: PendingCourseOrderInfo | null;
}

const DEFAULT_TIMESTAMPS: LectureTimestamp[] = [
  { time: "00:00", label: "Intro" },
  { time: "02:15", label: "Yarn Position" },
  { time: "05:10", label: "First Loop" },
  { time: "08:15", label: "Magic Ring" },
  { time: "15:45", label: "Troubleshooting" },
];

function buildFallbackModules(
  lectureCount: number,
  prefix: string
): StudentCourseModule[] {
  const baseTitles = [
    "Choosing Hooks & Cotton Yarn",
    "Tying Your First Slip Knot",
    "Foundation Chain Tension Tips",
    "Single Crochet Row by Row",
    "Counting Stitches & Straight Edges",
    "Half Double Crochet Texture",
    "Double Crochet & Turning Chains",
    "Finishing Your First Mug Coaster",
    "Reading Written PDF Patterns",
    "Weaving in Ends Neatly",
    "Working in Continuous Rounds",
    "Stitch Markers & Round Counting",
    "Working Continuous Rounds Evenly",
    "Mastering the Magic Ring & Amigurumi Bases",
    "Shaping the Ears & Embroidering Details",
    "Invisible Decreases & Stuffing Evenly",
    "Clean Color Changes Mid-Round",
    "Joining Granny Squares Flat",
    "Blocking & Caring for Handmade Pieces",
    "Final Showcase & Next Project Plan",
  ];

  const moduleTitles = [
    "Module 1: Foundations",
    "Module 2: Essential Stitches",
    "Module 3: Shaping & Amigurumi Bases",
    "Module 4: Advanced Projects",
  ];

  const perModule = Math.ceil(lectureCount / moduleTitles.length);
  const modules: StudentCourseModule[] = [];

  for (let m = 0; m < moduleTitles.length; m++) {
    const start = m * perModule;
    const end = Math.min(lectureCount, start + perModule);
    if (start >= lectureCount) break;

    const lectures: StudentCourseLecture[] = [];
    for (let i = start; i < end; i++) {
      const num = i + 1;
      const baseTitle =
        baseTitles[i % baseTitles.length] || `Lesson ${num} Workshop`;
      lectures.push({
        id: `${prefix}-lec-${num}`,
        title: `Lecture ${num} - ${baseTitle}`,
        durationMins: num === 15 ? 14 : 10 + (num % 8),
        youtubeId: "",
        notes:
          num === 14
            ? "Keep a 5-inch yarn tail before tightening the magic ring so the center stays closed without gaps."
            : `Follow along slowly for ${baseTitle.toLowerCase()} and check your stitch count at the end of every round.`,
        pdfGuideUrl:
          num === 14
            ? "/pdfs/Magic Ring Stitch Guide.pdf"
            : `/pdfs/${prefix}-lecture-${num}.pdf`,
        timestamps: DEFAULT_TIMESTAMPS,
      });
    }

    modules.push({
      moduleTitle: moduleTitles[m],
      lectures,
    });
  }

  return modules;
}

export const FALLBACK_STUDENT_COURSES: StudentCatalogCourse[] = [
  {
    id: "basic-crochet-masterclass",
    title: "Basic Crochet Masterclass",
    slug: "basic-crochet-masterclass",
    level: "Beginner to Intermediate",
    description:
      "Go from tying your very first slip knot to shaping neat amigurumi bases, textured stitches, and clean borders.",
    priceUSD: 29,
    pricePKR: 8100,
    totalLectures: 20,
    totalHours: 12,
    pdfCount: 5,
    modules: buildFallbackModules(20, "basic"),
    enrollmentStatus: "unlocked",
    percentComplete: 65,
    completedLectureIds: Array.from(
      { length: 13 },
      (_, i) => `basic-lec-${i + 1}`
    ),
    lastWatchedLectureId: "basic-lec-14",
    lastWatchedLectureTitle:
      "Lecture 14 - Mastering the Magic Ring & Amigurumi Bases",
    pendingOrder: null,
  },
  {
    id: "amigurumi-masterclass",
    title: "Amigurumi Masterclass: From Magic Ring to Plushies",
    slug: "amigurumi-masterclass",
    level: "Beginner to Intermediate",
    description:
      "Learn tight magic rings, invisible decreases, smooth color changes, and clean limb assembly for handmade plushies.",
    priceUSD: 39,
    pricePKR: 10900,
    totalLectures: 18,
    totalHours: 9.5,
    pdfCount: 8,
    modules: buildFallbackModules(18, "amigurumi"),
    enrollmentStatus: "locked",
    percentComplete: 0,
    completedLectureIds: [],
    lastWatchedLectureId: "amigurumi-lec-1",
    lastWatchedLectureTitle: "Lecture 1 - Choosing Hooks & Cotton Yarn",
    pendingOrder: null,
  },
  {
    id: "garment-making",
    title: "Garment Making: Textured Sweaters & Cardigans",
    slug: "garment-making",
    level: "Advanced",
    description:
      "Crochet size-inclusive sweaters and cardigans with gauge swatches, cable textures, raglan yokes, and ribbed cuffs.",
    priceUSD: 49,
    pricePKR: 13700,
    totalLectures: 32,
    totalHours: 16,
    pdfCount: 4,
    modules: buildFallbackModules(32, "garment"),
    enrollmentStatus: "locked",
    percentComplete: 0,
    completedLectureIds: [],
    lastWatchedLectureId: "garment-lec-1",
    lastWatchedLectureTitle: "Lecture 1 - Choosing Hooks & Cotton Yarn",
    pendingOrder: null,
  },
];
