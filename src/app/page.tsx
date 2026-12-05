import type { Metadata } from "next";
import HomePage from "@/components/HomePage";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "MIMSY — Crochet Patterns & Classes",
  description:
    "Download easy-to-follow PDF patterns, watch step-by-step video lessons, and book live 1-on-1 help whenever you get stuck on a row.",
  path: "/",
  absoluteTitle: true,
});

export default function Page() {
  return <HomePage />;
}
