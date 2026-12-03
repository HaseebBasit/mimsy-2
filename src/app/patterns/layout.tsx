import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Crochet Patterns Catalog",
  description:
    "Browse handcrafted amigurumi, garment, bag, and home decor crochet patterns with beginner and advanced tier PDFs and video walkthroughs.",
  path: "/patterns",
});

export default function PatternsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
