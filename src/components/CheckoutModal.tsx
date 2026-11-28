"use client";

import { useState } from "react";
import {
  CheckCircle2,
  CreditCard,
  Landmark,
  Lock,
  ShieldCheck,
  Upload,
  X,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";

type PaymentTab = "stripe" | "local";

/**
 * Dual-payment checkout modal supporting instant Stripe unlock and
 * local Bank Transfer / JazzCash / EasyPaisa receipt upload.
 */
export function CheckoutModal() {
  const { activeCheckout, closeCheckout, completePurchase, user } = useAuth();
  const [paymentTab, setPaymentTab] = useState<PaymentTab>("stripe");
  const [transactionId, setTransactionId] = useState("");
  const [receiptFileName, setReceiptFileName] = useState("");
  const [localError, setLocalError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!activeCheckout) return null;

  const handleStripePay = async () => {
    setIsSubmitting(true);
    try {
      await completePurchase(activeCheckout, "stripe");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleLocalSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!transactionId.trim()) {
      setLocalError("Please enter your Transaction ID or reference number.");
      return;
    }
    setLocalError("");
    setIsSubmitting(true);
    try {
      await completePurchase(
        activeCheckout,
        "local",
        `${transactionId.trim()}${receiptFileName ? ` (${receiptFileName})` : ""}`
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#231915]/60 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="checkout-modal-title"
      onClick={closeCheckout}
    >
      <div
        className="w-full max-w-xl bg-[#FAF6F2] border border-[#E5CFC2] rounded-2xl p-5 sm:p-7 shadow-xl relative max-h-[92vh] overflow-y-auto animate-modal-pop"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={closeCheckout}
          aria-label="Close checkout modal"
          className="absolute top-4 right-4 p-2 rounded-lg text-[#5E504A] hover:text-[#231915] hover:bg-[#EFE4DD] transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="pr-8">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-[#DCE3D6] text-[#4D5E46]">
            <Lock className="w-3.5 h-3.5" aria-hidden="true" />
            {user ? `Checking out as ${user.name}` : "Secure Mimsy Checkout"}
          </span>
          <h2
            id="checkout-modal-title"
            className="mt-2.5 font-serif font-bold text-2xl text-[#231915]"
          >
            Complete Your Order
          </h2>
        </div>

        {/* Order Summary */}
        <div className="mt-4 bg-[#F4E7E0] border border-[#EBD7CC] rounded-xl p-4 space-y-2">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="font-serif font-bold text-lg text-[#231915] leading-snug">
                {activeCheckout.title}
              </p>
              {activeCheckout.tierLabel && (
                <p className="text-xs font-bold text-[#9E472A] mt-0.5">
                  Tier: {activeCheckout.tierLabel}
                </p>
              )}
              {activeCheckout.slot && (
                <p className="text-xs text-[#5E504A] mt-1">
                  Live Slot: <span className="font-bold text-[#231915]">{activeCheckout.slot}</span>
                  {activeCheckout.platform ? ` • via ${activeCheckout.platform}` : ""}
                </p>
              )}
            </div>
            <div className="text-right shrink-0">
              <p className="text-lg font-bold text-[#C86442]">
                ${activeCheckout.priceUsd.toFixed(2)} USD
              </p>
              <p className="text-xs font-medium text-[#5E504A]">
                PKR {activeCheckout.pricePkr.toLocaleString()}
              </p>
            </div>
          </div>
        </div>

        {/* Payment Method Tabs */}
        <div className="mt-5">
          <div
            role="tablist"
            aria-label="Payment Methods"
            className="bg-[#EFE4DD] p-1 rounded-xl grid grid-cols-1 sm:grid-cols-2 gap-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={paymentTab === "stripe"}
              onClick={() => setPaymentTab("stripe")}
              className={`inline-flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg text-xs sm:text-sm font-bold transition-all ${
                paymentTab === "stripe"
                  ? "bg-white text-[#231915] shadow-sm"
                  : "text-[#5E504A] hover:text-[#231915]"
              }`}
            >
              <CreditCard className="w-4 h-4 text-[#C86442]" aria-hidden="true" />
              International Card / Stripe
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={paymentTab === "local"}
              onClick={() => setPaymentTab("local")}
              className={`inline-flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg text-xs sm:text-sm font-bold transition-all ${
                paymentTab === "local"
                  ? "bg-white text-[#231915] shadow-sm"
                  : "text-[#5E504A] hover:text-[#231915]"
              }`}
            >
              <Landmark className="w-4 h-4 text-[#C86442]" aria-hidden="true" />
              Bank / JazzCash / EasyPaisa
            </button>
          </div>

          {paymentTab === "stripe" ? (
            <div className="mt-4 bg-white border border-[#EFE4DD] rounded-xl p-5 space-y-4">
              <div className="flex items-start gap-3">
                <CheckCircle2
                  className="w-5 h-5 text-[#4D5E46] shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <div className="text-sm text-[#5E504A]">
                  <p className="font-bold text-[#231915]">Instant Auto-Unlock</p>
                  <p className="mt-0.5 text-xs sm:text-sm">
                    Pay securely with Visa, Mastercard, or Stripe. Your pattern, course, or live
                    booking appears in your Student Dashboard immediately.
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap gap-2 text-[11px] font-bold text-[#5E504A]">
                {["Stripe", "VISA", "Mastercard", "Apple Pay"].map((badge) => (
                  <span
                    key={badge}
                    className="px-2.5 py-1 rounded-md bg-[#FAF6F2] border border-[#E5D8D0]"
                  >
                    {badge}
                  </span>
                ))}
              </div>

              <button
                type="button"
                disabled={isSubmitting}
                onClick={handleStripePay}
                className="w-full bg-[#C86442] hover:bg-[#B25333] disabled:opacity-60 text-white font-bold text-sm sm:text-base py-3.5 rounded-xl shadow-sm transition-colors"
              >
                {isSubmitting
                  ? "Processing..."
                  : `Pay Now & Unlock Instantly ($${activeCheckout.priceUsd.toFixed(2)})`}
              </button>
            </div>
          ) : (
            <form
              onSubmit={handleLocalSubmit}
              className="mt-4 bg-white border border-[#EFE4DD] rounded-xl p-5 space-y-4"
            >
              <div className="bg-[#F9EFEA] border border-[#EBD7CC] rounded-xl p-3.5 text-xs sm:text-sm space-y-1.5">
                <p className="font-bold text-[#231915]">
                  Transfer PKR {activeCheckout.pricePkr.toLocaleString()} to:
                </p>
                <p className="text-[#5E504A]">
                  <span className="font-bold text-[#231915]">Meezan Bank:</span> Mimsy Crafts Studio •
                  IBAN PK36MEZN0002810104921844
                </p>
                <p className="text-[#5E504A]">
                  <span className="font-bold text-[#231915]">JazzCash / EasyPaisa:</span>{" "}
                  0300-4189204 (Mimsy)
                </p>
              </div>

              <div>
                <label
                  htmlFor="local-tx-id"
                  className="block text-xs font-bold uppercase tracking-wider text-[#5E504A] mb-1.5"
                >
                  Transaction ID / Reference Number
                </label>
                <input
                  id="local-tx-id"
                  type="text"
                  value={transactionId}
                  onChange={(e) => {
                    setTransactionId(e.target.value);
                    setLocalError("");
                  }}
                  placeholder="e.g., TID-94827104"
                  className="w-full bg-[#FAF6F2]/60 border border-[#E5D8D0] focus:border-[#C86442] focus:bg-white focus:outline-none rounded-lg px-3.5 py-2.5 text-sm text-[#231915] placeholder:text-[#8A7B74]"
                />
              </div>

              <div>
                <label
                  htmlFor="receipt-upload"
                  className="block text-xs font-bold uppercase tracking-wider text-[#5E504A] mb-1.5"
                >
                  Receipt Screenshot (Optional for Demo)
                </label>
                <label
                  htmlFor="receipt-upload"
                  className="flex flex-col items-center justify-center gap-1.5 bg-[#EFE4DD]/70 border-2 border-dashed border-[#D5C2B7] hover:border-[#C86442] rounded-xl px-4 py-4 cursor-pointer transition-colors text-center"
                >
                  <Upload className="w-5 h-5 text-[#C86442]" aria-hidden="true" />
                  <span className="text-xs font-medium text-[#231915]">
                    {receiptFileName
                      ? `Selected: ${receiptFileName}`
                      : "Click to upload JazzCash, EasyPaisa, or Bank receipt screenshot"}
                  </span>
                  <input
                    id="receipt-upload"
                    type="file"
                    accept="image/*"
                    className="sr-only"
                    onChange={(e) =>
                      setReceiptFileName(e.target.files?.[0]?.name || "")
                    }
                  />
                </label>
              </div>

              {localError && (
                <p className="text-xs font-bold text-[#9E472A]">{localError}</p>
              )}

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-[#C86442] hover:bg-[#B25333] disabled:opacity-60 text-white font-bold text-sm sm:text-base py-3.5 rounded-xl shadow-sm transition-colors"
              >
                {isSubmitting ? "Submitting..." : "Submit Payment Proof"}
              </button>
            </form>
          )}
        </div>

        <p className="mt-4 flex items-center justify-center gap-1.5 text-xs text-[#5E504A]">
          <ShieldCheck className="w-4 h-4 text-[#4D5E46]" aria-hidden="true" />
          <span>Saved permanently to your Mimsy Student Dashboard</span>
        </p>
      </div>
    </div>
  );
}
