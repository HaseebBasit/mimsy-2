import type { Metadata } from "next";
import { AuthShell } from "@/components/AuthShell";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Create Account",
  description:
    "Create your free Mimsy account to start learning crochet step by step, download starter patterns, and book live help.",
  path: "/signup",
});

/** Flattens Next.js searchParams to single string values. */
async function readQuery(
  searchParams: Promise<Record<string, string | string[] | undefined>>
): Promise<Record<string, string>> {
  const raw = await searchParams;
  const out: Record<string, string> = {};
  for (const [key, value] of Object.entries(raw)) {
    const first = Array.isArray(value) ? value[0] : value;
    if (typeof first === "string") out[key] = first.slice(0, 500);
  }
  return out;
}

export default async function SignupPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return <AuthShell initialMode="signup" query={await readQuery(searchParams)} />;
}
