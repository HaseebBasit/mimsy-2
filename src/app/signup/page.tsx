import type { Metadata } from "next";
import { AuthShell } from "@/components/AuthShell";

export const metadata: Metadata = {
  title: "Create Account — MIMSY Crochet Patterns & Classes",
  description:
    "Create your free Mimsy account to start learning crochet step by step, download starter patterns, and book live help.",
};

export default function SignupPage() {
  return <AuthShell initialMode="signup" />;
}
