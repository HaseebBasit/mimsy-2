"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { CheckCircle2, Clock, Mail, Sparkles, X } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { ModalPortal } from "@/components/ModalPortal";
import { useDialogA11y } from "@/lib/useDialogA11y";
import {
  PAYMENT_SUBMITTED_EVENT,
  type PaymentSubmittedDetail,
} from "@/lib/paymentSubmitted";

const COPY: Record<
  PaymentSubmittedDetail["kind"],
  { what: string; unlock: string; portalHref: string; portalLabel: string }
> = {
  course: {
    what: "course",
    unlock: "Once verified, every lesson unlocks in your student portal.",
    portalHref: "/dashboard/courses",
    portalLabel: "Go to My Courses",
  },
  pattern: {
    what: "pattern",
    unlock: "Once verified, the pattern and its video guide unlock in your portal.",
    portalHref: "/dashboard/patterns",
    portalLabel: "Go to My Patterns",
  },
  live: {
    what: "live session",
    unlock:
      "Once verified, your slot is confirmed and Mimsy sends your Google Meet or Zoom link.",
    portalHref: "/dashboard/live-class",
    portalLabel: "Go to Live Classes",
  },
};

export function PaymentSubmittedDialog() {
  const { user } = useAuth();
  const [submitted, setSubmitted] = useState<PaymentSubmittedDetail | null>(null);

  useEffect(() => {
    const handle = (event: Event) => {
      const detail = (event as CustomEvent<PaymentSubmittedDetail>).detail;
      if (detail) setSubmitted(detail);
    };
    window.addEventListener(PAYMENT_SUBMITTED_EVENT, handle);
    return () => window.removeEventListener(PAYMENT_SUBMITTED_EVENT, handle);
  }, []);

  const close = useCallback(() => setSubmitted(null), []);
  const dialogRef = useDialogA11y<HTMLDivElement>(Boolean(submitted), close);

  if (!submitted) return null;
  const copy = COPY[submitted.kind];
  const email = user?.email;

  return (
    <ModalPortal>
      <div
        className="fixed inset-0 z-[60] flex items-center justify-center bg-[#231915]/55 backdrop-blur-xs p-3 sm:p-4"
        role="dialog"
        aria-modal="true"
        aria-labelledby="payment-submitted-title"
        onClick={(e) => {
          if (e.target === e.currentTarget) close();
        }}
      >
        <div
          ref={dialogRef}
          tabIndex={-1}
          className="relative flex flex-col w-full max-w-md max-h-full overflow-clip rounded-3xl bg-[#FAF6F2] border border-[#E6D6CC] shadow-2xl outline-none animate-modal-pop"
        >
          <button
            type="button"
            onClick={close}
            aria-label="Close"
            className="absolute top-3 right-3 z-10 min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-full text-[#5E504A] hover:bg-[#E6D6CC]/60"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="overflow-y-auto overscroll-contain">
            <div className="px-6 pt-8 pb-6 text-center bg-[#F4E7E0] border-b border-[#E6D6CC]">
              <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-[#DCE3D6] ring-8 ring-[#DCE3D6]/40">
                <CheckCircle2 className="h-9 w-9 text-[#4D5E46]" aria-hidden="true" />
              </div>
              <h2
                id="payment-submitted-title"
                className="font-serif text-2xl font-bold text-[#231915]"
              >
                Thank you for your payment!
              </h2>
              <p className="mt-2 text-sm text-[#5E504A]">
                We&apos;ve received your receipt for{" "}
                <strong className="text-[#231915]">{submitted.title}</strong>
                {submitted.detail ? <> · {submitted.detail}</> : null}.
              </p>
            </div>

            <ol className="px-6 py-5 space-y-4 text-sm text-[#5E504A]">
              <li className="flex gap-3">
                <Clock className="mt-0.5 h-5 w-5 shrink-0 text-[#9E4427]" aria-hidden="true" />
                <span>
                  <strong className="block text-[#231915]">Under review</strong>
                  Mimsy checks every payment by hand, usually within 24 hours.
                </span>
              </li>
              <li className="flex gap-3">
                <Mail className="mt-0.5 h-5 w-5 shrink-0 text-[#9E4427]" aria-hidden="true" />
                <span>
                  <strong className="block text-[#231915]">We&apos;ll email you</strong>
                  {email ? (
                    <>
                      A confirmation will be sent to{" "}
                      <strong className="text-[#231915] break-all">{email}</strong> as soon
                      as your {copy.what} is approved.
                    </>
                  ) : (
                    <>You&apos;ll get a confirmation email as soon as your {copy.what} is approved.</>
                  )}
                </span>
              </li>
              <li className="flex gap-3">
                <Sparkles className="mt-0.5 h-5 w-5 shrink-0 text-[#9E4427]" aria-hidden="true" />
                <span>
                  <strong className="block text-[#231915]">Then you&apos;re in</strong>
                  {copy.unlock}
                </span>
              </li>
            </ol>

            <div className="px-6 pb-6 flex flex-col sm:flex-row gap-3">
              <Link
                href={copy.portalHref}
                onClick={close}
                className="flex-1 min-h-[44px] inline-flex items-center justify-center rounded-full bg-[#9E4427] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#85381F] transition-colors"
              >
                {copy.portalLabel}
              </Link>
              <button
                type="button"
                onClick={close}
                className="min-h-[44px] rounded-full border border-[#DFC7BA] px-5 py-2.5 text-sm font-medium text-[#5E504A] hover:bg-[#F4E7E0] transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      </div>
    </ModalPortal>
  );
}
