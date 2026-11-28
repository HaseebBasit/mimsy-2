export type StudentResourceType = "free_pdf" | "stitch_video";

export interface ResourceTimestamp {
  time: string;
  label: string;
}

export interface StudentResourceItem {
  id: string;
  title: string;
  slug: string;
  type: StudentResourceType;
  category: "Foundation" | "Amigurumi" | "Colorwork" | "Troubleshooting";
  level: "Beginner" | "Intermediate";
  durationOrPages: string;
  summary: string;
  pdfUrl: string;
  youtubeId: string;
  timestamps: ResourceTimestamp[];
  isBookmarked: boolean;
}

export interface ConversionChartRow {
  cycCategory: string;
  metricHook: string;
  usHook: string;
  recommendedProjects: string;
}

export interface SavedStitchNote {
  id: string;
  topicTitle: string;
  questionOrNote: string;
  instructorReply: string;
  createdAt: string;
}

export const FALLBACK_CONVERSION_CHART: ConversionChartRow[] = [
  {
    cycCategory: "0 • Lace",
    metricHook: "1.5 – 2.25 mm",
    usHook: "Steel 6–8 / B-1",
    recommendedProjects: "Fine doilies, delicate lacework, heirloom trims",
  },
  {
    cycCategory: "1 • Super Fine",
    metricHook: "2.25 – 3.5 mm",
    usHook: "B-1 to E-4",
    recommendedProjects: "Lightweight socks, baby booties, fine amigurumi",
  },
  {
    cycCategory: "2 • Fine (Sport)",
    metricHook: "3.5 – 4.5 mm",
    usHook: "E-4 to 7",
    recommendedProjects: "Breathable spring scarves, light coasters, summer tops",
  },
  {
    cycCategory: "3 • Light (DK)",
    metricHook: "4.5 – 5.5 mm",
    usHook: "7 to I-9",
    recommendedProjects: "Amigurumi plushies, pocket wallets, everyday totes",
  },
  {
    cycCategory: "4 • Medium (Worsted)",
    metricHook: "5.5 – 6.5 mm",
    usHook: "I-9 to K-10½",
    recommendedProjects: "Beginner granny squares, blankets, cozy hats, bags",
  },
  {
    cycCategory: "5 • Bulky (Chunky)",
    metricHook: "6.5 – 9.0 mm",
    usHook: "K-10½ to M-13",
    recommendedProjects: "Chunky cardigans, structured baskets, winter cowls",
  },
  {
    cycCategory: "6 • Super Bulky",
    metricHook: "9.0 – 15.0 mm",
    usHook: "M-13 to Q",
    recommendedProjects: "Quick weekend throws, oversized floor poufs, plush toys",
  },
];

export const FALLBACK_STUDENT_RESOURCES: StudentResourceItem[] = [
  {
    id: "res-magic-ring",
    title: "Mastering the Magic Ring Loop",
    slug: "mastering-the-magic-ring-loop",
    type: "stitch_video",
    category: "Foundation",
    level: "Beginner",
    durationOrPages: "12 mins",
    summary:
      "Close center holes cleanly on coasters, amigurumi heads, and round bags without yarn splitting.",
    pdfUrl: "",
    youtubeId: "dQw4w9WgXcQ",
    timestamps: [
      { time: "00:00", label: "Wrapping Yarn Around Fingers" },
      { time: "03:15", label: "Pulling Up the First Loop" },
      { time: "06:40", label: "Working 6 sc Without Twisting" },
      { time: "09:50", label: "Locking & Tightening the Tail" },
    ],
    isBookmarked: true,
  },
  {
    id: "res-invisible-decrease",
    title: "Invisible Decrease Technique",
    slug: "invisible-decrease-technique",
    type: "stitch_video",
    category: "Amigurumi",
    level: "Intermediate",
    durationOrPages: "9 mins",
    summary:
      "Shape plushie cheeks and tapered rounds smoothly using front loops only so stuffing never peeks through.",
    pdfUrl: "",
    youtubeId: "dQw4w9WgXcQ",
    timestamps: [
      { time: "00:00", label: "Standard Decrease vs Invisible" },
      { time: "02:30", label: "Picking Up Two Front Loops" },
      { time: "05:45", label: "Maintaining Snug Hook Tension" },
    ],
    isBookmarked: true,
  },
  {
    id: "res-seamless-color-changes",
    title: "Seamless Color Changes",
    slug: "seamless-color-changes",
    type: "stitch_video",
    category: "Colorwork",
    level: "Intermediate",
    durationOrPages: "15 mins",
    summary:
      "Switch yarn shades cleanly on the last yarn-over and avoid jagged jogs when crocheting stripes in the round.",
    pdfUrl: "",
    youtubeId: "dQw4w9WgXcQ",
    timestamps: [
      { time: "00:00", label: "Switching on Final Yarn-Over" },
      { time: "04:50", label: "Jogless Round Technique" },
      { time: "10:15", label: "Carrying Yarn Ends Invisibly" },
    ],
    isBookmarked: true,
  },
  {
    id: "res-floral-coaster-pdf",
    title: "Easy Floral Coaster Pattern",
    slug: "easy-floral-coaster-pdf",
    type: "free_pdf",
    category: "Foundation",
    level: "Beginner",
    durationOrPages: "4-Page Printable PDF",
    summary:
      "Step-by-step petal rounds, stitch counts, and cotton yarn blocking guide for a 35-minute handmade coaster.",
    pdfUrl: "/pdfs/easy-floral-coaster.pdf",
    youtubeId: "",
    timestamps: [],
    isBookmarked: true,
  },
  {
    id: "res-lace-bookmark-pdf",
    title: "Lace Flower Bookmark Pattern",
    slug: "lace-flower-bookmark-pdf",
    type: "free_pdf",
    category: "Foundation",
    level: "Beginner",
    durationOrPages: "3-Page Printable PDF",
    summary:
      "Lightweight chain-loop flower bookmark ideal for using up leftover DK or sport cotton scrap yarn.",
    pdfUrl: "/pdfs/lace-flower-bookmark.pdf",
    youtubeId: "",
    timestamps: [],
    isBookmarked: true,
  },
  {
    id: "res-granny-square-pdf",
    title: "Classic Granny Square Starter",
    slug: "classic-granny-square-pdf",
    type: "free_pdf",
    category: "Colorwork",
    level: "Beginner",
    durationOrPages: "5-Page Printable PDF",
    summary:
      "Clear corner chain guide and tension tips so your granny squares stay crisp and square for totes or blankets.",
    pdfUrl: "/pdfs/classic-granny-square.pdf",
    youtubeId: "",
    timestamps: [],
    isBookmarked: true,
  },
];

export const FALLBACK_STITCH_NOTES: SavedStitchNote[] = [
  {
    id: "note-amigurumi-tension",
    topicTitle: "Amigurumi Tension Reminder",
    questionOrNote:
      "Use 3.5mm hook with Cotton DK yarn for tighter amigurumi stitches so stuffing never shows through.",
    instructorReply:
      "Mimsy tip: Great pairing! Also try yarn-under single crochet for even tighter, brick-like plushie stitches.",
    createdAt: "2026-11-22T10:15:00.000Z",
  },
  {
    id: "note-coaster-tail",
    topicTitle: "Floral Coaster Center Tail",
    questionOrNote:
      "Leave a 5-inch tail on the magic ring before pulling tight, then weave clockwise twice so washing won't loosen it.",
    instructorReply:
      "Saved in your stitch notebook — bring this reminder to your next 1-on-1 call if you would like Mimsy to demonstrate it live.",
    createdAt: "2026-11-18T14:30:00.000Z",
  },
];
