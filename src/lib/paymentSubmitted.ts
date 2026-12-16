/**
 * Shows the "thank you, we're reviewing your payment" screen from any
 * purchase flow. PaymentSubmittedDialog (mounted once in the root layout)
 * listens for this event.
 */
export type PaymentSubmittedKind = "course" | "pattern" | "live";

export interface PaymentSubmittedDetail {
  kind: PaymentSubmittedKind;
  title: string;
  /** Optional extra line, e.g. the chosen live-session slot. */
  detail?: string;
}

export const PAYMENT_SUBMITTED_EVENT = "mimsy:payment-submitted";

export function announcePaymentSubmitted(detail: PaymentSubmittedDetail) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(
    new CustomEvent<PaymentSubmittedDetail>(PAYMENT_SUBMITTED_EVENT, { detail })
  );
}
