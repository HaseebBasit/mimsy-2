import type { Metadata } from "next";
import { AuthShell } from "@/components/AuthShell";

export const metadata: Metadata = {
  title: "Sign In — MIMSY Crochet Patterns & Classes",
  description:
    "Sign in to your Mimsy account to track crochet courses, download PDF patterns, and manage live 1-on-1 sessions.",
};

export default function LoginPage() {
  return <AuthShell initialMode="login" />;
}
