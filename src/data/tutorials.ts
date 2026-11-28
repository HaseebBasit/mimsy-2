export type TutorialTopicCategory =
  | "All Tutorials"
  | "Foundation Stitches"
  | "Magic Ring & Amigurumi"
  | "Color Changes"
  | "Troubleshooting";

export type TutorialSkillLevel = "Beginner" | "Intermediate";

export interface TutorialChapter {
  time: string;
  label: string;
}

export interface TutorialItem {
  id: string;
  title: string;
  topic: Exclude<TutorialTopicCategory, "All Tutorials">;
  skillLevel: TutorialSkillLevel;
  duration: string;
  viewsLabel: string;
  instructor: string;
  thumbnailLabel: string;
  description: string;
  chapters: TutorialChapter[];
  src?: string;
  youtubeId?: string;
}

export const TUTORIAL_TOPICS: TutorialTopicCategory[] = [
  "All Tutorials",
  "Foundation Stitches",
  "Magic Ring & Amigurumi",
  "Color Changes",
  "Troubleshooting",
];

export const TUTORIALS: TutorialItem[] = [
  {
    id: "slip-knot-foundation-chain",
    title: "The Slip Knot & Foundation Chain",
    topic: "Foundation Stitches",
    skillLevel: "Beginner",
    duration: "8 mins",
    viewsLabel: "14,200 views",
    instructor: "Mimsy",
    thumbnailLabel: "Tutorial Thumbnail: Slip Knot & Chain",
    description:
      "Learn how to tie a secure slip knot and keep your starting chain tension even.",
    chapters: [
      { time: "00:00", label: "Yarn Hold" },
      { time: "02:15", label: "First Loop" },
      { time: "05:40", label: "Common Mistakes" },
      { time: "08:10", label: "Practice Swatch" },
    ],
  },
  {
    id: "mastering-magic-ring",
    title: "Mastering the Magic Ring (Magic Loop)",
    topic: "Magic Ring & Amigurumi",
    skillLevel: "Beginner",
    duration: "12 mins",
    viewsLabel: "21,800 views",
    instructor: "Mimsy",
    thumbnailLabel: "Tutorial Thumbnail: Magic Ring Loop",
    description:
      "Step-by-step guide to starting amigurumi rounds with a tight, gap-free center.",
    chapters: [
      { time: "00:00", label: "Yarn Hold" },
      { time: "02:15", label: "First Loop" },
      { time: "05:40", label: "Common Mistakes" },
      { time: "08:10", label: "Practice Swatch" },
    ],
  },
  {
    id: "single-crochet-basics",
    title: "Single Crochet (sc) Stitch Basics",
    topic: "Foundation Stitches",
    skillLevel: "Beginner",
    duration: "10 mins",
    viewsLabel: "11,500 views",
    instructor: "Mimsy",
    thumbnailLabel: "Tutorial Thumbnail: Single Crochet Rows",
    description:
      "Build neat, sturdy rows and learn where to insert your hook at the end of every row.",
    chapters: [
      { time: "00:00", label: "Yarn Hold" },
      { time: "02:15", label: "First Loop" },
      { time: "05:40", label: "Common Mistakes" },
      { time: "08:10", label: "Practice Swatch" },
    ],
  },
  {
    id: "invisible-decrease-amigurumi",
    title: "Invisible Decrease (inv-dec) for Amigurumi",
    topic: "Magic Ring & Amigurumi",
    skillLevel: "Intermediate",
    duration: "11 mins",
    viewsLabel: "9,400 views",
    instructor: "Mimsy",
    thumbnailLabel: "Tutorial Thumbnail: Invisible Decrease",
    description:
      "Shape plushie heads and limbs smoothly without bumpy stitches or stuffing gaps.",
    chapters: [
      { time: "00:00", label: "Yarn Hold" },
      { time: "02:15", label: "First Loop" },
      { time: "05:40", label: "Common Mistakes" },
      { time: "08:10", label: "Practice Swatch" },
    ],
  },
  {
    id: "seamless-multi-color-changes",
    title: "Seamless Multi-Color Yarn Changes",
    topic: "Color Changes",
    skillLevel: "Intermediate",
    duration: "15 mins",
    viewsLabel: "7,200 views",
    instructor: "Mimsy",
    thumbnailLabel: "Tutorial Thumbnail: Multi-Color Yarn Change",
    description:
      "Switch yarn colors mid-row or in the round cleanly without loose ends showing.",
    chapters: [
      { time: "00:00", label: "Yarn Hold" },
      { time: "02:15", label: "First Loop" },
      { time: "05:40", label: "Common Mistakes" },
      { time: "08:10", label: "Practice Swatch" },
    ],
  },
  {
    id: "fix-uneven-edges-tension",
    title: "How to Fix Uneven Edges & Tension Issues",
    topic: "Troubleshooting",
    skillLevel: "Beginner",
    duration: "14 mins",
    viewsLabel: "13,600 views",
    instructor: "Mimsy",
    thumbnailLabel: "Tutorial Thumbnail: Straight Blanket Edges",
    description:
      "Spot accidental increases or dropped stitches early so your blankets stay straight.",
    chapters: [
      { time: "00:00", label: "Yarn Hold" },
      { time: "02:15", label: "First Loop" },
      { time: "05:40", label: "Common Mistakes" },
      { time: "08:10", label: "Practice Swatch" },
    ],
  },
];
