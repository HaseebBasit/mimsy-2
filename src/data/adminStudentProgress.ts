export interface AdminStudentDirectoryEntry {
  id: string;
  name: string;
  email: string;
  avatarUrl?: string;
  skillLevel: "Beginner" | "Advanced";
  enrolledCourseTitle: string;
  /** Other enrolled courses besides the one shown. */
  otherCoursesCount?: number;
  lastActiveAt?: string | null;
  percentComplete: number;
  completedLecturesCount: number;
  totalLecturesCount: number;
  lastWatchedLecture: string;
  estimatedCompletionDate: string;
  unlockedPatternsCount: number;
  unlockedPatterns: {
    slug: string;
    title: string;
    tier: string;
    percentComplete: number;
  }[];
  enrolledCourses: {
    slug: string;
    title: string;
    percentComplete: number;
    completedCount: number;
    totalLectures: number;
  }[];
  liveSessionsCount: number;
  liveSessions: {
    id: string;
    topic: string;
    dateStr: string;
    status: string;
    platform: string;
  }[];
}

export interface AdminStitchQuestionRecord {
  id: string;
  studentName: string;
  studentEmail?: string;
  courseTitle: string;
  courseSlug: string;
  lectureTitle: string;
  timestampLabel: string;
  questionText: string;
  instructorReply: string;
  status: "pending" | "resolved";
  repliedAt?: string | null;
  createdAt: string;
}

export interface AdminStudentProgressData {
  kpis: {
    avgCompletionRate: number;
    trendLabel: string;
    activeLearnersThisWeek: number;
    totalStudents?: number;
    completedCourses?: number;
    unansweredQuestionsCount: number;
  };
  studentsDirectory: AdminStudentDirectoryEntry[];
  stitchQuestions: AdminStitchQuestionRecord[];
}

export const EMPTY_ADMIN_STUDENT_PROGRESS: AdminStudentProgressData = {
  kpis: {
    avgCompletionRate: 0,
    trendLabel: "No students enrolled yet",
    activeLearnersThisWeek: 0,
    unansweredQuestionsCount: 0,
  },
  studentsDirectory: [],
  stitchQuestions: [],
};

