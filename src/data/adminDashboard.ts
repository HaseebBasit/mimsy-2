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

export const FALLBACK_ADMIN_OVERVIEW: AdminOverviewData = {
  revenue: {
    totalUSD: 4820,
    totalPKR: 1349600,
    growthLabel: "+18.4% this month",
  },
  activeStudents: {
    totalCount: 384,
    activeThisWeek: 62,
    label: "Beginner & Advanced Tiers",
  },
  pendingReceiptsCount: 12,
  upcomingSessionsCount: 6,
  catalogSummary: {
    totalPatterns: 6,
    totalCourses: 3,
  },
  pendingVerificationQueue: [
    {
      id: "pending-ord-1",
      sourceType: "order",
      studentName: "Sana Tariq",
      studentEmail: "sana.tariq@example.com",
      itemTitle: "Amigurumi Masterclass: From Magic Ring to Plushies",
      itemType: "course",
      tier: "All Levels",
      amountUSD: 39,
      amountPKR: 10900,
      paymentMethod: "bank_transfer",
      transactionId: "IBFT-891204",
      receiptImageUrl: "",
      createdAt: "2026-11-28T06:20:00.000Z",
    },
    {
      id: "pending-ord-2",
      sourceType: "order",
      studentName: "Hira Naveed",
      studentEmail: "hira.n@example.com",
      itemTitle: "Crochet Pocket Wallet",
      itemType: "pattern",
      tier: "Advanced",
      amountUSD: 15,
      amountPKR: 4200,
      paymentMethod: "jazzcash",
      transactionId: "JC-745291",
      receiptImageUrl: "",
      createdAt: "2026-11-28T05:15:00.000Z",
    },
    {
      id: "pending-ord-3",
      sourceType: "live_booking",
      studentName: "Ayesha Khan",
      studentEmail: "ayesha.khan@example.com",
      itemTitle: "1-on-1 Live: Amigurumi Bunny Ear Shaping",
      itemType: "live_session",
      tier: "Google Meet",
      amountUSD: 45,
      amountPKR: 12500,
      paymentMethod: "easypaisa",
      transactionId: "EP-502849",
      receiptImageUrl: "",
      createdAt: "2026-11-27T18:40:00.000Z",
    },
  ],
  upcomingLiveSessions: [
    {
      id: "live-adm-1",
      studentName: "Ayesha Khan",
      topic: "Amigurumi Decreases & Tension Check",
      dateStr: "Today, Dec 17, 2026",
      timeSlotGMT8: "06:00 PM – 06:45 PM (GMT+8)",
      timeSlotStudentLocal: "03:00 PM – 03:45 PM (PKT)",
      platform: "Google Meet",
      meetingLink: "https://meet.google.com/mimsy-crochet-live",
      meetingPasscode: "813740",
    },
    {
      id: "live-adm-2",
      studentName: "Fatima Zahra",
      topic: "Cardigan Raglan Yoke Count & Gauge",
      dateStr: "Today, Dec 17, 2026",
      timeSlotGMT8: "08:00 PM – 08:45 PM (GMT+8)",
      timeSlotStudentLocal: "05:00 PM – 05:45 PM (PKT)",
      platform: "Zoom",
      meetingLink: "https://zoom.us/j/8945123490",
      meetingPasscode: "813740",
    },
    {
      id: "live-adm-3",
      studentName: "Zainab Malik",
      topic: "Seamless Color Changes on Tote Bag",
      dateStr: "Tomorrow, Dec 18, 2026",
      timeSlotGMT8: "02:30 PM – 03:15 PM (GMT+8)",
      timeSlotStudentLocal: "11:30 AM – 12:15 PM (PKT)",
      platform: "Google Meet",
      meetingLink: "https://meet.google.com/mimsy-crochet-live",
      meetingPasscode: "813740",
    },
  ],
  recentStitchQuestions: [
    {
      id: "q-1",
      studentName: "Maryam Raza",
      topicTitle: "Bunny Cheek Invisible Decrease",
      questionOrNote:
        "My front-loop decreases still show tiny holes after stuffing — should I drop down to a 3.0mm hook?",
      createdAt: "2026-11-28T04:10:00.000Z",
    },
    {
      id: "q-2",
      studentName: "Nadia Qureshi",
      topicTitle: "Granny Square Curling Corners",
      questionOrNote:
        "Round 4 corners pull slightly inward even with chain-2 spaces. Should I add a chain-3 at corners?",
      createdAt: "2026-11-27T15:30:00.000Z",
    },
  ],
};
