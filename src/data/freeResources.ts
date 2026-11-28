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

export const STARTER_PDF_PATTERNS: StarterPdfPattern[] = [
  {
    id: "easy-floral-coaster",
    title: "Easy Floral Coaster Pattern",
    subtitle: "Beginner Friendly • Photo Guide • 12 mins read",
    imageLabel: "Easy Floral Coaster Photo",
    fileName: "Easy Floral Coaster Pattern.pdf",
    pagesCount: 4,
  },
  {
    id: "lace-flower-bookmark",
    title: "Lace Flower Bookmark Pattern",
    subtitle: "Beginner Friendly • Basic Stitches • Printable PDF",
    imageLabel: "Lace Flower Bookmark Photo",
    fileName: "Lace Flower Bookmark Pattern.pdf",
    pagesCount: 3,
  },
  {
    id: "classic-granny-square",
    title: "Classic Granny Square Starter Pattern",
    subtitle: "Beginner • Foundation Stitch Practice • Printable PDF",
    imageLabel: "Classic Granny Square Photo",
    fileName: "Classic Granny Square Starter Pattern.pdf",
    pagesCount: 5,
  },
];

export const STITCH_VIDEO_LESSONS: StitchVideoLesson[] = [
  {
    id: "slip-knot-chain",
    numberLabel: "01",
    title: "01. The Slip Knot & Foundation Chain",
    durationBadge: "6 mins • Beginner",
    levelTone: "beginner",
    note: "The very first step for every crochet project.",
    thumbnailLabel: "Stitch Video Thumbnail (16:10)",
    abbreviations: [
      { code: "sk", meaning: "Slip Knot — starting loop on your hook" },
      { code: "ch", meaning: "Chain Stitch — foundation row loops" },
      { code: "yo", meaning: "Yarn Over — wrapping yarn back to front" },
    ],
    quickTip:
      "Keep your chain loops relaxed so your hook glides easily when working back across Row 1.",
  },
  {
    id: "magic-ring",
    numberLabel: "02",
    title: "02. Mastering the Magic Ring",
    durationBadge: "12 mins • Beginner",
    levelTone: "beginner",
    note: "The essential starting loop for amigurumi & rounds.",
    thumbnailLabel: "Stitch Video Thumbnail (16:10)",
    abbreviations: [
      { code: "MR", meaning: "Magic Ring — adjustable starting circle" },
      { code: "sc", meaning: "Single Crochet worked into the ring" },
      { code: "sl st", meaning: "Slip Stitch — optional round join" },
    ],
    quickTip:
      "Leave a 5-inch starting tail so you can pull the center tight and weave the tail securely inside.",
  },
  {
    id: "single-crochet-row",
    numberLabel: "03",
    title: "03. Single Crochet (sc) Row by Row",
    durationBadge: "10 mins • Beginner",
    levelTone: "beginner",
    note: "The core building stitch for toys and blankets.",
    thumbnailLabel: "Stitch Video Thumbnail (16:10)",
    abbreviations: [
      { code: "sc", meaning: "Single Crochet — compact, sturdy stitch" },
      { code: "tch", meaning: "Turning Chain — 1 chain at the end of a row" },
      { code: "st(s)", meaning: "Stitch(es) — count at the end of each row" },
    ],
    quickTip:
      "Clip a stitch marker into the first stitch of every row so your blanket edges stay straight.",
  },
  {
    id: "invisible-decrease",
    numberLabel: "04",
    title: "04. Invisible Decrease (inv-dec)",
    durationBadge: "9 mins • Intermediate",
    levelTone: "intermediate",
    note: "Keep amigurumi shaping smooth with no gaps.",
    thumbnailLabel: "Stitch Video Thumbnail (16:10)",
    abbreviations: [
      { code: "FLO", meaning: "Front Loop Only — loop closest to you" },
      { code: "inv-dec", meaning: "Invisible Decrease across two front loops" },
      { code: "rep", meaning: "Repeat — work the bracketed steps around" },
    ],
    quickTip:
      "Insert your hook under the front loops of the next two stitches before yarning over once.",
  },
];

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
