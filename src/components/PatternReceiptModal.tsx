"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  Award,
  Check,
  Copy,
  Image as ImageIcon,
  Landmark,
  Layers,
  ShieldCheck,
  Upload,
  X,
} from "lucide-react";
import type { StudentPatternItem } from "@/data/studentPatterns";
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
} from "@/lib/paymentChannels";
import { useDialogA11y } from "@/lib/useDialogA11y";
import { ModalPortal } from "@/components/ModalPortal";

interface PatternReceiptModalProps {
  pattern: StudentPatternItem;
  isSubmitting?: boolean;
  onClose: () => void;
  onSubmit: (payload: {
    tier: "beginner" | "advanced";
    paymentMethod: "Local Bank" | "JazzCash" | "EasyPaisa";
    transactionId: string;
    receiptImageUrl: string;
    receiptFile?: File | null;
  }) => Promise<void> | void;
}

export default function PatternReceiptModal({
  pattern,
  isSubmitting = false,
  onClose,
  onSubmit,
}: PatternReceiptModalProps) {
  const [receivingData, setReceivingData] =
    useState<PublicReceivingAccountsData>(getCachedReceivingAccounts);
  const [channelsLoaded, setChannelsLoaded] = useState(false);
  const dialogRef = useDialogA11y<HTMLDivElement>(true, onClose);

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

  const paymentChannels = useMemo(
    () =>
      [
      {
        id: "Local Bank" as const,
        shortLabel: "Local Bank Transfer",
        label: `${receivingData.receivingAccounts.bankTransfer.bankName} Transfer`,
        accountTitle:
          receivingData.receivingAccounts.bankTransfer.accountTitle,
        accountDetail: receivingData.receivingAccounts.bankTransfer.iban,
        helper: `Account #: ${receivingData.receivingAccounts.bankTransfer.accountNumber}`,
      },
      {
        id: "JazzCash" as const,
        shortLabel: "JazzCash",
        label: "JazzCash Mobile Wallet",
        accountTitle: receivingData.receivingAccounts.jazzCash.accountTitle,
        accountDetail: receivingData.receivingAccounts.jazzCash.mobileNumber,
        helper: "Send via JazzCash App to Mobile Account",
      },
      {
        id: "EasyPaisa" as const,
        shortLabel: "EasyPaisa",
        label: "EasyPaisa Mobile Wallet",
        accountTitle: receivingData.receivingAccounts.easyPaisa.accountTitle,
        accountDetail: receivingData.receivingAccounts.easyPaisa.mobileNumber,
        helper: "Send via EasyPaisa App to Mobile Account",
      },
    ],
    [receivingData]
  );
  const enabledChannelIds = getEnabledPaymentChannels(receivingData);
  const visiblePaymentChannels = paymentChannels.filter((c) =>
    enabledChannelIds.includes(c.id)
  );
  const [selectedTier, setSelectedTier] = useState<"beginner" | "advanced">(
    "beginner"
  );
  const [paymentMethod, setPaymentMethod] = useState<
    "Local Bank" | "JazzCash" | "EasyPaisa"
  >("Local Bank");
  const activeMethod = resolveActiveChannel(paymentMethod, enabledChannelIds);
  const [transactionId, setTransactionId] = useState("");
  const [receiptPreview, setReceiptPreview] = useState("");
  const [receiptFile, setReceiptFile] = useState<File | null>(null);
  const [fileName, setFileName] = useState("");
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState("");

  const activeTier =
    selectedTier === "advanced" ? pattern.advancedTier : pattern.beginnerTier;

  const handleCopy = (label: string, value: string) => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(value).catch(() => {});
    }
    setCopiedField(label);
    setTimeout(() => setCopiedField(null), 1800);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const fileError = validateReceiptFile(file);
    if (fileError) {
      setErrorMsg(fileError);
      return;
    }
    setErrorMsg("");
    setReceiptFile(file);
    setFileName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setReceiptPreview(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeMethod) {
      setErrorMsg(PAYMENTS_UNAVAILABLE_MESSAGE);
      return;
    }
    if (!transactionId.trim()) {
      setErrorMsg("Please enter your transaction or reference ID.");
      return;
    }
    if (!receiptPreview) {
      setErrorMsg("Please upload your payment receipt screenshot.");
      return;
    }
    setErrorMsg("");
    await onSubmit({
      tier: selectedTier,
      paymentMethod: activeMethod,
      transactionId: transactionId.trim(),
      receiptImageUrl: receiptPreview,
      receiptFile,
    });
  };

  return (
    <ModalPortal>
      <div
        className="fixed inset-0 z-50 flex items-center justify-center bg-[#231915]/55 backdrop-blur-xs p-3 sm:p-4"
        role="dialog"
        aria-modal="true"
        aria-labelledby="pattern-receipt-modal-title"
      >
        <div
          ref={dialogRef}
          tabIndex={-1}
          className="relative flex flex-col w-full max-w-2xl max-h-full rounded-3xl bg-[#FAF6F2] border border-[#E6D6CC] shadow-2xl overflow-clip outline-none"
        >
          <div className="shrink-0 flex items-start justify-between gap-4 px-6 py-5 bg-[#F4E7E0] border-b border-[#E6D6CC]">
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-[#9E4427]">
                Unlock Digital Pattern & Stitch Guide
              </p>
              <h2
                id="pattern-receipt-modal-title"
                className="font-serif text-2xl font-bold text-[#231915] mt-0.5"
              >
                {pattern.title}
              </h2>
              <p className="text-sm text-[#5E504A] mt-1">
                {pattern.hookSize} • {pattern.yarnWeight} • {pattern.estimatedTime}
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close purchase modal"
              className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-full text-[#5E504A] hover:bg-[#E6D6CC]/60 hover:text-[#231915] transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col flex-1 min-h-0">
            <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-6 space-y-6">
            {/* Step 1: Skill Tier Selection */}
            <div>
              <div className="flex items-center gap-2 mb-3">
                <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#9E4427] text-xs font-bold text-white">
                  1
                </span>
                <h3 className="font-serif text-lg font-semibold text-[#231915]">
                  Choose Your Pattern Skill Tier
                </h3>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {/* Beginner Tier Radio Card */}
                <button
                  type="button"
                  onClick={() => setSelectedTier("beginner")}
                  className={`text-left rounded-2xl p-4 border-2 transition-all ${
                    selectedTier === "beginner"
                      ? "border-[#9E4427] bg-white shadow-sm"
                      : "border-[#E6D6CC] bg-[#FAF6F2] hover:border-[#9E4427]/60"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#DCE3D6] px-2.5 py-0.5 text-xs font-medium text-[#4D5E46]">
                      <Layers className="w-3.5 h-3.5" />
                      Beginner-Friendly
                    </span>
                    <span
                      className={`h-4 w-4 rounded-full border-2 flex items-center justify-center ${
                        selectedTier === "beginner"
                          ? "border-[#9E4427]"
                          : "border-[#B8A59B]"
                      }`}
                    >
                      {selectedTier === "beginner" && (
                        <span className="h-2 w-2 rounded-full bg-[#9E4427]" />
                      )}
                    </span>
                  </div>
                  <div className="mt-3 flex items-baseline gap-2">
                    <span className="font-serif text-xl font-bold text-[#231915]">
                      ${pattern.beginnerTier.priceUSD}
                    </span>
                    <span className="text-xs font-medium text-[#5E504A]">
                      / PKR {pattern.beginnerTier.pricePKR.toLocaleString()}
                    </span>
                  </div>
                  <p className="text-xs text-[#5E504A] mt-2 leading-relaxed">
                    {pattern.beginnerTier.totalRows} guided rows, slow stitch breakdown,
                    printable PDF, and full video walkthrough.
                  </p>
                </button>

                {/* Advanced Tier Radio Card */}
                <button
                  type="button"
                  onClick={() => setSelectedTier("advanced")}
                  className={`text-left rounded-2xl p-4 border-2 transition-all ${
                    selectedTier === "advanced"
                      ? "border-[#9E4427] bg-white shadow-sm"
                      : "border-[#E6D6CC] bg-[#FAF6F2] hover:border-[#9E4427]/60"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F4E7E0] px-2.5 py-0.5 text-xs font-medium text-[#9E4427]">
                      <Award className="w-3.5 h-3.5" />
                      Advanced Finish
                    </span>
                    <span
                      className={`h-4 w-4 rounded-full border-2 flex items-center justify-center ${
                        selectedTier === "advanced"
                          ? "border-[#9E4427]"
                          : "border-[#B8A59B]"
                      }`}
                    >
                      {selectedTier === "advanced" && (
                        <span className="h-2 w-2 rounded-full bg-[#9E4427]" />
                      )}
                    </span>
                  </div>
                  <div className="mt-3 flex items-baseline gap-2">
                    <span className="font-serif text-xl font-bold text-[#231915]">
                      ${pattern.advancedTier.priceUSD}
                    </span>
                    <span className="text-xs font-medium text-[#5E504A]">
                      / PKR {pattern.advancedTier.pricePKR.toLocaleString()}
                    </span>
                  </div>
                  <p className="text-xs text-[#5E504A] mt-2 leading-relaxed">
                    {pattern.advancedTier.totalRows} detailed rows with textured shaping,
                    invisible joins, lining notes, and full PDF + video.
                  </p>
                </button>
              </div>
            </div>

            {/* Selected Tier Summary Strip */}
            <div className="rounded-2xl bg-[#F4E7E0] border border-[#E6D6CC] px-4 py-3 flex flex-wrap items-center justify-between gap-2">
              <span className="text-sm font-medium text-[#231915]">
                Total Due ({selectedTier === "advanced" ? "Advanced Tier" : "Beginner Tier"}):
              </span>
              <span className="font-serif text-lg font-bold text-[#9E4427]">
                ${activeTier.priceUSD} USD • PKR {activeTier.pricePKR.toLocaleString()}
              </span>
            </div>

            {/* Step 2: Payment & Receipt Upload */}
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#9E4427] text-xs font-bold text-white">
                  2
                </span>
                <h3 className="font-serif text-lg font-semibold text-[#231915]">
                  Transfer Payment & Upload Receipt
                </h3>
              </div>

              {!channelsLoaded && (
                <p className="rounded-xl border border-[#EBD7CC] bg-white p-3 text-sm text-[#5E504A]" role="status">
                  Loading payment details…
                </p>
              )}
              {channelsLoaded && visiblePaymentChannels.length === 0 && (
                <p className="rounded-xl border border-[#EBD7CC] bg-[#F4E7E0] p-3 text-sm text-[#231915]" role="alert">
                  {PAYMENTS_UNAVAILABLE_MESSAGE}{" "}
                  <a href="/contact" className="font-bold text-[#9E4427] underline">
                    Contact the studio
                  </a>
                </p>
              )}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {visiblePaymentChannels.map((channel) => (
                  <button
                    key={channel.id}
                    type="button"
                    onClick={() => setPaymentMethod(channel.id)}
                    className={`min-h-[44px] rounded-xl px-3 py-2.5 text-left border transition-all ${
                      activeMethod === channel.id
                        ? "border-[#9E4427] bg-white text-[#231915] shadow-xs"
                        : "border-[#E6D6CC] bg-[#FAF6F2] text-[#5E504A] hover:border-[#9E4427]/60"
                    }`}
                  >
                    <div className="flex items-center gap-1.5 text-xs font-semibold">
                      <Landmark className="w-3.5 h-3.5 text-[#9E4427]" />
                      {channel.shortLabel}
                    </div>
                  </button>
                ))}
              </div>

              {/* Copyable Account Box */}
              {visiblePaymentChannels.filter((c) => c.id === activeMethod).map((active) => (
                <div
                  key={active.id}
                  className="rounded-2xl bg-white border border-[#E6D6CC] p-4 space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <p className="text-xs font-medium text-[#5E504A]">
                        {active.label} — Account Title: <strong className="text-[#231915]">{active.accountTitle}</strong>
                      </p>
                      <p className="font-mono text-sm font-semibold text-[#231915] mt-1">
                        {active.accountDetail}
                      </p>
                      <p className="text-xs text-[#5E504A] mt-0.5">{active.helper}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleCopy(active.id, active.accountDetail)}
                      className="min-h-[44px] inline-flex items-center gap-1.5 rounded-xl border border-[#E6D6CC] bg-[#FAF6F2] px-3 py-1.5 text-xs font-medium text-[#231915] hover:border-[#9E4427] transition-colors shrink-0"
                    >
                      {copiedField === active.id ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-[#4D5E46]" />
                          Copied
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5 text-[#9E4427]" />
                          Copy
                        </>
                      )}
                    </button>
                  </div>
                </div>
              ))}

              {/* Transaction ID */}
              <div>
                <label
                  htmlFor="pattern-trx-id"
                  className="block text-sm font-medium text-[#231915] mb-1.5"
                >
                  Transaction / Reference ID
                </label>
                <input
                  id="pattern-trx-id"
                  type="text"
                  value={transactionId}
                  onChange={(e) => setTransactionId(e.target.value)}
                  placeholder="e.g., TID-9084125 or IBFT Ref #4421"
                  className="w-full min-h-[44px] rounded-xl border border-[#E6D6CC] bg-white px-4 py-2.5 text-sm text-[#231915] placeholder:text-[#6E5E57] focus:border-[#9E4427] focus-visible:ring-2 focus-visible:ring-[#9E4427] focus-visible:ring-offset-1"
                />
              </div>

              {/* Screenshot Dropzone */}
              <div>
                <label className="block text-sm font-medium text-[#231915] mb-1.5">
                  Upload Payment Receipt Screenshot
                </label>
                <label className="relative flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#DFC7BA] bg-white px-4 py-5 cursor-pointer hover:border-[#9E4427] transition-colors">
                  <input
                    type="file"
                    accept={RECEIPT_ACCEPT}
                    onChange={handleFileChange}
                    className="sr-only"
                  />
                  {receiptPreview ? (
                    <div className="w-full flex flex-col items-center gap-3">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={receiptPreview}
                        alt="Uploaded payment receipt preview"
                        className="max-h-44 rounded-xl border border-[#E6D6CC] object-contain"
                      />
                      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#4D5E46]">
                        <ImageIcon className="w-3.5 h-3.5" />
                        {fileName || "Receipt image attached"} — Click to replace
                      </span>
                    </div>
                  ) : (
                    <div className="text-center space-y-1.5">
                      <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-[#F4E7E0] text-[#9E4427]">
                        <Upload className="w-5 h-5" />
                      </div>
                      <p className="text-sm font-medium text-[#231915]">
                        Click to upload transfer screenshot
                      </p>
                      <p className="text-xs text-[#5E504A]">
                        PNG, JPG, or WEBP up to 6 MB
                      </p>
                    </div>
                  )}
                </label>
              </div>
            </div>

            {errorMsg && (
              <div className="rounded-xl bg-[#FEF3C7] border border-[#F59E0B]/40 px-4 py-2.5 text-xs font-medium text-[#92400E]">
                {errorMsg}
              </div>
            )}

            </div>

            <div className="shrink-0 flex flex-col-reverse sm:flex-row items-center justify-between gap-3 px-6 py-4 border-t border-[#E6D6CC] bg-[#FAF6F2]">
              <p className="inline-flex items-center gap-1.5 text-xs text-[#5E504A]">
                <ShieldCheck className="w-4 h-4 text-[#4D5E46]" />
                Verified manually within a few hours so you can start stitching right away.
              </p>
              <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
                <button
                  type="button"
                  onClick={onClose}
                  className="min-h-[44px] rounded-full border border-[#DFC7BA] px-5 py-2.5 text-sm font-medium text-[#5E504A] hover:bg-[#F4E7E0] transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting || !activeMethod}
                  className="min-h-[44px] rounded-full bg-[#9E4427] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#85381F] disabled:opacity-60 transition-colors"
                >
                  {isSubmitting ? "Submitting Receipt..." : "Submit Receipt"}
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>
    </ModalPortal>
  );
}
