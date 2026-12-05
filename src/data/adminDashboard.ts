export interface AdminPendingReceiptItem {
  id: string;
  sourceType: "order" | "live_booking";
  studentName: string;
  studentEmail?: string;
  itemTitle: string;
  itemType: "course" | "pattern" | "live_session";
  tier: string;
  amountUSD: number;
  amountPKR: number;
  paymentMethod: string;
  transactionId: string;
  receiptImageUrl: string;
  createdAt: string;
}

export interface AdminLiveSessionItem {
  id: string;
  studentName: string;
  topic: string;
  dateStr: string;
  timeSlotGMT8: string;
  timeSlotStudentLocal: string;
  platform: "Google Meet" | "Zoom";
  meetingLink: string;
  meetingPasscode: string;
}

export interface AdminStitchQuestionItem {
  id: string;
  studentName: string;
  topicTitle: string;
  questionOrNote: string;
  createdAt: string;
}

export interface AdminOverviewData {
  revenue: {
    totalUSD: number;
    totalPKR: number;
    growthLabel: string;
  };
  activeStudents: {
    totalCount: number;
    activeThisWeek: number;
    label: string;
  };
  pendingReceiptsCount: number;
  upcomingSessionsCount: number;
  catalogSummary: {
    totalPatterns: number;
    totalCourses: number;
  };
  pendingVerificationQueue: AdminPendingReceiptItem[];
  upcomingLiveSessions: AdminLiveSessionItem[];
  recentStitchQuestions: AdminStitchQuestionItem[];
}

export const EMPTY_ADMIN_OVERVIEW: AdminOverviewData = {
  revenue: {
    totalUSD: 0,
    totalPKR: 0,
    growthLabel: "No approved orders yet",
  },
  activeStudents: {
    totalCount: 0,
    activeThisWeek: 0,
    label: "No students registered yet",
  },
  pendingReceiptsCount: 0,
  upcomingSessionsCount: 0,
  catalogSummary: {
    totalPatterns: 0,
    totalCourses: 0,
  },
  pendingVerificationQueue: [],
  upcomingLiveSessions: [],
  recentStitchQuestions: [],
};

