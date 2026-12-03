import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "About Mimsy Crafts Studio",
  description:
    "Meet Mimsy, founder of MIMSY Crochet Studio, and discover how our friendly patterns, courses, and 1-on-1 coaching help makers worldwide.",
  path: "/about",
});

export default function AboutLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
