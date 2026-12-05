"use client";

import { useEffect, useState } from "react";
import { Check, Copy, Landmark, Upload, X } from "lucide-react";
import type { StudentCatalogCourse } from "@/data/studentCourses";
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
  type ManualPaymentChannel as PaymentChannel,
} from "@/lib/paymentChannels";
import { useDialogA11y } from "@/lib/useDialogA11y";

interface CourseReceiptModalProps {
  course: StudentCatalogCourse | null;
  onClose: () => void;
  onSubmitReceipt: (payload: {
    paymentMethod: PaymentChannel;
    transactionId: string;
    receiptImageUrl: string;
    receiptFile?: File | null;
  }) => Promise<void>;
}

const CHANNELS: { id: PaymentChannel; label: string }[] = [
  { id: "Local Bank", label: "Local Bank Transfer" },
  { id: "JazzCash", label: "JazzCash" },
  { id: "EasyPaisa", label: "EasyPaisa" },
];

export function CourseReceiptModal({
  course,
  onClose,
  onSubmitReceipt,
}: CourseReceiptModalProps) {
  const [channel, setChannel] = useState<PaymentChannel>("Local Bank");
  const [transactionId, setTransactionId] = useState("");
  const [receiptPreviewUrl, setReceiptPreviewUrl] = useState("");
  const [receiptFile, setReceiptFile] = useState<File | null>(null);
  const [receiptFileName, setReceiptFileName] = useState("");
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [receivingData, setReceivingData] =
    useState<PublicReceivingAccountsData>(getCachedReceivingAccounts);
  const [channelsLoaded, setChannelsLoaded] = useState(false);
  const dialogRef = useDialogA11y<HTMLDivElement>(Boolean(course), onClose);

  useEffect(() => {
    let active = true;
    fetchPublicReceivingAccountsApi().then((res) => {
      if (!active) return;
      setReceivingData(res.data);
      setChannelsLoaded(true);
    });
    return () => {
      active = false;
    };
  }, []);

  if (!course) return null;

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
      // Ignore clipboard errors in restricted browsers
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const fileError = validateReceiptFile(file);
    if (fileError) {
      setError(fileError);
      return;
    }
    setError("");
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeChannel) {
      setError(PAYMENTS_UNAVAILABLE_MESSAGE);
      return;
    }
    if (!transactionId.trim()) {
      setError("Please enter your Transaction ID or reference number.");
      return;
    }
    if (!receiptPreviewUrl) {
      setError("Please upload your payment receipt screenshot.");
      return;
    }

    setError("");
    setIsSubmitting(true);
    try {
      await onSubmitReceipt({
        paymentMethod: activeChannel,
        transactionId: transactionId.trim(),
        receiptImageUrl: receiptPreviewUrl,
        receiptFile,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#231915]/60 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="receipt-modal-title"
      onClick={onClose}
    >
      <div
        ref={dialogRef}
        tabIndex={-1}
        className="w-full max-w-xl bg-[#FAF6F2] border border-[#E5CFC2] rounded-2xl p-5 sm:p-7 shadow-xl relative max-h-[92vh] overflow-y-auto animate-modal-pop outline-none"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close payment upload modal"
          className="absolute top-4 right-4 min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-lg text-[#5E504A] hover:text-[#231915] hover:bg-[#EFE4DD] transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="pr-8">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-[#F4E7E0] text-[#9E4427]">
            <Landmark className="w-3.5 h-3.5" aria-hidden="true" />
            Manual Bank / Mobile Wallet Transfer
          </span>
          <h2
            id="receipt-modal-title"
            className="mt-2.5 font-serif font-bold text-2xl text-[#231915]"
          >
            Unlock {course.title}
          </h2>
          <p className="mt-1 text-sm text-[#5E504A]">
            Transfer{" "}
            <strong className="text-[#231915]">
              PKR {course.pricePKR.toLocaleString()}
            </strong>{" "}
            (${course.priceUSD} USD) and upload your receipt screenshot below.
          </p>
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
        <>
        {/* Step 1 — Payment Method Pills & Active Account Details */}
        <div className="mt-5 bg-[#F9EFEA] border border-[#EBD7CC] rounded-xl p-4 space-y-3 text-xs sm:text-sm">
          <p className="font-bold text-[#231915]">
            Step 1: Choose Payment Method &amp; Send PKR{" "}
            {course.pricePKR.toLocaleString()} (${course.priceUSD} USD)
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            {CHANNELS.filter((item) => enabledChannels.includes(item.id)).map((item) => {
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

          <div className="bg-white/95 border border-[#EFE4DD] rounded-lg p-3.5 space-y-1.5">
            {activeChannel === "Local Bank" && (
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-0.5 text-[#5E504A]">
                  <p>
                    <strong className="text-[#231915]">Bank:</strong>{" "}
                    {bank.bankName} •{" "}
                    <strong className="text-[#231915]">Title:</strong>{" "}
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
                  className="min-h-[44px] px-2 inline-flex items-center gap-1 text-xs font-bold text-[#9E4427] hover:text-[#85381F] shrink-0"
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
                    <strong className="text-[#231915]">JazzCash Title:</strong>{" "}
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
                  className="min-h-[44px] px-2 inline-flex items-center gap-1 text-xs font-bold text-[#9E4427] hover:text-[#85381F] shrink-0"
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
                    <strong className="text-[#231915]">EasyPaisa Title:</strong>{" "}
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
                  className="min-h-[44px] px-2 inline-flex items-center gap-1 text-xs font-bold text-[#9E4427] hover:text-[#85381F] shrink-0"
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
          </div>

          <p className="text-xs text-[#5E504A]">
            {receivingData.paymentInstructionsNote}
          </p>
        </div>

        {/* Step 2 — Receipt Proof Form */}
        <form onSubmit={handleSubmit} className="mt-5 space-y-4">

          <div>
            <label
              htmlFor="course-tx-id"
              className="block text-xs font-bold uppercase tracking-wider text-[#5E504A] mb-1.5"
            >
              Transaction ID / Reference Number
            </label>
            <input
              id="course-tx-id"
              type="text"
              required
              value={transactionId}
              onChange={(e) => {
                setTransactionId(e.target.value);
                setError("");
              }}
              placeholder="e.g., TID-94827104"
              className="w-full min-h-[44px] bg-white border border-[#E5D8D0] focus:border-[#9E4427] focus-visible:ring-2 focus-visible:ring-[#9E4427] focus-visible:ring-offset-1 rounded-xl px-4 py-2.5 text-sm text-[#231915] placeholder:text-[#6E5E57]"
            />
          </div>

          <div>
            <label
              htmlFor="course-receipt-file"
              className="block text-xs font-bold uppercase tracking-wider text-[#5E504A] mb-1.5"
            >
              Upload Transfer Screenshot
            </label>
            <label
              htmlFor="course-receipt-file"
              className="flex flex-col items-center justify-center gap-2 bg-[#EFE4DD]/70 border-2 border-dashed border-[#D5C2B7] hover:border-[#9E4427] rounded-xl p-4 cursor-pointer transition-colors text-center"
            >
              {receiptPreviewUrl ? (
                <div className="space-y-2 w-full flex flex-col items-center">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={receiptPreviewUrl}
                    alt="Uploaded transfer receipt preview"
                    className="max-h-36 rounded-lg border border-[#D5C2B7] object-contain"
                  />
                  <span className="text-xs font-bold text-[#4D5E46]">
                    Attached: {receiptFileName} (Click to replace)
                  </span>
                </div>
              ) : (
                <>
                  <Upload className="w-5 h-5 text-[#9E4427]" aria-hidden="true" />
                  <span className="text-xs font-medium text-[#231915]">
                    Click to attach Bank, JazzCash, or EasyPaisa screenshot
                  </span>
                </>
              )}
              <input
                id="course-receipt-file"
                type="file"
                accept={RECEIPT_ACCEPT}
                onChange={handleFileChange}
                className="sr-only"
              />
            </label>
          </div>

          {error && (
            <p className="text-xs font-bold text-[#9E4427]">{error}</p>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full min-h-[48px] bg-[#9E4427] hover:bg-[#85381F] disabled:opacity-60 text-white font-bold text-sm sm:text-base py-3.5 rounded-xl shadow-sm transition-all duration-200 active:scale-[0.98]"
          >
            {isSubmitting
              ? "Submitting Receipt..."
              : "Submit Payment Screenshot for Verification"}
          </button>
        </form>
        </>
        )}
      </div>
    </div>
  );
}
