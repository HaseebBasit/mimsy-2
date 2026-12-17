"use client";
/* eslint-disable @next/next/no-img-element */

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
      <div className="fixed inset-0 z-[60] flex items-center justify-center bg-[#261A17]/60 p-3 sm:p-4" role="dialog" aria-modal="true" aria-labelledby="payment-submitted-title" onClick={(e) => { if (e.target === e.currentTarget) close(); }}>
        <div ref={dialogRef} tabIndex={-1} className="m-reveal relative w-full max-w-md max-h-full overflow-y-auto rounded-[10px] bg-white outline-none shadow-[0_30px_80px_rgba(38,26,23,.35)]">
          <div className="relative overflow-hidden bg-[#F8CDB5] px-7 pt-8 pb-6">
            <img src="/design/doily-dark.svg" alt="" aria-hidden="true" className="m-spin absolute max-w-none pointer-events-none w-[380px] right-[-150px] top-[-170px] opacity-10" />
            <button type="button" onClick={close} aria-label="Close" className="absolute top-3 right-3 w-11 h-11 rounded-full bg-white/70 hover:bg-white flex items-center justify-center"><X className="w-5 h-5" /></button>
            <span className="relative w-14 h-14 rounded-full bg-white flex items-center justify-center"><CheckCircle2 className="w-7 h-7 text-[#4E6248]" aria-hidden="true" /></span>
            <h2 id="payment-submitted-title" className="relative m-h3 mt-4">Receipt sent</h2>
            <p className="relative m-0 mt-1 text-[16px]"><strong>{submitted.title}</strong>{submitted.detail ? <>, {submitted.detail}</> : null}.</p>
          </div>
          <div className="px-7 py-6 flex flex-col gap-4">
            <ol className="m-0 p-0 list-none flex flex-col">
              {[
                { Icon: Clock, head: "Under review", body: "Mimsy checks the amount and Transaction ID, usually within a few hours." },
                { Icon: Mail, head: "We will email you", body: email ? <>At <strong className="break-all">{email}</strong> as soon as your {copy.what} is approved.</> : <>As soon as your {copy.what} is approved.</> },
                { Icon: Sparkles, head: "Then you are in", body: copy.unlock },
              ].map(({ Icon, head, body }) => (
                <li key={head} className="flex gap-3 py-3 border-b-2 border-dashed border-[#EADCD2] last:border-b-0">
                  <Icon className="w-5 h-5 text-[#B54E30] flex-none mt-0.5" aria-hidden="true" />
                  <span className="text-[15px] leading-[1.5]"><strong className="block text-[16px]">{head}</strong><span className="text-[#6E5B53]">{body}</span></span>
                </li>
              ))}
            </ol>
            <div className="flex flex-wrap gap-3">
              <Link href={copy.portalHref} onClick={close} className="m-btn m-btn-clay flex-1">{copy.portalLabel}</Link>
              <button type="button" onClick={close} className="m-btn m-btn-outline">Close</button>
            </div>
          </div>
        </div>
      </div>
    </ModalPortal>
  );
}
