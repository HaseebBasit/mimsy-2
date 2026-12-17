"use client";
/* eslint-disable @next/next/no-img-element */

import { announcePaymentSubmitted } from "@/lib/paymentSubmitted";
import Link from "next/link";
import React, { useEffect, useMemo, useState } from "react";
import { CheckCircle2, Clock, Download, Lock, Search } from "lucide-react";
import InteractivePatternReader from "@/components/InteractivePatternReader";
import PatternReceiptModal from "@/components/PatternReceiptModal";
import {
  type PatternAccessStatus,
  type StudentPatternItem,
} from "@/data/studentPatterns";
import {
  fetchStudentPatternsLibrary,
  submitPatternReceipt,
  resolveApiAssetUrl,
  togglePatternRowApi,
} from "@/lib/api";
import { resolvePatternCoverUrl } from "@/lib/patternMedia";

type FilterTab = "all" | "unlocked" | "pending" | "locked";

export default function StudentPatternsLibraryPage() {
  const [patterns, setPatterns] = useState<StudentPatternItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState<FilterTab>("all");
  const [activeReaderSlug, setActiveReaderSlug] = useState<string | null>(null);
  const [purchaseTarget, setPurchaseTarget] =
    useState<StudentPatternItem | null>(null);
  const [isSubmittingReceipt, setIsSubmittingReceipt] = useState(false);
  const [togglingRow, setTogglingRow] = useState<number | null>(null);
  const [bannerNotice, setBannerNotice] = useState<string>("");

  useEffect(() => {
    let active = true;

    fetchStudentPatternsLibrary().then((res) => {
      if (!active) return;
      if (res.source === "api") {
        setPatterns(res.patterns);
      }
      setIsLoading(false);
    });

    return () => {
      active = false;
    };
  }, []);

  const counts = useMemo(() => {
    const unlockedCount = patterns.filter(
      (p) => p.accessStatus === "unlocked" || p.accessStatus === "free"
    ).length;
    const pendingCount = patterns.filter(
      (p) => p.accessStatus === "pending"
    ).length;
    const lockedCount = patterns.filter(
      (p) => p.accessStatus === "locked"
    ).length;
    return {
      all: patterns.length,
      unlocked: unlockedCount,
      pending: pendingCount,
      locked: lockedCount,
    };
  }, [patterns]);

  const filteredPatterns = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return patterns.filter((pattern) => {
      const matchesTab =
        activeTab === "all"
          ? true
          : activeTab === "unlocked"
            ? pattern.accessStatus === "unlocked" ||
              pattern.accessStatus === "free"
            : pattern.accessStatus === activeTab;

      if (!matchesTab) return false;
      if (!q) return true;

      return (
        pattern.title.toLowerCase().includes(q) ||
        pattern.category.toLowerCase().includes(q) ||
        pattern.hookSize.toLowerCase().includes(q) ||
        pattern.yarnWeight.toLowerCase().includes(q)
      );
    });
  }, [patterns, activeTab, searchQuery]);

  const activeReaderPattern = useMemo(
    () => patterns.find((p) => p.slug === activeReaderSlug) || null,
    [patterns, activeReaderSlug]
  );

  const handleReceiptSubmit = async (payload: {
    tier: "beginner" | "advanced";
    paymentMethod: "Local Bank" | "JazzCash" | "EasyPaisa";
    transactionId: string;
    receiptImageUrl: string;
    receiptFile?: File | null;
  }) => {
    if (!purchaseTarget) return;
    setIsSubmittingReceipt(true);

    const apiRes = await submitPatternReceipt(purchaseTarget.slug, payload);

    if (apiRes.source !== "api") {
      setIsSubmittingReceipt(false);
      setBannerNotice(
        apiRes.error ||
          "Unable to submit your payment receipt right now. Please try again."
      );
      return;
    }

    const updated = patterns.map((item) =>
      item.slug === purchaseTarget.slug
        ? {
            ...item,
            accessStatus: "pending" as PatternAccessStatus,
            pendingOrder: apiRes.order,
          }
        : item
    );

    setPatterns(updated);
    setIsSubmittingReceipt(false);
    setPurchaseTarget(null);
    setBannerNotice(
      `Receipt submitted for ${purchaseTarget.title} (${payload.tier} tier). Pending verification.`
    );
    announcePaymentSubmitted({
      kind: "pattern",
      title: purchaseTarget.title,
      detail: payload.tier === "advanced" ? "Advanced tier" : "Beginner tier",
    });
  };

  const handleToggleRow = async (rowNumber: number) => {
    if (!activeReaderPattern) return;
    const targetSlug = activeReaderPattern.slug;
    setTogglingRow(rowNumber);

    const apiRes = await togglePatternRowApi(targetSlug, rowNumber);

    const updated = patterns.map((item) => {
      if (item.slug !== targetSlug) return item;

      if (apiRes.source === "api") {
        return {
          ...item,
          progress: apiRes.progress,
        };
      }

      const activeTier =
        item.unlockedTier === "advanced"
          ? item.advancedTier
          : item.beginnerTier;
      const totalRows = activeTier.totalRows || 1;
      const existing = new Set(item.progress.completedRows || []);
      if (existing.has(rowNumber)) {
        existing.delete(rowNumber);
      } else {
        existing.add(rowNumber);
      }
      const completedRows = Array.from(existing).sort((a, b) => a - b);
      const currentRow =
        completedRows.length > 0 ? Math.max(...completedRows) : 0;
      const percentComplete = Math.round(
        (completedRows.length / totalRows) * 100
      );

      return {
        ...item,
        progress: {
          currentRow,
          totalRows,
          completedRows,
          percentComplete,
        },
      };
    });

    setPatterns(updated);
    setTogglingRow(null);
  };

  if (activeReaderPattern) {
    return (
      <div className="flex flex-col gap-6">
        <InteractivePatternReader
          pattern={activeReaderPattern}
          togglingRow={togglingRow}
          onToggleRow={handleToggleRow}
          onClose={() => setActiveReaderSlug(null)}
        />
      </div>
    );
  }

  const owned = (pt: StudentPatternItem) => pt.accessStatus === "unlocked" || pt.accessStatus === "free";
  const tierOf = (pt: StudentPatternItem) => (pt.unlockedTier === "advanced" ? pt.advancedTier : pt.beginnerTier);
  const tierName = (pt: StudentPatternItem) => (pt.isFree || pt.unlockedTier === "free" ? "Free pattern" : pt.unlockedTier === "advanced" ? "Advanced tier" : "Beginner tier");
  const pdfFor = (pt: StudentPatternItem) => tierOf(pt).pdfUrl || (pt.unlockedTier === "advanced" ? pt.advancedPdfUrl : pt.beginnerPdfUrl) || "";
  const cover = (pt: StudentPatternItem) => resolvePatternCoverUrl(pt.coverImage || pt.thumbnailUrl) || "/design/shell.jpg";
  const recent = patterns.filter((pt) => owned(pt) && pt.progress.currentRow > 0 && pt.progress.percentComplete < 100)[0] ?? null;
  const recentStep = recent ? tierOf(recent).steps.find((st) => st.rowNumber === Math.min(recent.progress.totalRows, recent.progress.currentRow + 1)) : null;
  const TABS: { id: FilterTab; label: string }[] = [
    { id: "all", label: `All, ${counts.all}` },
    { id: "unlocked", label: `Unlocked, ${counts.unlocked}` },
    { id: "pending", label: `Pending, ${counts.pending}` },
    { id: "locked", label: `Available, ${counts.locked}` },
  ];

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="m-h2">My patterns</h1>
        <p className="m-0 mt-1 text-base text-[#6E5B53]">Everything you have unlocked, with your place saved.</p>
      </div>

      {bannerNotice && (
        <div role="status" className="m-reveal flex items-start gap-3 rounded-lg bg-[#E5EDE1] px-5 py-4 text-[15px] font-semibold text-[#4E6248]">
          <CheckCircle2 className="w-5 h-5 shrink-0" aria-hidden="true" /><span>{bannerNotice}</span>
        </div>
      )}

      {recent && (
        <section aria-label="Continue your pattern" className="relative overflow-hidden rounded-[10px] bg-[#3A241D] flex flex-wrap">
          <div className="relative flex-[1_1_320px] min-h-[280px] bg-[#FBF4EE] flex items-center justify-center p-6">
            <img src="/design/chart-dark.svg" alt="Stitch chart" className="block w-full max-w-[340px]" />
          </div>
          <div className="relative overflow-hidden flex-[1.3_1_380px] min-w-0 p-[clamp(24px,3vw,40px)] flex flex-col gap-4 justify-center">
            <img src="/design/doily-peach.svg" alt="" aria-hidden="true" className="m-spin absolute max-w-none pointer-events-none w-[520px] right-[-220px] bottom-[-260px] opacity-[.16]" />
            <span className="relative text-[15px] font-semibold text-[#F8CDB5]">Pick up your row</span>
            <h2 className="relative m-0 m-serif text-[clamp(30px,3vw,42px)] leading-[1.15] text-white">{recent.title}</h2>
            <p className="relative m-0 text-base text-[#EADCD2]">You are on row {Math.min(recent.progress.totalRows, recent.progress.currentRow + 1)} of {recent.progress.totalRows}.{recentStep ? ` ${recentStep.instruction}` : ""}</p>
            <div className="relative"><button type="button" onClick={() => setActiveReaderSlug(recent.slug)} className="m-btn m-btn-peach m-btn-lg">Continue row {Math.min(recent.progress.totalRows, recent.progress.currentRow + 1)}</button></div>
          </div>
        </section>
      )}

      <div className="flex flex-wrap items-center justify-between gap-4">
        <label className="relative flex-[0_1_420px]">
          <span className="sr-only">Search my library</span>
          <Search className="w-5 h-5 text-[#6E5B53] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
          <input type="search" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder="Search by name or category" className="w-full min-h-[52px] rounded border border-[#CDB8AC] bg-white pl-12 pr-4 text-base focus:border-[#B54E30] focus-visible:outline-none" />
        </label>
        <div role="tablist" aria-label="Filter patterns" className="flex flex-wrap gap-2">
          {TABS.map((t) => (
            <button key={t.id} type="button" role="tab" aria-selected={activeTab === t.id} onClick={() => setActiveTab(t.id)}
              className={`min-h-[44px] px-4 rounded-full text-[15px] font-semibold border transition-colors ${activeTab === t.id ? "bg-[#B54E30] border-[#B54E30] text-white" : "bg-white border-[#CDB8AC] hover:border-[#B54E30]"}`}>{t.label}</button>
          ))}
        </div>
      </div>

      {isLoading ? (
        <div className="flex flex-col gap-3" aria-busy="true">{[1, 2, 3].map((n) => (<div key={n} className="h-[112px] rounded-lg bg-[#FBF4EE] animate-pulse" />))}</div>
      ) : filteredPatterns.length === 0 ? (
        <div className="bg-[#FBF4EE] rounded-[10px] p-12 text-center flex flex-col items-center gap-4">
          <h2 className="m-h3">{patterns.length === 0 ? "No patterns yet" : "Nothing matches"}</h2>
          <Link href="/patterns" className="m-btn m-btn-clay">Browse patterns</Link>
        </div>
      ) : (
        <ul className="m-0 p-0 list-none flex flex-col gap-3">
          {filteredPatterns.map((pt) => {
            const pdf = pdfFor(pt);
            return (
              <li key={pt.slug} className="m-lift flex flex-wrap items-center gap-5 bg-white border border-[#EADCD2] rounded-lg p-4">
                <img src={cover(pt)} alt="" className="w-[88px] h-[88px] rounded-md object-cover flex-none" />
                <div className="flex-[1_1_260px] min-w-0 flex flex-col gap-1">
                  <p className="m-0 m-serif text-[22px] leading-[1.25]">{pt.title}</p>
                  {pt.accessStatus === "pending" ? (
                    <p className="m-0 text-[15px] text-[#6E5B53]">{pt.pendingOrder?.tier === "advanced" ? "Advanced" : "Beginner"} tier{pt.pendingOrder ? `, sent ${new Date(pt.pendingOrder.submittedAt).toLocaleDateString("en-GB", { day: "numeric", month: "long" })}, transaction ${pt.pendingOrder.transactionId}` : ""}</p>
                  ) : pt.accessStatus === "locked" ? (
                    <p className="m-0 text-[15px] text-[#6E5B53]">{pt.category}, from Rs {pt.beginnerTier.pricePKR.toLocaleString()}</p>
                  ) : (
                    <>
                      <p className="m-0 text-[15px] text-[#6E5B53]">{tierName(pt)}, {pt.category}</p>
                      {pt.progress.totalRows > 0 && (
                        <div className="flex items-center gap-3 max-w-[360px]">
                          <div className="flex-1 h-2 rounded bg-[#EADCD2]"><div className="h-2 rounded bg-[#B54E30] transition-all duration-500" style={{ width: `${pt.progress.percentComplete}%` }} /></div>
                          <span className="text-[14px] font-semibold whitespace-nowrap">Row {pt.progress.currentRow} of {pt.progress.totalRows}</span>
                        </div>
                      )}
                    </>
                  )}
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {owned(pt) ? (
                    <>
                      <button type="button" onClick={() => setActiveReaderSlug(pt.slug)} className="m-btn m-btn-clay">Continue</button>
                      {pdf && <a href={pdf.startsWith("/") ? resolveApiAssetUrl(pdf) : pdf} target="_blank" rel="noopener noreferrer" className="m-btn bg-[#FBF4EE] border-[#FBF4EE]"><Download className="w-4 h-4" aria-hidden="true" />PDF</a>}
                    </>
                  ) : pt.accessStatus === "pending" ? (
                    <span className="m-tag bg-[#FBF4EE]"><Clock className="w-4 h-4" aria-hidden="true" />Receipt being verified</span>
                  ) : (
                    <button type="button" onClick={() => setPurchaseTarget(pt)} className="m-btn m-btn-outline"><Lock className="w-4 h-4" aria-hidden="true" />Unlock</button>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {purchaseTarget && (
        <PatternReceiptModal
          pattern={purchaseTarget}
          isSubmitting={isSubmittingReceipt}
          onClose={() => setPurchaseTarget(null)}
          onSubmit={handleReceiptSubmit}
        />
      )}
    </div>
  );
}
