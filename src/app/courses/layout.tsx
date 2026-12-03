import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Crochet Video Courses & Live 1-on-1 Coaching",
  description:
    "Step-by-step crochet courses and live 1-on-1 stitch review sessions with Mimsy on Google Meet or Zoom.",
  path: "/courses",
});

export default function CoursesLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
