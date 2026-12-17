"use client";
/* eslint-disable @next/next/no-img-element */

import React, { useEffect, useMemo, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Check,
  Copy,
  Upload,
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
import { bookableSlotsForDate, formatSlotDate } from "@/lib/liveSlots";
import { useAuth } from "@/context/AuthContext";

interface BookLiveClassModalProps {
  availability: LiveAvailabilityResponse;
  isSubmitting?: boolean;
  /** Render as a page section (the design) instead of a popup. */
  inline?: boolean;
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
  inline = false,
  onClose,
  onSubmit,
}: BookLiveClassModalProps) {
  const [receivingData, setReceivingData] =
    useState<PublicReceivingAccountsData>(getCachedReceivingAccounts);
  const [channelsLoaded, setChannelsLoaded] = useState(false);
  const dialogRef = useDialogA11y<HTMLDivElement>(!inline, onClose);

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
  // Month calendar in the studio's GMT+8 dates; past and taken slots removed.
  const todayG8 = useMemo(() => new Date(Date.now() + 8 * 3600 * 1000), []);
  const firstOpen = useMemo(() => {
    for (let o = 0; o <= 60; o++) {
      const d = new Date(Date.UTC(todayG8.getUTCFullYear(), todayG8.getUTCMonth(), todayG8.getUTCDate() + o));
      if (bookableSlotsForDate(availability, d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()).length) return d;
    }
    return null;
  }, [availability, todayG8]);
  const [viewMonth, setViewMonth] = useState(() => ({ y: todayG8.getUTCFullYear(), m: todayG8.getUTCMonth() }));
  const [pickedDay, setPickedDay] = useState<{ y: number; m: number; d: number } | null>(null);
  useEffect(() => {
    if (!pickedDay && firstOpen) {
      setPickedDay({ y: firstOpen.getUTCFullYear(), m: firstOpen.getUTCMonth(), d: firstOpen.getUTCDate() });
      setViewMonth({ y: firstOpen.getUTCFullYear(), m: firstOpen.getUTCMonth() });
    }
  }, [firstOpen, pickedDay]);
  const monthDays = useMemo(() => {
    const count = new Date(Date.UTC(viewMonth.y, viewMonth.m + 1, 0)).getUTCDate();
    const lead = (new Date(Date.UTC(viewMonth.y, viewMonth.m, 1)).getUTCDay() + 6) % 7;
    return {
      lead,
      days: Array.from({ length: count }, (_, i) => ({ d: i + 1, open: bookableSlotsForDate(availability, viewMonth.y, viewMonth.m, i + 1).length > 0 })),
    };
  }, [availability, viewMonth]);
  const selectedDateChoice = pickedDay
    ? { dateStr: formatSlotDate(pickedDay.y, pickedDay.m, pickedDay.d), slots: bookableSlotsForDate(availability, pickedDay.y, pickedDay.m, pickedDay.d) }
    : null;
  const availableSlots = selectedDateChoice?.slots ?? [];
  const [selectedSlotIndex, setSelectedSlotIndex] = useState(0);
  const activeSlot = availableSlots[selectedSlotIndex] || availableSlots[0];
  const [step, setStep] = useState<1 | 2>(1);
  const monthLabel = new Date(Date.UTC(viewMonth.y, viewMonth.m, 1)).toLocaleDateString("en-GB", { month: "long", year: "numeric", timeZone: "UTC" });
  const pickedLabel = pickedDay ? new Date(Date.UTC(pickedDay.y, pickedDay.m, pickedDay.d)).toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" }) : "";
  const shiftMonth = (delta: number) => setViewMonth((v) => { const d = new Date(Date.UTC(v.y, v.m + delta, 1)); return { y: d.getUTCFullYear(), m: d.getUTCMonth() }; });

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

  const field = "w-full min-h-[48px] rounded border border-[#CDB8AC] bg-white px-4 text-base focus:border-[#B54E30] focus-visible:outline-none";
  const label = "block text-[13px] font-semibold mb-[7px]";
  const goToPayment = () => {
    if (!selectedDateChoice || !activeSlot) { setErrorMsg("Please choose an open date and time."); return; }
    if (!topic.trim()) { setErrorMsg("Tell Mimsy what you need help with."); return; }
    setErrorMsg("");
    setStep(2);
  };

  const content = (
    <form onSubmit={handleSubmit} className="flex flex-col gap-6">
      {step === 1 ? (
        <div className="flex flex-wrap gap-6 items-start">
          <div className="flex-[1_1_320px] min-w-0 bg-white border border-[#EADCD2] rounded-[10px] p-5 flex flex-col gap-3">
            <div className="flex items-center justify-between gap-3">
              <button type="button" onClick={() => shiftMonth(-1)} aria-label="Previous month" className="w-11 h-11 rounded-full border border-[#EADCD2] flex items-center justify-center"><ChevronLeft className="w-5 h-5" /></button>
              <span className="text-[17px] font-semibold">{monthLabel}</span>
              <button type="button" onClick={() => shiftMonth(1)} aria-label="Next month" className="w-11 h-11 rounded-full border border-[#EADCD2] flex items-center justify-center"><ChevronRight className="w-5 h-5" /></button>
            </div>
            <div className="grid grid-cols-7 gap-1 text-center text-[13px] font-semibold text-[#6E5B53]">{["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"].map((d) => <span key={d}>{d}</span>)}</div>
            <div className="grid grid-cols-7 gap-1">
              {Array.from({ length: monthDays.lead }).map((_, i) => <span key={`l${i}`} />)}
              {monthDays.days.map(({ d, open }) => {
                const on = pickedDay?.y === viewMonth.y && pickedDay?.m === viewMonth.m && pickedDay?.d === d;
                const dLabel = new Date(Date.UTC(viewMonth.y, viewMonth.m, d)).toLocaleDateString("en-GB", { day: "numeric", month: "long", timeZone: "UTC" });
                return (
                  <button key={d} type="button" disabled={!open} aria-label={dLabel} aria-pressed={on}
                    onClick={() => { setPickedDay({ y: viewMonth.y, m: viewMonth.m, d }); setSelectedSlotIndex(0); }}
                    className={`aspect-square min-h-[40px] rounded-md text-[15px] font-semibold transition-colors ${on ? "bg-[#B54E30] text-white" : open ? "bg-[#F8CDB5] hover:bg-[#F3B999]" : "text-[#CDB8AC] cursor-not-allowed"}`}>{d}</button>
                );
              })}
            </div>
            {!firstOpen && <p className="m-0 text-[14px] text-[#6E5B53]">No open times right now. Please check back soon.</p>}
          </div>

          <div className="flex-[1_1_320px] min-w-0 flex flex-col gap-4">
            <div>
              <p className="m-0 text-[17px] font-semibold">{pickedLabel || "Pick a date"}</p>
              <p className="m-0 text-[14px] text-[#6E5B53]">Times in Pakistan (PKT). China time in brackets.</p>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {availableSlots.map((slot, idx) => {
                const on = activeSlot?.gmt8Start === slot.gmt8Start;
                return (
                  <button key={slot.gmt8Start} type="button" aria-pressed={on} onClick={() => setSelectedSlotIndex(idx)}
                    className={`min-h-[52px] rounded-md px-2 text-[15px] font-semibold border ${on ? "bg-[#B54E30] text-white border-[#B54E30]" : "bg-white border-[#EADCD2]"}`}>
                    {slot.pktStart}<span className={`block text-[12px] font-normal ${on ? "text-white/80" : "text-[#6E5B53]"}`}>({slot.gmt8Start})</span>
                  </button>
                );
              })}
            </div>
            <div className="grid gap-4" style={{ gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,180px),1fr))" }}>
              <div>
                <label htmlFor="bk-platform" className={label}>Platform</label>
                <select id="bk-platform" value={platform} onChange={(e) => setPlatform(e.target.value as "Google Meet" | "Zoom")} className={field}><option>Google Meet</option><option>Zoom</option></select>
              </div>
              <div>
                <label htmlFor="bk-pattern" className={label}>Pattern</label>
                <select id="bk-pattern" value={patternSlug} onChange={(e) => setPatternSlug(e.target.value)} className={field}>{patternOptions.map((o) => <option key={o.slug || "none"} value={o.slug}>{o.label}</option>)}</select>
              </div>
            </div>
            <div>
              <label htmlFor="bk-topic" className={label}>What do you need help with?</label>
              <textarea id="bk-topic" rows={3} value={topic} onChange={(e) => setTopic(e.target.value)} placeholder="Pattern name and row, or the stitch" className={`${field} py-3`} />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-[#FBF4EE] px-5 py-4">
              <span className="text-[15px]">{availability.sessionDurationMins} minutes</span>
              <span className="text-[17px] font-semibold">Rs {availability.sessionPricePKR.toLocaleString()} / ${availability.sessionPriceUSD}</span>
            </div>
            {errorMsg && <p role="alert" className="m-0 rounded-md bg-[#FBE9E4] px-4 py-3 text-[15px] font-semibold text-[#8A2E17]">{errorMsg}</p>}
            <div><button type="button" onClick={goToPayment} disabled={!activeSlot} className="m-btn m-btn-clay m-btn-lg disabled:opacity-60">Request this time</button></div>
            <p className="m-0 text-[14px] text-[#6E5B53]">It stays pending until your payment is approved.</p>
          </div>
        </div>
      ) : (
        <div className="flex flex-wrap gap-6 items-start">
          <div className="flex-[1.3_1_380px] min-w-0 flex flex-col gap-5">
            <button type="button" onClick={() => setStep(1)} className="self-start inline-flex items-center gap-1 text-[15px] font-semibold text-[#B54E30]"><ChevronLeft className="w-4 h-4" />Change the time</button>
            <div>
              <p className="m-0 text-[15px] font-semibold">1. Choose how you pay</p>
              {!channelsLoaded && <p role="status" className="m-0 mt-2 text-[15px] text-[#6E5B53]">Loading payment details...</p>}
              {channelsLoaded && visiblePaymentChannels.length === 0 && <p role="alert" className="m-0 mt-2 rounded-md bg-[#FBF4EE] px-4 py-3 text-[15px]">{PAYMENTS_UNAVAILABLE_MESSAGE} <a href="/contact" className="font-semibold text-[#B54E30] underline">Contact the studio</a></p>}
              <div className="mt-3 grid grid-cols-1 sm:grid-cols-3 gap-2">
                {visiblePaymentChannels.map((c) => (
                  <button key={c.id} type="button" aria-pressed={activeMethod === c.id} onClick={() => setPaymentMethod(c.id)} className={`min-h-[52px] rounded-md px-3 text-[15px] font-semibold border ${activeMethod === c.id ? "border-[#B54E30] bg-[#FBF4EE]" : "border-[#EADCD2] bg-white"}`}>{c.shortLabel}</button>
                ))}
              </div>
            </div>
            {visiblePaymentChannels.filter((c) => c.id === activeMethod).map((c) => (
              <div key={c.id} className="rounded-lg bg-[#F8CDB5] p-5 flex flex-col gap-2 outline-2 outline-dashed outline-[#B54E30] -outline-offset-[8px]">
                <p className="m-0 text-[15px] font-semibold">2. Send Rs {availability.sessionPricePKR.toLocaleString()} to</p>
                <p className="m-0 text-[16px]">{c.accountTitle}</p>
                <div className="flex items-center justify-between gap-3">
                  <span className="m-serif text-[22px] break-all">{c.accountDetail}</span>
                  <button type="button" onClick={() => handleCopy(c.id, c.accountDetail)} aria-label="Copy account" className="w-11 h-11 flex-none rounded-full bg-white flex items-center justify-center text-[#B54E30]">{copiedKey === c.id ? <Check className="w-5 h-5" /> : <Copy className="w-5 h-5" />}</button>
                </div>
                <p className="m-0 text-[14px]">{c.helper}</p>
                {receivingData.paymentInstructionsNote && <p className="m-0 text-[14px]">{receivingData.paymentInstructionsNote}</p>}
              </div>
            ))}
            <div>
              <label htmlFor="bk-txn" className={label}>3. Transaction ID</label>
              <input id="bk-txn" value={transactionId} onChange={(e) => setTransactionId(e.target.value)} placeholder="From your bank or wallet app" className={field} />
            </div>
            <div>
              <span className={label}>4. Receipt screenshot</span>
              <label className="flex items-center gap-3 min-h-[64px] rounded-md bg-[#FBF4EE] px-4 py-3 cursor-pointer border-2 border-dashed border-[#CDB8AC]">
                {receiptPreview ? <img src={receiptPreview} alt="" className="w-12 h-12 rounded object-cover" /> : <Upload className="w-6 h-6 text-[#B54E30]" aria-hidden="true" />}
                <span className="text-[15px]">{fileName || "Choose a screenshot"}</span>
                <input type="file" accept={RECEIPT_ACCEPT} className="sr-only" onChange={handleFileChange} />
              </label>
            </div>
            {errorMsg && <p role="alert" className="m-0 rounded-md bg-[#FBE9E4] px-4 py-3 text-[15px] font-semibold text-[#8A2E17]">{errorMsg}</p>}
            <div><button type="submit" disabled={isSubmitting || !activeMethod} className="m-btn m-btn-clay m-btn-lg disabled:opacity-60">{isSubmitting ? "Sending..." : "Send for approval"}</button></div>
          </div>
          <aside className="flex-[1_1_280px] min-w-0 bg-[#3A241D] text-white rounded-[10px] p-6 flex flex-col gap-3 relative overflow-hidden">
            <img src="/design/doily-peach.svg" alt="" aria-hidden="true" className="m-spin absolute max-w-none pointer-events-none w-[380px] right-[-170px] bottom-[-190px] opacity-[.16]" />
            <span className="relative text-[15px] font-semibold text-[#F8CDB5]">Your request</span>
            <p className="relative m-0 m-serif text-[24px] leading-[1.2]">{pickedLabel}</p>
            <p className="relative m-0 text-[16px]">{activeSlot?.pktRange} PKT<span className="block text-[14px] text-[#EADCD2]">{activeSlot?.gmt8Range} China</span></p>
            <p className="relative m-0 text-[15px] text-[#EADCD2]">{platform}, {availability.sessionDurationMins} minutes</p>
            <p className="relative m-0 text-[15px] text-[#EADCD2] line-clamp-3">{topic}</p>
          </aside>
        </div>
      )}
    </form>
  );

  if (inline) {
    return (
      <section aria-labelledby="book-live-title" className="flex flex-col gap-4">
        <div className="flex items-center justify-between gap-3">
          <h2 id="book-live-title" className="m-h3">{step === 1 ? "Book a new session" : "Pay for your session"}</h2>
          {step === 2 && <span className="m-tag bg-[#FBF4EE]">Step 2 of 2</span>}
        </div>
        {content}
      </section>
    );
  }

  return (
    <ModalPortal>
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#261A17]/55 p-3 sm:p-4" role="dialog" aria-modal="true" aria-labelledby="book-live-modal-title">
        <div ref={dialogRef} tabIndex={-1} className="m-reveal relative flex flex-col w-full max-w-4xl max-h-full rounded-[10px] bg-white shadow-2xl overflow-clip outline-none">
          <div className="shrink-0 flex items-start justify-between gap-4 px-6 py-5 bg-[#F8CDB5] border-b-2 border-dashed border-[#B54E30]">
            <div>
              <p className="m-0 text-[14px] font-semibold text-[#7E3118]">Live 1-on-1, {availability.sessionDurationMins} minutes</p>
              <h2 id="book-live-modal-title" className="m-h3">{step === 1 ? "Book a new session" : "Pay for your session"}</h2>
            </div>
            <button type="button" onClick={onClose} aria-label="Close" className="w-11 h-11 rounded-full bg-white flex items-center justify-center"><X className="w-5 h-5" /></button>
          </div>
          <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-6">{content}</div>
        </div>
      </div>
    </ModalPortal>
  );
}
