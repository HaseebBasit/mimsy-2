export type LiveBookingStatus =
  | "pending_verification"
  | "confirmed"
  | "completed"
  | "rejected";

export interface LiveSlotOption {
  gmt8Start: string;
  gmt8Range: string;
  pktStart: string;
  pktRange: string;
}

export interface LiveAvailabilityDay {
  day: string;
  enabled: boolean;
  slots: LiveSlotOption[];
}

export interface LiveAvailabilityResponse {
  instructorTimezone: string;
  sessionPriceUSD: number;
  sessionPricePKR: number;
  sessionDurationMins: number;
  acceptingBookings?: boolean;
  vacationMode?: boolean;
  weeklyAvailability: LiveAvailabilityDay[];
}

export interface LiveChecklistItem {
  id: string;
  label: string;
  done: boolean;
}

export interface LiveSessionRecord {
  id: string;
  userId?: string;
  studentName: string;
  topic: string;
  mentorName: string;
  patternSlug: string;
  dateStr: string;
  timeSlotGMT8: string;
  timeSlotStudentLocal: string;
  platform: "Google Meet" | "Zoom";
  paymentMethod: "Local Bank" | "JazzCash" | "EasyPaisa";
  transactionId: string;
  status: LiveBookingStatus;
  meetingLink: string;
  meetingId: string;
  meetingPasscode: string;
  instructorNotes: string;
  postClassChecklist: LiveChecklistItem[];
  createdAt?: string;
}

export interface SharedPatternRowStep {
  code: string;
  detail: string;
}

export interface SharedPatternMaterial {
  slug: string;
  title: string;
  sectionLabel: string;
  diagramLabel: string;
  hookAndYarn: string;
  rows: SharedPatternRowStep[];
}

export const LIVE_PATTERN_MATERIALS: Record<string, SharedPatternMaterial> = {
  "amigurumi-bunny-plushie": {
    slug: "amigurumi-bunny-plushie",
    title: "Amigurumi Bunny — Row 14–22: Decreasing",
    sectionLabel: "Head & Cheek Shaping Section",
    diagramLabel: "Amigurumi Bunny — Stitch Count & Invisible Decrease Diagram",
    hookAndYarn: "3.5mm Hook • Soft Cotton DK",
    rows: [
      {
        code: "R14: [Sc 4, dec] x 6",
        detail: "Work 4 single crochet, then 1 front-loop invisible decrease (30 sts)",
      },
      {
        code: "R15: [Sc 3, dec] x 6",
        detail: "Work 3 single crochet evenly around each decrease pair (24 sts)",
      },
      {
        code: "R16: [Sc 2, dec] x 6",
        detail: "Pause to stuff head firmly before closing neck opening (18 sts)",
      },
      {
        code: "R17: [Sc 1, dec] x 6",
        detail: "Keep yarn tension snug on every front-loop pickup (12 sts)",
      },
    ],
  },
  "crochet-pocket-wallet": {
    slug: "crochet-pocket-wallet",
    title: "Crochet Pocket Wallet — Row 10–16: Card Flap & Join",
    sectionLabel: "Fold Alignment & Whip-Stitch Border",
    diagramLabel: "Pocket Wallet — Corner Fold & Flap Stitch Map",
    hookAndYarn: "3.5mm Hook • Mercerized Cotton",
    rows: [
      {
        code: "R10: Sc 22, ch 1, turn",
        detail: "Keep final turning chain snug so pocket edges sit flush",
      },
      {
        code: "R12: BLO Sc 22",
        detail: "Work back loop only to create a crisp built-in fold crease",
      },
      {
        code: "R14: Flap dec x 2",
        detail: "Decrease 1 stitch at each end to taper the button closure",
      },
    ],
  },
  "easy-floral-coaster": {
    slug: "easy-floral-coaster",
    title: "Easy Floral Coaster — Round 1–8: Magic Ring & Petals",
    sectionLabel: "Center Tension & Flat Scallop Trim",
    diagramLabel: "Floral Coaster — Magic Ring & Petal Placement Chart",
    hookAndYarn: "4.0mm Hook • 100% Cotton DK",
    rows: [
      {
        code: "R1: MR, 12 dc",
        detail: "Pull magic ring tail firmly after joining with slip stitch",
      },
      {
        code: "R4: [5 dc in 1 st, sl st]",
        detail: "Work relaxed loops for soft rounded petals that lie flat",
      },
    ],
  },
};

export const FALLBACK_LIVE_AVAILABILITY: LiveAvailabilityResponse = {
  instructorTimezone: "Asia/Shanghai",
  sessionPriceUSD: 45,
  sessionPricePKR: 12500,
  sessionDurationMins: 45,
  weeklyAvailability: [
    {
      day: "Mon",
      enabled: true,
      slots: [
        {
          gmt8Start: "09:00 AM",
          gmt8Range: "09:00 AM – 09:45 AM (GMT+8)",
          pktStart: "06:00 AM",
          pktRange: "06:00 AM – 06:45 AM (PKT)",
        },
        {
          gmt8Start: "02:30 PM",
          gmt8Range: "02:30 PM – 03:15 PM (GMT+8)",
          pktStart: "11:30 AM",
          pktRange: "11:30 AM – 12:15 PM (PKT)",
        },
        {
          gmt8Start: "04:00 PM",
          gmt8Range: "04:00 PM – 04:45 PM (GMT+8)",
          pktStart: "01:00 PM",
          pktRange: "01:00 PM – 01:45 PM (PKT)",
        },
        {
          gmt8Start: "06:30 PM",
          gmt8Range: "06:30 PM – 07:15 PM (GMT+8)",
          pktStart: "03:30 PM",
          pktRange: "03:30 PM – 04:15 PM (PKT)",
        },
      ],
    },
    {
      day: "Tue",
      enabled: true,
      slots: [
        {
          gmt8Start: "02:30 PM",
          gmt8Range: "02:30 PM – 03:15 PM (GMT+8)",
          pktStart: "11:30 AM",
          pktRange: "11:30 AM – 12:15 PM (PKT)",
        },
        {
          gmt8Start: "04:00 PM",
          gmt8Range: "04:00 PM – 04:45 PM (GMT+8)",
          pktStart: "01:00 PM",
          pktRange: "01:00 PM – 01:45 PM (PKT)",
        },
      ],
    },
    {
      day: "Thu",
      enabled: true,
      slots: [
        {
          gmt8Start: "02:30 PM",
          gmt8Range: "02:30 PM – 03:15 PM (GMT+8)",
          pktStart: "11:30 AM",
          pktRange: "11:30 AM – 12:15 PM (PKT)",
        },
        {
          gmt8Start: "06:00 PM",
          gmt8Range: "06:00 PM – 06:45 PM (GMT+8)",
          pktStart: "03:00 PM",
          pktRange: "03:00 PM – 03:45 PM (PKT)",
        },
      ],
    },
    {
      day: "Sat",
      enabled: true,
      slots: [
        {
          gmt8Start: "10:00 AM",
          gmt8Range: "10:00 AM – 10:45 AM (GMT+8)",
          pktStart: "07:00 AM",
          pktRange: "07:00 AM – 07:45 AM (PKT)",
        },
        {
          gmt8Start: "05:00 PM",
          gmt8Range: "05:00 PM – 05:45 PM (GMT+8)",
          pktStart: "02:00 PM",
          pktRange: "02:00 PM – 02:45 PM (PKT)",
        },
      ],
    },
  ],
};

export const FALLBACK_LIVE_SESSIONS: LiveSessionRecord[] = [
  {
    id: "live-confirmed-bunny-1",
    studentName: "Ayesha Khan",
    topic: "Amigurumi Decreases & Tension Check",
    mentorName: "Mimsy",
    patternSlug: "amigurumi-bunny-plushie",
    dateStr: "Thursday, Dec 17, 2026",
    timeSlotGMT8: "06:00 PM – 06:45 PM (GMT+8)",
    timeSlotStudentLocal: "03:00 PM – 03:45 PM (PKT)",
    platform: "Google Meet",
    paymentMethod: "Local Bank",
    transactionId: "DEMO-LIVE-2026",
    status: "confirmed",
    meetingLink: "https://meet.google.com/mimsy-crochet-live",
    meetingId: "mimsy-crochet-live",
    meetingPasscode: "813740",
    instructorNotes:
      "Mimsy's feedback: Keep hook tension even during decrease rounds. Work invisible decreases through the front loops only on rows 14–16 so stuffing stays completely hidden.",
    postClassChecklist: [
      {
        id: "chk-bunny-1",
        label: "Complete Row 14 ([Sc 4, dec] x 6) using front-loop invisible decreases",
        done: true,
      },
      {
        id: "chk-bunny-2",
        label: "Place safety eyes cleanly between Rows 9 and 10 before narrowing the neck",
        done: false,
      },
      {
        id: "chk-bunny-3",
        label: "Add firm fiberfill in small pinches for smooth cheek shaping",
        done: false,
      },
    ],
  },
  {
    id: "live-completed-wallet-2",
    studentName: "Ayesha Khan",
    topic: "Pocket Wallet Fold & Straight Edges Review",
    mentorName: "Mimsy",
    patternSlug: "crochet-pocket-wallet",
    dateStr: "Thursday, Nov 26, 2026",
    timeSlotGMT8: "04:00 PM – 04:45 PM (GMT+8)",
    timeSlotStudentLocal: "01:00 PM – 01:45 PM (PKT)",
    platform: "Google Meet",
    paymentMethod: "JazzCash",
    transactionId: "JC-884210",
    status: "completed",
    meetingLink: "https://meet.google.com/mimsy-crochet-live",
    meetingId: "mimsy-crochet-live",
    meetingPasscode: "813740",
    instructorNotes:
      "Mimsy's feedback: Turning chains looked crisp after switching to a 3.5mm hook! Keep counting 22 stitches per row so the snap-button flap stays centered.",
    postClassChecklist: [
      {
        id: "chk-wallet-1",
        label: "Steam block the folded card pocket panel flat for 15 minutes",
        done: true,
      },
      {
        id: "chk-wallet-2",
        label: "Whip-stitch side seams with matching Mercerized Cotton yarn",
        done: true,
      },
    ],
  },
  {
    id: "live-completed-coaster-3",
    studentName: "Ayesha Khan",
    topic: "Magic Ring & Foundation Chain Starter Clinic",
    mentorName: "Mimsy",
    patternSlug: "easy-floral-coaster",
    dateStr: "Tuesday, Nov 10, 2026",
    timeSlotGMT8: "02:30 PM – 03:15 PM (GMT+8)",
    timeSlotStudentLocal: "11:30 AM – 12:15 PM (PKT)",
    platform: "Zoom",
    paymentMethod: "EasyPaisa",
    transactionId: "EP-319402",
    status: "completed",
    meetingLink: "https://zoom.us/j/8945123490",
    meetingId: "8945123490",
    meetingPasscode: "813740",
    instructorNotes:
      "Mimsy's feedback: Great wrist relaxation! Keep your yarn over relaxed before pulling through the magic ring loop so center petals sit completely flat.",
    postClassChecklist: [
      {
        id: "chk-coaster-1",
        label: "Weave center yarn tail twice clockwise before trimming",
        done: true,
      },
    ],
  },
];
