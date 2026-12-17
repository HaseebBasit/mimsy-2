import type { Metadata } from "next";
import { AuthFrame } from "@/components/AuthFrame";
import { ForgotPasswordForm } from "@/components/ForgotPasswordForm";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Reset Password",
  description: "Reset your MIMSY Crochet account password with a code sent to your email.",
  path: "/forgot-password",
  noIndex: true,
});

export default async function ForgotPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ email?: string | string[] }>;
}) {
  const { email } = await searchParams;
  const initialEmail = (Array.isArray(email) ? email[0] : email)?.slice(0, 254) ?? "";
  return (
    <AuthFrame panel="forgot">
      <ForgotPasswordForm initialEmail={initialEmail} />
    </AuthFrame>
  );
}
