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

