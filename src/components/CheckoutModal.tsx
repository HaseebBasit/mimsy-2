"use client";

import { useEffect, useState } from "react";
import {
  Check,
  Copy,
  Landmark,
  Lock,
  ShieldCheck,
  Upload,
  X,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import type { PublicReceivingAccountsData } from "@/data/adminSettings";
import {
  fetchPublicReceivingAccountsApi,
  getCachedReceivingAccounts,
} from "@/lib/api";
import {
  getEnabledPaymentChannels,
  PAYMENTS_UNAVAILABLE_MESSAGE,
  RECEIPT_ACCEPT,
  resolveActiveChannel,
  validateReceiptFile,
  type ManualPaymentChannel as ManualChannel,
} from "@/lib/paymentChannels";
import { useDialogA11y } from "@/lib/useDialogA11y";

const PAYMENT_CHANNELS: { id: ManualChannel; label: string }[] = [
  { id: "Local Bank", label: "Local Bank Transfer" },
  { id: "JazzCash", label: "JazzCash" },
  { id: "EasyPaisa", label: "EasyPaisa" },
];

/**
 * Manual receipt checkout modal supporting Local Bank Transfer, JazzCash, and EasyPaisa.
 */
export function CheckoutModal() {
  const { activeCheckout, closeCheckout, completePurchase, user } = useAuth();
  const [channel, setChannel] = useState<ManualChannel>("Local Bank");
  const [transactionId, setTransactionId] = useState("");
  const [receiptFile, setReceiptFile] = useState<File | null>(null);
  const [receiptPreviewUrl, setReceiptPreviewUrl] = useState("");
  const [receiptFileName, setReceiptFileName] = useState("");
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [localError, setLocalError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [receivingData, setReceivingData] =
    useState<PublicReceivingAccountsData>(getCachedReceivingAccounts);
  const [channelsLoaded, setChannelsLoaded] = useState(false);
  const dialogRef = useDialogA11y<HTMLDivElement>(Boolean(activeCheckout), closeCheckout);

  useEffect(() => {
    if (!activeCheckout) return;
    let active = true;
    setChannelsLoaded(false);
    fetchPublicReceivingAccountsApi().then((res) => {
      if (!active) return;
      setReceivingData(res.data);
      setChannelsLoaded(true);
    });
    return () => {
      active = false;
    };
  }, [activeCheckout]);

  if (!activeCheckout || activeCheckout.isFree || activeCheckout.priceUsd <= 0) {
    return null;
  }

  const bank = receivingData.receivingAccounts.bankTransfer;
  const jazz = receivingData.receivingAccounts.jazzCash;
  const easy = receivingData.receivingAccounts.easyPaisa;
  const enabledChannels = getEnabledPaymentChannels(receivingData);
  const activeChannel = resolveActiveChannel(channel, enabledChannels);

  const handleCopy = async (key: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      // Ignore clipboard permission errors
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const fileError = validateReceiptFile(file);
    if (fileError) {
      setLocalError(fileError);
      return;
    }
    setLocalError("");
    setReceiptFile(file);
    setReceiptFileName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setReceiptPreviewUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleLocalSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeChannel) {
      setLocalError(PAYMENTS_UNAVAILABLE_MESSAGE);
      return;
    }
    if (!transactionId.trim()) {
      setLocalError("Please enter your Transaction ID or reference number.");
      return;
    }
    if (!receiptPreviewUrl) {
      setLocalError("Please upload your payment receipt screenshot.");
      return;
    }
    setLocalError("");
    setIsSubmitting(true);
    try {
      await completePurchase(
        activeCheckout,
        activeChannel,
        transactionId.trim(),
        receiptFile,
        receiptPreviewUrl
      );
    } catch (err) {
      setLocalError(
        err instanceof Error
          ? err.message
          : "Could not submit payment receipt. Please try again."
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
        ref={dialogRef}
        tabIndex={-1}
        className="w-full max-w-xl bg-[#FAF6F2] border border-[#E5CFC2] rounded-2xl p-5 sm:p-7 shadow-xl relative max-h-[92vh] overflow-y-auto animate-modal-pop outline-none"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={closeCheckout}
          aria-label="Close checkout modal"
          className="absolute top-4 right-4 min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-lg text-[#5E504A] hover:text-[#231915] hover:bg-[#EFE4DD] transition-colors"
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
                  Live Slot:{" "}
                  <span className="font-bold text-[#231915]">
                    {activeCheckout.slot}
                  </span>
                  {activeCheckout.platform
                    ? ` • via ${activeCheckout.platform}`
                    : ""}
                </p>
              )}
            </div>
            <div className="text-right shrink-0">
              <p className="text-lg font-bold text-[#9E4427]">
                ${activeCheckout.priceUsd.toFixed(2)} USD
              </p>
              <p className="text-xs font-medium text-[#5E504A]">
                PKR {activeCheckout.pricePkr.toLocaleString()}
              </p>
            </div>
          </div>
        </div>

        {!channelsLoaded ? (
          <p className="mt-5 rounded-xl border border-[#EBD7CC] bg-white p-4 text-sm text-[#5E504A]" role="status">
            Loading payment details…
          </p>
        ) : enabledChannels.length === 0 ? (
          <p className="mt-5 rounded-xl border border-[#EBD7CC] bg-[#F4E7E0] p-4 text-sm text-[#231915]" role="alert">
            {PAYMENTS_UNAVAILABLE_MESSAGE}{" "}
            <a href="/contact" className="font-bold text-[#9E4427] underline">
              Contact the studio
            </a>
          </p>
        ) : (
        <div className="mt-5 space-y-4">
          <div>
            <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#5E504A] mb-2">
              <Landmark className="w-3.5 h-3.5 text-[#9E4427]" aria-hidden="true" />
              Select Payment Method
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {PAYMENT_CHANNELS.filter((item) =>
                enabledChannels.includes(item.id)
              ).map((item) => {
                const active = activeChannel === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setChannel(item.id)}
                    aria-pressed={active}
                    className={`min-h-[44px] py-2.5 px-3 rounded-xl text-xs font-bold border transition-colors ${
                      active
                        ? "border-2 border-[#9E4427] bg-white text-[#9E4427] shadow-sm"
                        : "border-[#E5D8D0] bg-white/70 text-[#5E504A] hover:border-[#9E4427]"
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
          </div>

          <form
            onSubmit={handleLocalSubmit}
            className="bg-white border border-[#EFE4DD] rounded-xl p-5 space-y-4"
          >
            {/* Dynamic Receiving Account Details */}
            <div className="bg-[#F9EFEA] border border-[#EBD7CC] rounded-xl p-3.5 text-xs sm:text-sm space-y-2">
              <p className="font-bold text-[#231915]">
                Transfer PKR {activeCheckout.pricePkr.toLocaleString()} to:
              </p>

              {activeChannel === "Local Bank" && (
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-0.5 text-[#5E504A]">
                    <p>
                      <span className="font-bold text-[#231915]">
                        {bank.bankName}:
                      </span>{" "}
                      {bank.accountTitle}
                    </p>
                    <p className="font-mono text-xs text-[#231915]">
                      Account #: {bank.accountNumber}
                    </p>
                    <p className="font-mono text-xs font-semibold text-[#231915]">
                      IBAN: {bank.iban}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => void handleCopy("iban", bank.iban)}
                    className="inline-flex items-center gap-1 min-h-[44px] px-2 text-xs font-bold text-[#9E4427] hover:text-[#85381F] shrink-0"
                  >
                    {copiedKey === "iban" ? (
                      <>
                        <Check className="w-3.5 h-3.5" /> Copied
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" /> Copy IBAN
                      </>
                    )}
                  </button>
                </div>
              )}

              {activeChannel === "JazzCash" && (
                <div className="flex items-center justify-between gap-3">
                  <div className="space-y-0.5 text-[#5E504A]">
                    <p>
                      <span className="font-bold text-[#231915]">
                        JazzCash Account Title:
                      </span>{" "}
                      {jazz.accountTitle}
                    </p>
                    <p className="font-mono text-sm font-bold text-[#231915]">
                      {jazz.mobileNumber}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      void handleCopy(
                        "jazzcash",
                        jazz.mobileNumber.replace(/-/g, "")
                      )
                    }
                    className="inline-flex items-center gap-1 min-h-[44px] px-2 text-xs font-bold text-[#9E4427] hover:text-[#85381F] shrink-0"
                  >
                    {copiedKey === "jazzcash" ? (
                      <>
                        <Check className="w-3.5 h-3.5" /> Copied
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" /> Copy Number
                      </>
                    )}
                  </button>
                </div>
              )}

              {activeChannel === "EasyPaisa" && (
                <div className="flex items-center justify-between gap-3">
                  <div className="space-y-0.5 text-[#5E504A]">
                    <p>
                      <span className="font-bold text-[#231915]">
                        EasyPaisa Account Title:
                      </span>{" "}
                      {easy.accountTitle}
                    </p>
                    <p className="font-mono text-sm font-bold text-[#231915]">
                      {easy.mobileNumber}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      void handleCopy(
                        "easypaisa",
                        easy.mobileNumber.replace(/-/g, "")
                      )
                    }
                    className="inline-flex items-center gap-1 min-h-[44px] px-2 text-xs font-bold text-[#9E4427] hover:text-[#85381F] shrink-0"
                  >
                    {copiedKey === "easypaisa" ? (
                      <>
                        <Check className="w-3.5 h-3.5" /> Copied
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" /> Copy Number
                      </>
                    )}
                  </button>
                </div>
              )}

              {receivingData.paymentInstructionsNote && (
                <p className="text-xs text-[#5E504A] pt-1 border-t border-[#EBD7CC]">
                  {receivingData.paymentInstructionsNote}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="local-tx-id"
                className="block text-xs font-bold uppercase tracking-wider text-[#5E504A] mb-1.5"
              >
                Transaction ID (TID)
              </label>
              <input
                id="local-tx-id"
                type="text"
                required
                value={transactionId}
                onChange={(e) => {
                  setTransactionId(e.target.value);
                  setLocalError("");
                }}
                placeholder="e.g., TID-94827104"
                className="w-full min-h-[44px] bg-[#FAF6F2]/60 border border-[#E5D8D0] focus:border-[#9E4427] focus:bg-white rounded-lg px-3.5 py-2.5 text-sm text-[#231915] placeholder:text-[#6E5E57]"
              />
            </div>

            <div>
              <label
                htmlFor="receipt-upload"
                className="block text-xs font-bold uppercase tracking-wider text-[#5E504A] mb-1.5"
              >
                Upload Payment Receipt Screenshot
              </label>
              <label
                htmlFor="receipt-upload"
                className="flex flex-col items-center justify-center gap-1.5 bg-[#EFE4DD]/70 border-2 border-dashed border-[#D5C2B7] hover:border-[#9E4427] rounded-xl px-4 py-4 cursor-pointer transition-colors text-center"
              >
                {receiptPreviewUrl ? (
                  <div className="space-y-2 w-full flex flex-col items-center">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={receiptPreviewUrl}
                      alt="Uploaded payment receipt preview"
                      className="max-h-32 rounded-lg border border-[#D5C2B7] object-contain"
                    />
                    <span className="text-xs font-bold text-[#4D5E46]">
                      Attached: {receiptFileName} (Click to replace)
                    </span>
                  </div>
                ) : (
                  <>
                    <Upload
                      className="w-5 h-5 text-[#9E4427]"
                      aria-hidden="true"
                    />
                    <span className="text-xs font-medium text-[#231915]">
                      Click to upload Local Bank, JazzCash, or EasyPaisa receipt
                      screenshot
                    </span>
                  </>
                )}
                <input
                  id="receipt-upload"
                  type="file"
                  accept={RECEIPT_ACCEPT}
                  className="sr-only"
                  onChange={handleFileChange}
                />
              </label>
            </div>

            {localError && (
              <p className="text-xs font-bold text-[#9E472A]">{localError}</p>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full min-h-[48px] bg-[#9E4427] hover:bg-[#85381F] disabled:opacity-60 text-white font-bold text-sm sm:text-base py-3.5 rounded-xl shadow-sm transition-colors"
            >
              {isSubmitting
                ? "Submitting Receipt..."
                : "Submit Payment Screenshot for Verification"}
            </button>
          </form>
        </div>
        )}

        <p className="mt-4 flex items-center justify-center gap-1.5 text-xs text-[#5E504A]">
          <ShieldCheck className="w-4 h-4 text-[#4D5E46]" aria-hidden="true" />
          <span>Saved permanently to your Mimsy Student Dashboard</span>
        </p>
      </div>
    </div>
  );
}
