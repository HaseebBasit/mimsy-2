import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage } from "@/components/LegalPage";
import { buildPageMetadata } from "@/lib/seo";
import { SUPPORT_EMAIL, SUPPORT_HREF } from "@/lib/contact";

export const metadata: Metadata = buildPageMetadata({
  title: "Privacy Policy",
  description:
    "How MIMSY Crochet collects, uses and protects your account, payment verification and learning data.",
  path: "/privacy",
});

export default function PrivacyPage() {
  return (
    <LegalPage
      title="Privacy policy"
      intro="What we keep, why we keep it and how to have it removed."
      updated="December 2026"
      sections={[
        { title: "What we collect", body: <p>When you create an account, verify your email or pay for a pattern, course or live session, we keep your name, email address, skill level, optional timezone, course progress and payment verification details (transaction ID and receipt image).</p> },
        { title: "How we use it", body: <p>Only to sign you in, check bank transfer, JazzCash and EasyPaisa receipts, deliver your PDFs and video lessons, and arrange your live sessions. We never sell or rent your personal information.</p> },
        { title: "Staying signed in", body: <p>Sign-in tokens are kept in your browser when &ldquo;Remember me&rdquo; is ticked, and cleared when the browser closes if it is not. You can sign out at any time from your dashboard.</p> },
        { title: "Who we share it with", body: <p>Studio images and receipts are stored with Cloudinary, and lesson videos are embedded from YouTube. Receipt uploads are checked for safe image and PDF formats.</p> },
        { title: "Deleting your data", body: <p>To update or delete your account, {SUPPORT_EMAIL ? <>email <a href={SUPPORT_HREF}>{SUPPORT_EMAIL}</a> or use </> : "use "}<Link href="/contact">our contact form</Link>.</p> },
      ]}
    />
  );
}
