import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Free Crochet Guides, Charts & Starter PDFs",
  description:
    "Download free starter crochet PDFs, read US to UK stitch conversion charts, and access quick tension and magic ring tips.",
  path: "/free-resources",
});

export default function FreeResourcesLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
