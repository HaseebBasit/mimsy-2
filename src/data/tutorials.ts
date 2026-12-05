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

