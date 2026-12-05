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

