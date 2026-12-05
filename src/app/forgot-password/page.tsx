import type { Metadata } from "next";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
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
    <div className="min-h-screen flex flex-col bg-[#FAF6F2] text-[#231915]">
      <Navbar />
      <main id="main-content" tabIndex={-1} className="flex-1 px-4 sm:px-6 focus:outline-none">
        <ForgotPasswordForm initialEmail={initialEmail} />
      </main>
      <Footer />
    </div>
  );
}
