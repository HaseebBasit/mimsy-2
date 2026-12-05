import type { Metadata } from "next";
import { AuthShell } from "@/components/AuthShell";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Sign In",
  description:
    "Sign in to your Mimsy account to track crochet courses, download PDF patterns, and manage live 1-on-1 sessions.",
  path: "/login",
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

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return <AuthShell initialMode="login" query={await readQuery(searchParams)} />;
}
