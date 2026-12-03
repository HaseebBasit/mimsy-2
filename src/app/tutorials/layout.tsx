import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Crochet Stitch Video Tutorials",
  description:
    "Learn essential crochet stitches step by step with Mimsy's slow-motion tutorials for beginners and intermediate makers.",
  path: "/tutorials",
});

export default function TutorialsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
