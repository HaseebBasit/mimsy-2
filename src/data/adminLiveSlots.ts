export interface AdminLiveSettings {
  instructorTimezone: string;
  acceptingBookings: boolean;
  vacationMode: boolean;
  activeDays: string[];
  morningOptionsGMT8: string[];
  morningSlotsGMT8: string[];
  afternoonOptionsGMT8: string[];
  afternoonSlotsGMT8: string[];
  eveningOptionsGMT8: string[];
  eveningSlotsGMT8: string[];
  defaultPlatform: "Google Meet" | "Zoom";
  defaultGoogleMeetUrl: string;
  defaultZoomUrl: string;
  defaultZoomPasscode: string;
  bufferMinutes: number;
  hourlyFeeUSD: number;
  hourlyFeePKR: number;
}

export interface AdminLiveBookedSession {
  id: string;
  studentName: string;
  studentEmail?: string;
  topic: string;
  dateStr: string;
  timeSlotGMT8: string;
  timeSlotStudentLocal: string;
  platform: "Google Meet" | "Zoom";
  status: "confirmed" | "pending_verification" | "completed" | "rejected";
  meetingLink: string;
  meetingPasscode: string;
}

export const ALL_WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export const EMPTY_ADMIN_LIVE_SETTINGS: AdminLiveSettings = {
  instructorTimezone: "Asia/Shanghai",
  acceptingBookings: true,
  vacationMode: false,
  activeDays: ["Mon", "Tue", "Thu", "Fri", "Sat"],
  morningOptionsGMT8: [
    "09:00 AM - 09:45 AM",
    "10:00 AM - 10:45 AM",
    "11:00 AM - 11:45 AM",
  ],
  morningSlotsGMT8: [],
  afternoonOptionsGMT8: [
    "02:00 PM - 02:45 PM",
    "02:45 PM - 03:30 PM",
    "04:00 PM - 04:45 PM",
  ],
  afternoonSlotsGMT8: [],
  eveningOptionsGMT8: ["06:30 PM - 07:15 PM", "07:30 PM - 08:15 PM"],
  eveningSlotsGMT8: [],
  defaultPlatform: "Google Meet",
  defaultGoogleMeetUrl: "",
  defaultZoomUrl: "",
  defaultZoomPasscode: "",
  bufferMinutes: 15,
  hourlyFeeUSD: 45,
  hourlyFeePKR: 12500,
};

export const FALLBACK_ADMIN_LIVE_SETTINGS: AdminLiveSettings = {
  instructorTimezone: "Asia/Shanghai",
  acceptingBookings: true,
  vacationMode: false,
  activeDays: ["Mon", "Tue", "Thu", "Fri", "Sat"],
  morningOptionsGMT8: [
    "09:00 AM - 09:45 AM",
    "10:00 AM - 10:45 AM",
    "11:00 AM - 11:45 AM",
  ],
  morningSlotsGMT8: ["09:00 AM - 09:45 AM", "10:00 AM - 10:45 AM"],
  afternoonOptionsGMT8: [
    "02:00 PM - 02:45 PM",
    "02:45 PM - 03:30 PM",
    "04:00 PM - 04:45 PM",
  ],
  afternoonSlotsGMT8: ["02:00 PM - 02:45 PM", "04:00 PM - 04:45 PM"],
  eveningOptionsGMT8: ["06:30 PM - 07:15 PM", "07:30 PM - 08:15 PM"],
  eveningSlotsGMT8: ["06:30 PM - 07:15 PM"],
  defaultPlatform: "Google Meet",
  defaultGoogleMeetUrl: "https://meet.google.com/mimsy-crochet-live",
  defaultZoomUrl: "https://zoom.us/j/8945123490",
  defaultZoomPasscode: "813740",
  bufferMinutes: 15,
  hourlyFeeUSD: 45,
  hourlyFeePKR: 12500,
};

export const FALLBACK_ADMIN_UPCOMING_QUEUE: AdminLiveBookedSession[] = [
  {
    id: "slot-q-1",
    studentName: "Haseeb Basit",
    studentEmail: "haseeb@mimsy.crafts",
    topic: "Amigurumi Decreases & Tension Check",
    dateStr: "Dec 17, 2026",
    timeSlotGMT8: "02:30 PM GMT+8",
    timeSlotStudentLocal: "11:30 AM PKT (GMT+5)",
    platform: "Google Meet",
    status: "confirmed",
    meetingLink: "https://meet.google.com/mimsy-crochet-live",
    meetingPasscode: "813740",
  },
  {
    id: "slot-q-2",
    studentName: "Ayesha Khan",
    studentEmail: "ayesha@example.com",
    topic: "Pocket Wallet Fold Alignment & Trim",
    dateStr: "Dec 18, 2026",
    timeSlotGMT8: "04:00 PM GMT+8",
    timeSlotStudentLocal: "01:00 PM PKT (GMT+5)",
    platform: "Zoom",
    status: "confirmed",
    meetingLink: "https://zoom.us/j/8945123490",
    meetingPasscode: "813740",
  },
  {
    id: "slot-q-3",
    studentName: "Fatima Zahra",
    studentEmail: "fatima@example.com",
    topic: "Chunky Cardigan Collar Stitch Pickup",
    dateStr: "Dec 19, 2026",
    timeSlotGMT8: "06:30 PM GMT+8",
    timeSlotStudentLocal: "03:30 PM PKT (GMT+5)",
    platform: "Google Meet",
    status: "confirmed",
    meetingLink: "https://meet.google.com/mimsy-crochet-live",
    meetingPasscode: "813740",
  },
];
