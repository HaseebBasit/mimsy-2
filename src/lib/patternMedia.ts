import { resolveApiAssetUrl } from "@/lib/api";
import type { PatternStep } from "@/data/studentPatterns";

export const PATTERN_FALLBACK_COVER = "/images/hero-crochet.jpg";

/**
 * Extracts a YouTube video ID from standard watch, short, shorts, or embed URLs (or bare ID).
 */
export function extractYoutubeIdFromUrl(input: string): string {
  const raw = String(input || "").trim();
  if (!raw) return "";
  const match = raw.match(
    /(?:youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{6,15})/i
  );
  if (match) return match[1];
  return /^[A-Za-z0-9_-]{6,15}$/.test(raw) ? raw : "";
}

/**
 * Detects direct HTML5 playable video files (.mp4, .webm, .mov, .m4v).
 */
export function isDirectVideoFileUrl(input?: string): boolean {
  const raw = String(input || "").trim();
  if (!raw) return false;
  return /\.(mp4|webm|mov|m4v)(\?.*)?$/i.test(raw);
}

/**
 * Builds privacy-enhanced YouTube embed URL from any YouTube URL or ID.
 */
export function getYoutubeEmbedUrl(urlOrId?: string): string {
  const id = extractYoutubeIdFromUrl(urlOrId || "");
  if (!id) return "";
  return `https://www.youtube-nocookie.com/embed/${id}?rel=0&modestbranding=1`;
}

/**
 * Resolves a cover/gallery image URL cleanly with safe studio fallback.
 */
export function resolvePatternCoverUrl(
  rawUrl?: string,
  fallback: string = PATTERN_FALLBACK_COVER
): string {
  const cleaned = String(rawUrl || "").trim();
  if (!cleaned) return fallback;
  return resolveApiAssetUrl(cleaned) || fallback;
}

/**
 * Generates clean starter crochet row checklist items matching the pattern's title & tier.
 */
export function generateStarterPatternRows(
  totalRows = 16,
  projectTitle = "Crochet Pattern",
  tier: "beginner" | "advanced" = "beginner"
): PatternStep[] {
  const safeTotal = Math.max(4, Math.min(Number(totalRows) || 16, 60));
  const templates =
    tier === "advanced"
      ? [
          {
            title: "Slip Knot & Foundation Chain",
            instruction: `Make a slip knot leaving a 6-inch tail and chain the structured foundation base for ${projectTitle}.`,
            stitchCount: "Base ch",
          },
          {
            title: "Structured Base Row",
            instruction:
              "Work 1 sc into 2nd ch from hook and across; work 3 sc into corner stitch to turn smoothly.",
            stitchCount: "28 sts",
          },
          {
            title: "Back-Loop Ribbed Ridge",
            instruction:
              "Ch 1, turn. Work sc in back loop only (BLO) across row for a clean architectural fold.",
            stitchCount: "28 sts",
          },
          {
            title: "Textured Stitch Panel",
            instruction:
              "Alternate front-post and back-post stitches across the main body panel for crisp woven structure.",
            stitchCount: "28 sts",
          },
          {
            title: "Gusset & Corner Shaping",
            instruction:
              "Work 2 invisible decreases at outer corners and place locking stitch markers at pivot points.",
            stitchCount: "26 sts",
          },
          {
            title: "Reinforced Edging & Finishing",
            instruction:
              "Work crab stitch (reverse sc) border along the outer rim, fasten off securely, and weave in tails.",
            stitchCount: "Border",
          },
        ]
      : [
          {
            title: "Slip Knot & Foundation Chain",
            instruction: `Tie a relaxed slip knot and chain the starting foundation stitches for ${projectTitle}.`,
            stitchCount: "Base ch",
          },
          {
            title: "First Single Crochet Row",
            instruction:
              "Insert hook into 2nd ch from hook and work 1 sc into each stitch across. Ch 1 and turn.",
            stitchCount: "18 sts",
          },
          {
            title: "Main Body Tension Row",
            instruction:
              "Work 1 sc into each stitch across; keep yarn tension light so side edges remain straight.",
            stitchCount: "18 sts",
          },
          {
            title: "Pocket / Shaping Section",
            instruction:
              "Fold bottom panel upward and mark alignment points at both edges with stitch markers.",
            stitchCount: "18 sts",
          },
          {
            title: "Side Seam & Flap Join",
            instruction:
              "Join side seams neatly with slip stitches or whip-stitch through both fabric layers.",
            stitchCount: "16 sts",
          },
          {
            title: "Fasten Off & Weave Ends",
            instruction:
              "Pull yarn tail through final loop, sew button/hardware securely, and weave in all ends.",
            stitchCount: "Finish",
          },
        ];

  return Array.from({ length: safeTotal }, (_, idx) => {
    const rowNumber = idx + 1;
    const tIdx =
      idx === 0
        ? 0
        : idx === safeTotal - 1
          ? templates.length - 1
          : 1 + ((idx - 1) % (templates.length - 2));
    const template = templates[tIdx];
    return {
      rowNumber,
      title: `Row ${rowNumber}: ${template.title}`,
      instruction: template.instruction,
      stitchCount: template.stitchCount,
    };
  });
}
