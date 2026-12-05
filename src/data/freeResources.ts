export interface StarterPdfPattern {
  id: string;
  title: string;
  subtitle: string;
  imageLabel: string;
  fileName: string;
  pagesCount: number;
  src?: string;
}

export interface StitchVideoLesson {
  id: string;
  numberLabel: string;
  title: string;
  durationBadge: string;
  levelTone: "beginner" | "intermediate";
  note: string;
  thumbnailLabel: string;
  abbreviations: { code: string; meaning: string }[];
  quickTip: string;
  src?: string;
}

export interface YarnConversionRow {
  cycCategory: string;
  metricHook: string;
  usHook: string;
  bestUsedFor: string;
}

export const YARN_CONVERSION_ROWS: YarnConversionRow[] = [
  {
    cycCategory: "0 • Lace / Crochet Thread",
    metricHook: "1.5 – 2.25 mm",
    usHook: "Steel 6–8 / B-1",
    bestUsedFor: "Doilies, fine lacework, delicate shawls",
  },
  {
    cycCategory: "1 • Super Fine (Sock / Baby)",
    metricHook: "2.25 – 3.5 mm",
    usHook: "B-1 to E-4",
    bestUsedFor: "Socks, baby items, fine amigurumi details",
  },
  {
    cycCategory: "2 • Fine (Sport)",
    metricHook: "3.5 – 4.5 mm",
    usHook: "E-4 to 7",
    bestUsedFor: "Light scarves, lightweight baby garments",
  },
  {
    cycCategory: "3 • Light (DK / Light Worsted)",
    metricHook: "4.5 – 5.5 mm",
    usHook: "7 to I-9",
    bestUsedFor: "Amigurumi plushies, garments, pocket wallets",
  },
  {
    cycCategory: "4 • Medium (Worsted / Aran)",
    metricHook: "5.5 – 6.5 mm",
    usHook: "I-9 to K-10½",
    bestUsedFor: "Beginner projects, blankets, tote bags, hats",
  },
  {
    cycCategory: "5 • Bulky (Chunky)",
    metricHook: "6.5 – 9.0 mm",
    usHook: "K-10½ to M-13",
    bestUsedFor: "Chunky cardigans, baskets, cozy winter scarves",
  },
];
