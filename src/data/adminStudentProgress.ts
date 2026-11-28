export interface AdminStudentDirectoryEntry {
  id: string;
  name: string;
  email: string;
  avatarUrl?: string;
  skillLevel: "Beginner" | "Advanced";
  enrolledCourseTitle: string;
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

export const FALLBACK_ADMIN_STUDENT_PROGRESS: AdminStudentProgressData = {
  kpis: {
    avgCompletionRate: 74,
    trendLabel: "+4.2% from last month",
    activeLearnersThisWeek: 384,
    unansweredQuestionsCount: 2,
  },
  studentsDirectory: [
    {
      id: "stu-haseeb-1",
      name: "Haseeb Basit",
      email: "haseeb@mimsy.crafts",
      skillLevel: "Beginner",
      enrolledCourseTitle: "Basic Crochet Masterclass",
      percentComplete: 65,
      completedLecturesCount: 13,
      totalLecturesCount: 20,
      lastWatchedLecture: "Lecture 14 (08:15)",
      estimatedCompletionDate: "Dec 18, 2026",
      unlockedPatternsCount: 4,
      unlockedPatterns: [
        {
          slug: "crochet-pocket-wallet",
          title: "Crochet Pocket Wallet",
          tier: "advanced",
          percentComplete: 64,
        },
        {
          slug: "amigurumi-bunny-plushie",
          title: "Amigurumi Bunny Plushie",
          tier: "advanced",
          percentComplete: 33,
        },
        {
          slug: "easy-floral-coaster",
          title: "Easy Floral Coaster",
          tier: "free",
          percentComplete: 38,
        },
      ],
      enrolledCourses: [
        {
          slug: "basic-crochet-masterclass",
          title: "Basic Crochet Masterclass",
          percentComplete: 65,
          completedCount: 13,
          totalLectures: 20,
        },
      ],
      liveSessionsCount: 2,
      liveSessions: [
        {
          id: "sess-h-1",
          topic: "Amigurumi Decreases & Tension Check",
          dateStr: "Dec 17, 2026",
          status: "confirmed",
          platform: "Google Meet",
        },
        {
          id: "sess-h-2",
          topic: "Pocket Wallet Fold & Straight Edges Review",
          dateStr: "Nov 26, 2026",
          status: "completed",
          platform: "Google Meet",
        },
      ],
    },
    {
      id: "stu-sarah-2",
      name: "Sarah Khan",
      email: "sarah.khan@example.com",
      skillLevel: "Advanced",
      enrolledCourseTitle: "Garment Making: Textured Sweaters & Cardigans",
      percentComplete: 90,
      completedLecturesCount: 28,
      totalLecturesCount: 32,
      lastWatchedLecture: "Lecture 28 (14:20)",
      estimatedCompletionDate: "Dec 04, 2026",
      unlockedPatternsCount: 5,
      unlockedPatterns: [
        {
          slug: "cozy-chunky-cardigan",
          title: "Cozy Chunky Cardigan",
          tier: "advanced",
          percentComplete: 88,
        },
        {
          slug: "floral-granny-square-tote-bag",
          title: "Floral Granny Square Tote Bag",
          tier: "advanced",
          percentComplete: 100,
        },
      ],
      enrolledCourses: [
        {
          slug: "garment-making",
          title: "Garment Making: Textured Sweaters & Cardigans",
          percentComplete: 90,
          completedCount: 28,
          totalLectures: 32,
        },
      ],
      liveSessionsCount: 1,
      liveSessions: [
        {
          id: "sess-s-1",
          topic: "Raglan Sleeve Join & Blocking Tips",
          dateStr: "Nov 22, 2026",
          status: "completed",
          platform: "Zoom",
        },
      ],
    },
    {
      id: "stu-fatima-3",
      name: "Fatima Zahra",
      email: "fatima.z@example.com",
      skillLevel: "Beginner",
      enrolledCourseTitle: "Amigurumi Masterclass: From Magic Ring to Plushies",
      percentComplete: 55,
      completedLecturesCount: 10,
      totalLecturesCount: 18,
      lastWatchedLecture: "Lecture 10 (05:10)",
      estimatedCompletionDate: "Dec 24, 2026",
      unlockedPatternsCount: 2,
      unlockedPatterns: [
        {
          slug: "amigurumi-bunny-plushie",
          title: "Amigurumi Bunny Plushie",
          tier: "beginner",
          percentComplete: 45,
        },
      ],
      enrolledCourses: [
        {
          slug: "amigurumi-masterclass",
          title: "Amigurumi Masterclass: From Magic Ring to Plushies",
          percentComplete: 55,
          completedCount: 10,
          totalLectures: 18,
        },
      ],
      liveSessionsCount: 1,
      liveSessions: [
        {
          id: "sess-f-1",
          topic: "Cardigan Raglan Yoke Count & Gauge",
          dateStr: "Dec 17, 2026",
          status: "confirmed",
          platform: "Zoom",
        },
      ],
    },
    {
      id: "stu-zainab-4",
      name: "Zainab Malik",
      email: "zainab.m@example.com",
      skillLevel: "Advanced",
      enrolledCourseTitle: "Amigurumi Masterclass: From Magic Ring to Plushies",
      percentComplete: 83,
      completedLecturesCount: 15,
      totalLecturesCount: 18,
      lastWatchedLecture: "Lecture 15 (11:05)",
      estimatedCompletionDate: "Dec 09, 2026",
      unlockedPatternsCount: 3,
      unlockedPatterns: [
        {
          slug: "floral-granny-square-tote-bag",
          title: "Floral Granny Square Tote Bag",
          tier: "beginner",
          percentComplete: 75,
        },
      ],
      enrolledCourses: [
        {
          slug: "amigurumi-masterclass",
          title: "Amigurumi Masterclass: From Magic Ring to Plushies",
          percentComplete: 83,
          completedCount: 15,
          totalLectures: 18,
        },
      ],
      liveSessionsCount: 1,
      liveSessions: [
        {
          id: "sess-z-1",
          topic: "Seamless Color Changes on Tote Bag",
          dateStr: "Dec 18, 2026",
          status: "confirmed",
          platform: "Google Meet",
        },
      ],
    },
  ],
  stitchQuestions: [
    {
      id: "sq-1",
      studentName: "Haseeb Basit",
      studentEmail: "haseeb@mimsy.crafts",
      courseTitle: "Basic Crochet Masterclass",
      courseSlug: "basic-crochet-masterclass",
      lectureTitle: "Lecture 14",
      timestampLabel: "08:15",
      questionText:
        "At 08:15 when pulling the magic ring tail closed, how tight should I pull so the center circle stays flat without curling upward?",
      instructorReply: "",
      status: "pending",
      createdAt: "2026-11-28T05:45:00.000Z",
    },
    {
      id: "sq-2",
      studentName: "Fatima Zahra",
      studentEmail: "fatima.z@example.com",
      courseTitle: "Garment Making: Textured Sweaters & Cardigans",
      courseSlug: "garment-making",
      lectureTitle: "Lecture 18",
      timestampLabel: "05:10",
      questionText:
        "My flat granny square join stitches pull slightly tight along one corner — should I switch up half a hook size just for the joining round?",
      instructorReply: "",
      status: "pending",
      createdAt: "2026-11-27T18:20:00.000Z",
    },
    {
      id: "sq-3",
      studentName: "Sarah Khan",
      studentEmail: "sarah.khan@example.com",
      courseTitle: "Amigurumi Masterclass: From Magic Ring to Plushies",
      courseSlug: "amigurumi-masterclass",
      lectureTitle: "Lecture 9",
      timestampLabel: "11:40",
      questionText:
        "On bunny head round 9, do we count the slip stitch join as stitch 24 or skip it completely before starting round 10?",
      instructorReply:
        "Skip the slip stitch and keep working in continuous rounds — place your locking marker on the first sc of each round so you always count 24 true stitches!",
      status: "resolved",
      repliedAt: "2026-11-26T14:10:00.000Z",
      createdAt: "2026-11-26T11:15:00.000Z",
    },
  ],
};
