import type { Metadata } from "next";
import { AuthShell } from "@/components/AuthShell";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Sign In",
  description:
    "Sign in to your Mimsy account to track crochet courses, download PDF patterns, and manage live 1-on-1 sessions.",
  path: "/login",
});

export default function LoginPage() {
  return <AuthShell initialMode="login" />;
}
