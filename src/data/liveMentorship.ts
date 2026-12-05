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
  /** ISO start times already held by other bookings. */
  bookedSlotStarts?: string[];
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

/** Used until the API answers: shows no slots rather than invented ones. */
export const FALLBACK_LIVE_AVAILABILITY: LiveAvailabilityResponse = {
  instructorTimezone: "Asia/Shanghai",
  sessionPriceUSD: 45,
  sessionPricePKR: 12500,
  sessionDurationMins: 45,
  weeklyAvailability: [],
  bookedSlotStarts: [],
};

