import type { Metadata } from "next";
import { AuthShell } from "@/components/AuthShell";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Create Account",
  description:
    "Create your free Mimsy account to start learning crochet step by step, download starter patterns, and book live help.",
  path: "/signup",
});

export default function SignupPage() {
  return <AuthShell initialMode="signup" />;
}
