"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  Calendar,
  Check,
  Clock,
  Copy,
  Image as ImageIcon,
  Landmark,
  ShieldCheck,
  Upload,
  Video,
  X,
} from "lucide-react";
import type { LiveAvailabilityResponse } from "@/data/liveMentorship";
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
import { upcomingBookableDates } from "@/lib/liveSlots";
import { useAuth } from "@/context/AuthContext";

interface BookLiveClassModalProps {
  availability: LiveAvailabilityResponse;
  isSubmitting?: boolean;
  onClose: () => void;
  onSubmit: (payload: {
    topic: string;
    patternSlug: string;
    dateStr: string;
    timeSlotGMT8: string;
    timeSlotStudentLocal: string;
    platform: "Google Meet" | "Zoom";
    paymentMethod: "Local Bank" | "JazzCash" | "EasyPaisa";
    transactionId: string;
    receiptImageUrl: string;
    receiptFile?: File | null;
  }) => Promise<void> | void;
}

export default function BookLiveClassModal({
  availability,
  isSubmitting = false,
  onClose,
  onSubmit,
}: BookLiveClassModalProps) {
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
        label: "JazzCash Mobile Account",
        accountTitle: receivingData.receivingAccounts.jazzCash.accountTitle,
        accountDetail: receivingData.receivingAccounts.jazzCash.mobileNumber,
        helper: "Send via JazzCash App to Mobile Wallet",
      },
      {
        id: "EasyPaisa" as const,
        shortLabel: "EasyPaisa",
        label: "EasyPaisa Mobile Account",
        accountTitle: receivingData.receivingAccounts.easyPaisa.accountTitle,
        accountDetail: receivingData.receivingAccounts.easyPaisa.mobileNumber,
        helper: "Send via EasyPaisa App to Mobile Wallet",
      },
    ],
    [receivingData]
  );
  const enabledChannelIds = getEnabledPaymentChannels(receivingData);
  const visiblePaymentChannels = paymentChannels.filter((c) =>
    enabledChannelIds.includes(c.id)
  );
  // Real upcoming dates from the studio schedule (past and taken slots removed).
  const dateChoices = useMemo(
    () => upcomingBookableDates(availability, 8),
    [availability]
  );
  const [selectedDateIdx, setSelectedDateIdx] = useState(0);
  const selectedDateChoice = dateChoices[selectedDateIdx] ?? dateChoices[0] ?? null;
  const availableSlots = selectedDateChoice?.slots ?? [];

  const [selectedSlotIndex, setSelectedSlotIndex] = useState(0);
  const activeSlot = availableSlots[selectedSlotIndex] || availableSlots[0];

  const [platform, setPlatform] = useState<"Google Meet" | "Zoom">("Google Meet");
  const [topic, setTopic] = useState("");
  const { unlockedPatterns } = useAuth();
  const patternOptions = useMemo(
    () => [
      ...unlockedPatterns
        .filter((p) => p.status === "Unlocked")
        .map((p) => ({ slug: p.slug, label: p.title })),
      { slug: "", label: "General stitch & tension help (no specific pattern)" },
    ],
    [unlockedPatterns]
  );
  const [patternSlug, setPatternSlug] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<
    "Local Bank" | "JazzCash" | "EasyPaisa"
  >("Local Bank");
  const activeMethod = resolveActiveChannel(paymentMethod, enabledChannelIds);
  const [transactionId, setTransactionId] = useState("");
  const [receiptPreview, setReceiptPreview] = useState("");
  const [receiptFile, setReceiptFile] = useState<File | null>(null);
  const [fileName, setFileName] = useState("");
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState("");

  const handleCopy = (key: string, text: string) => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1800);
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
    if (!topic.trim()) {
      setErrorMsg("Please add a brief crochet topic for your live session.");
      return;
    }
    if (!selectedDateChoice || !activeSlot) {
      setErrorMsg("Please choose an available time slot.");
      return;
    }
    if (!transactionId.trim()) {
      setErrorMsg("Please enter your transfer reference or transaction ID.");
      return;
    }
    if (!receiptPreview) {
      setErrorMsg("Please upload your payment receipt screenshot.");
      return;
    }
    setErrorMsg("");

    await onSubmit({
      topic: topic.trim(),
      patternSlug,
      dateStr: selectedDateChoice.dateStr,
      timeSlotGMT8: activeSlot.gmt8Range,
      timeSlotStudentLocal: activeSlot.pktRange,
      platform,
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
        aria-labelledby="book-live-modal-title"
      >
        <div
          ref={dialogRef}
          tabIndex={-1}
          className="relative flex flex-col w-full max-w-2xl max-h-full rounded-3xl bg-[#FAF6F2] border border-[#E6D6CC] shadow-2xl overflow-clip outline-none"
        >
          <div className="shrink-0 flex items-start justify-between gap-4 px-6 py-5 bg-[#F4E7E0] border-b border-[#E6D6CC]">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#9A4B30]">
                Private Mentorship • {availability.sessionDurationMins} Minutes
              </p>
              <h2
                id="book-live-modal-title"
                className="font-serif text-2xl font-bold text-[#231915] mt-0.5"
              >
                Book New 1-on-1 Live Class with Mimsy
              </h2>
              <p className="text-sm text-[#5E504A] mt-1">
                Times automatically display in both China (GMT+8) and Pakistan (PKT GMT+5).
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close booking modal"
              className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-full text-[#5E504A] hover:bg-[#E6D6CC]/60 hover:text-[#231915] transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <form
            onSubmit={handleSubmit}
            className="flex flex-col flex-1 min-h-0"
          >
            <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-6 space-y-6">
            {/* Step 1: Date, Dual-Timezone Slot, Platform & Topic */}
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#9E4427] text-xs font-bold text-white">
                  1
                </span>
                <h3 className="font-serif text-lg font-semibold text-[#231915]">
                  Pick Date, Time Slot &amp; Session Focus
                </h3>
              </div>

              {/* Date Pills */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wide text-[#5E504A] mb-2">
                  Select Date
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {dateChoices.length === 0 && (
                    <p className="col-span-full rounded-xl border border-[#E6D6CC] bg-white px-3 py-2.5 text-xs text-[#5E504A]">
                      No open slots right now. Please check back soon.
                    </p>
                  )}
                  {dateChoices.map((choice, idx) => (
                    <button
                      key={choice.dateStr}
                      type="button"
                      onClick={() => {
                        setSelectedDateIdx(idx);
                        setSelectedSlotIndex(0);
                      }}
                      className={`min-h-[44px] rounded-xl px-3 py-2.5 text-left border transition-all ${
                        selectedDateIdx === idx
                          ? "border-[#9E4427] bg-white text-[#231915] shadow-xs"
                          : "border-[#E6D6CC] bg-[#FAF6F2] text-[#5E504A] hover:border-[#9E4427]/60"
                      }`}
                    >
                      <div className="flex items-center gap-1.5 text-xs font-bold text-[#9E4427]">
                        <Calendar className="w-3.5 h-3.5" />
                        {choice.shortDay}
                      </div>
                      <p className="text-xs font-medium mt-0.5 text-[#231915]">
                        {choice.dateStr.replace(/^[^,]+,\s*/, "")}
                      </p>
                    </button>
                  ))}
                </div>
              </div>

              {/* Time Slots */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wide text-[#5E504A] mb-2">
                  Select Time Slot (China GMT+8 • PKT GMT+5)
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {availableSlots.map((slot, idx) => (
                    <button
                      key={slot.gmt8Start}
                      type="button"
                      onClick={() => setSelectedSlotIndex(idx)}
                      className={`min-h-[44px] rounded-xl p-3 text-left border transition-all ${
                        selectedSlotIndex === idx
                          ? "border-[#9E4427] bg-white shadow-xs"
                          : "border-[#E6D6CC] bg-[#FAF6F2] hover:border-[#9E4427]/60"
                      }`}
                    >
                      <div className="flex items-center gap-1.5 text-xs font-semibold text-[#231915]">
                        <Clock className="w-3.5 h-3.5 text-[#9E4427]" />
                        {slot.gmt8Range}
                      </div>
                      <p className="text-xs text-[#5E504A] mt-0.5 pl-5">
                        Local Pakistan: {slot.pktRange}
                      </p>
                    </button>
                  ))}
                </div>
              </div>

              {/* Platform Selector & Pattern */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wide text-[#5E504A] mb-2">
                    Video Platform
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {(["Google Meet", "Zoom"] as const).map((plat) => (
                      <button
                        key={plat}
                        type="button"
                        onClick={() => setPlatform(plat)}
                        className={`min-h-[44px] rounded-xl px-3 py-2.5 border text-xs font-semibold flex items-center justify-center gap-1.5 transition-all ${
                          platform === plat
                            ? "border-[#9E4427] bg-white text-[#231915]"
                            : "border-[#E6D6CC] bg-[#FAF6F2] text-[#5E504A]"
                        }`}
                      >
                        <Video className="w-3.5 h-3.5 text-[#9E4427]" />
                        {plat}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="live-pattern-select"
                    className="block text-xs font-semibold uppercase tracking-wide text-[#5E504A] mb-2"
                  >
                    Pattern to Review Together (Optional)
                  </label>
                  <select
                    id="live-pattern-select"
                    value={patternSlug}
                    onChange={(e) => setPatternSlug(e.target.value)}
                    className="w-full min-h-[44px] rounded-xl border border-[#E6D6CC] bg-white px-3 py-2.5 text-xs text-[#231915] focus:border-[#9E4427] focus-visible:ring-2 focus-visible:ring-[#9E4427] focus-visible:ring-offset-1"
                  >
                    {patternOptions.map((opt) => (
                      <option key={opt.slug || "general"} value={opt.slug}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label
                  htmlFor="live-topic-input"
                  className="block text-xs font-semibold uppercase tracking-wide text-[#5E504A] mb-1.5"
                >
                  What would you like Mimsy to help with?
                </label>
                <input
                  id="live-topic-input"
                  type="text"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  placeholder="e.g., Amigurumi bunny shaping & even decrease tension"
                  className="w-full min-h-[44px] rounded-xl border border-[#E6D6CC] bg-white px-4 py-2.5 text-sm text-[#231915] placeholder:text-[#6E5E57] focus:border-[#9E4427] focus-visible:ring-2 focus-visible:ring-[#9E4427] focus-visible:ring-offset-1"
                />
              </div>
            </div>

            {/* Step 2: Payment & Receipt Upload */}
            <div className="space-y-4 pt-2 border-t border-[#E6D6CC]">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#9E4427] text-xs font-bold text-white">
                    2
                  </span>
                  <h3 className="font-serif text-lg font-semibold text-[#231915]">
                    Session Fee &amp; Payment Screenshot
                  </h3>
                </div>
                <span className="rounded-full bg-[#F4E7E0] border border-[#E6D6CC] px-3 py-1 text-xs font-bold text-[#9E4427]">
                  ${availability.sessionPriceUSD} / PKR{" "}
                  {availability.sessionPricePKR.toLocaleString()}
                </span>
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
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {visiblePaymentChannels.map((channel) => (
                  <button
                    key={channel.id}
                    type="button"
                    onClick={() => setPaymentMethod(channel.id)}
                    className={`min-h-[44px] rounded-xl px-3 py-2 text-xs font-semibold border flex items-center justify-center gap-1.5 transition-all ${
                      activeMethod === channel.id
                        ? "border-[#9E4427] bg-white text-[#231915]"
                        : "border-[#E6D6CC] bg-[#FAF6F2] text-[#5E504A]"
                    }`}
                  >
                    <Landmark className="w-3.5 h-3.5 text-[#9E4427]" />
                    {channel.shortLabel}
                  </button>
                ))}
              </div>

              {visiblePaymentChannels.filter((c) => c.id === activeMethod).map((active) => (
                <div
                  key={active.id}
                  className="rounded-2xl bg-white border border-[#E6D6CC] p-4 flex items-center justify-between gap-3"
                >
                  <div>
                    <p className="text-xs text-[#5E504A]">
                      {active.label} • Account Title:{" "}
                      <strong className="text-[#231915]">{active.accountTitle}</strong>
                    </p>
                    <p className="font-mono text-sm font-bold text-[#231915] mt-1">
                      {active.accountDetail}
                    </p>
                    <p className="text-xs text-[#5E504A] mt-0.5">{active.helper}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCopy(active.id, active.accountDetail)}
                    className="min-h-[44px] inline-flex items-center gap-1.5 rounded-xl border border-[#E6D6CC] bg-[#FAF6F2] px-3 py-1.5 text-xs font-medium text-[#231915] hover:border-[#9E4427] shrink-0"
                  >
                    {copiedKey === active.id ? (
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
              ))}

              <div>
                <label
                  htmlFor="live-trx-id"
                  className="block text-sm font-medium text-[#231915] mb-1.5"
                >
                  Transaction / Reference ID
                </label>
                <input
                  id="live-trx-id"
                  type="text"
                  value={transactionId}
                  onChange={(e) => setTransactionId(e.target.value)}
                  placeholder="e.g., RAAST-782314 or JazzCash TID #9931"
                  className="w-full min-h-[44px] rounded-xl border border-[#E6D6CC] bg-white px-4 py-2.5 text-sm text-[#231915] placeholder:text-[#6E5E57] focus:border-[#9E4427] focus-visible:ring-2 focus-visible:ring-[#9E4427] focus-visible:ring-offset-1"
                />
              </div>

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
                    <div className="flex flex-col items-center gap-2.5">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={receiptPreview}
                        alt="Uploaded payment receipt preview"
                        className="max-h-40 rounded-xl border border-[#E6D6CC] object-contain"
                      />
                      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#4D5E46]">
                        <ImageIcon className="w-3.5 h-3.5" />
                        {fileName || "Receipt uploaded"} — Click to change
                      </span>
                    </div>
                  ) : (
                    <div className="text-center space-y-1">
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
                Your Google Meet or Zoom link unlocks automatically once verified.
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
                  {isSubmitting
                    ? "Submitting Proof..."
                    : "Submit Booking & Payment Proof"}
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>
    </ModalPortal>
  );
}
