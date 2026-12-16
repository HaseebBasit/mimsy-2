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
  /** Paid course whose payment Mimsy has verified. */
  verifiedPurchase?: boolean;
  percentComplete: number;
  completedLectureIds: string[];
  lastWatchedLectureId: string;
  lastWatchedLectureTitle: string;
  pendingOrder: PendingCourseOrderInfo | null;
}
