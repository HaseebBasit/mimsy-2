import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage } from "@/components/LegalPage";
import { buildPageMetadata } from "@/lib/seo";
import { SUPPORT_HREF, SUPPORT_LABEL } from "@/lib/contact";

export const metadata: Metadata = buildPageMetadata({
  title: "Terms of Service",
  description:
    "Terms of Service for purchasing digital crochet PDF patterns, video courses, and live 1-on-1 coaching sessions on MIMSY Crochet.",
  path: "/terms",
});

export default function TermsPage() {
  return (
    <LegalPage
      title="Terms of use"
      intro="The plain version of what you can expect from us, and what we ask of you."
      updated="December 2026"
      sections={[
        { title: "Using our patterns", body: <p>All paid and free PDF crochet patterns, stitch charts and video walkthroughs on MIMSY Crochet are for personal craft use. You may sell finished handmade items made in small batches with pattern credit to MIMSY Crafts, but you may not redistribute, resell, upload or share our PDF files, course videos or written pattern text.</p> },
        { title: "Courses and live 1-on-1 sessions", body: <p>Course enrollments give personal access through your verified student account. Live 1-on-1 sessions are scheduled in Asia/Shanghai (GMT+8) with Pakistan time (PKT) previews. Rescheduling is free up to 12 hours before the session starts.</p> },
        { title: "Payments and refunds", body: <p>Orders paid by bank transfer, JazzCash or EasyPaisa unlock once the studio has checked your transaction reference and receipt. Because PDFs and unlocked videos cannot be returned once delivered, completed digital purchases are non-refundable unless you were billed twice or access cannot be restored.</p> },
        { title: "Your account", body: <p>One account is for one learner. Accounts that try to gain unauthorized access, tamper with verification or share paid studio files may be suspended.</p> },
        { title: "Questions", body: <p>Questions about these terms? Email <a href={SUPPORT_HREF}>{SUPPORT_LABEL}</a> or use the <Link href="/contact">contact page</Link>.</p> },
      ]}
    />
  );
}
