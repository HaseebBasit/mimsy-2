"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  CheckCircle2,
  Clock,
  Lock,
  Search,
  Sparkles,
  Tag,
} from "lucide-react";
import InteractivePatternReader from "@/components/InteractivePatternReader";
import { MediaPlaceholder } from "@/components/MediaPlaceholder";
import PatternReceiptModal from "@/components/PatternReceiptModal";
import {
  FALLBACK_STUDENT_PATTERNS,
  type PatternAccessStatus,
  type StudentPatternItem,
} from "@/data/studentPatterns";
import {
  fetchStudentPatternsLibrary,
  submitPatternReceipt,
  togglePatternRowApi,
  verifyPatternOrderApi,
} from "@/lib/api";

type FilterTab = "all" | "unlocked" | "pending" | "locked";

const LOCAL_PATTERNS_STORAGE_KEY = "mimsy_student_patterns_library_v1";

function loadStoredPatterns(): StudentPatternItem[] {
  if (typeof window === "undefined") return FALLBACK_STUDENT_PATTERNS;
  try {
    const raw = window.localStorage.getItem(LOCAL_PATTERNS_STORAGE_KEY);
    if (!raw) return FALLBACK_STUDENT_PATTERNS;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed;
    }
  } catch {
    // Ignore malformed local storage
  }
  return FALLBACK_STUDENT_PATTERNS;
}

function saveStoredPatterns(patterns: StudentPatternItem[]) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(
      LOCAL_PATTERNS_STORAGE_KEY,
      JSON.stringify(patterns)
    );
  } catch {
    // Ignore storage quota errors
  }
}

export default function StudentPatternsLibraryPage() {
  const [patterns, setPatterns] = useState<StudentPatternItem[]>(
    FALLBACK_STUDENT_PATTERNS
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState<FilterTab>("all");
  const [activeReaderSlug, setActiveReaderSlug] = useState<string | null>(null);
  const [purchaseTarget, setPurchaseTarget] =
    useState<StudentPatternItem | null>(null);
  const [isSubmittingReceipt, setIsSubmittingReceipt] = useState(false);
  const [verifyingOrderId, setVerifyingOrderId] = useState<string | null>(null);
  const [togglingRow, setTogglingRow] = useState<number | null>(null);
  const [bannerNotice, setBannerNotice] = useState<string>("");

  useEffect(() => {
    let active = true;
    setPatterns(loadStoredPatterns());

    fetchStudentPatternsLibrary().then((res) => {
      if (!active) return;
      if (res.source === "api") {
        setPatterns(res.patterns);
        saveStoredPatterns(res.patterns);
      }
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
    paymentMethod: "bank_transfer" | "jazzcash" | "easypaisa";
    transactionId: string;
    receiptImageUrl: string;
    receiptFile?: File | null;
  }) => {
    if (!purchaseTarget) return;
    setIsSubmittingReceipt(true);

    const apiRes = await submitPatternReceipt(purchaseTarget.slug, payload);

    const pendingOrder =
      apiRes.source === "api"
        ? apiRes.order
        : {
            orderId: `local-order-${Date.now()}`,
            tier: payload.tier,
            paymentMethod: payload.paymentMethod,
            transactionId: payload.transactionId,
            submittedAt: new Date().toISOString(),
          };

    const updated = patterns.map((item) =>
      item.slug === purchaseTarget.slug
        ? {
            ...item,
            accessStatus: "pending" as PatternAccessStatus,
            pendingOrder,
          }
        : item
    );

    setPatterns(updated);
    saveStoredPatterns(updated);
    setIsSubmittingReceipt(false);
    setPurchaseTarget(null);
    setBannerNotice(
      `Receipt submitted for ${purchaseTarget.title} (${payload.tier} tier). Pending verification.`
    );
  };

  const handleSimulateAdminApproval = async (pattern: StudentPatternItem) => {
    if (!pattern.pendingOrder) return;
    const orderId = pattern.pendingOrder.orderId;
    const targetTier = pattern.pendingOrder.tier;
    setVerifyingOrderId(orderId);

    await verifyPatternOrderApi(orderId, "approve");

    const updated = patterns.map((item) => {
      if (item.slug !== pattern.slug) return item;
      const tierTotalRows =
        targetTier === "advanced"
          ? item.advancedTier.totalRows
          : item.beginnerTier.totalRows;
      return {
        ...item,
        accessStatus: "unlocked" as PatternAccessStatus,
        unlockedTier: targetTier,
        pendingOrder: null,
        progress: {
          currentRow: 0,
          totalRows: tierTotalRows,
          completedRows: [],
          percentComplete: 0,
        },
      };
    });

    setPatterns(updated);
    saveStoredPatterns(updated);
    setVerifyingOrderId(null);
    setBannerNotice(
      `${pattern.title} (${targetTier} tier) has been unlocked! Open it to start stitching.`
    );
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
    saveStoredPatterns(updated);
    setTogglingRow(null);
  };

  if (activeReaderPattern) {
    return (
      <div className="space-y-6">
        <InteractivePatternReader
          pattern={activeReaderPattern}
          togglingRow={togglingRow}
          onToggleRow={handleToggleRow}
          onClose={() => setActiveReaderSlug(null)}
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#C86442]">
            Student Stitch Library
          </p>
          <h1 className="font-serif text-3xl font-bold text-[#231915] mt-1">
            Patterns Library &amp; Stitch Tracker
          </h1>
          <p className="text-sm text-[#5E504A] mt-1 max-w-2xl">
            Open your unlocked crochet guides, pick up right at the last row you
            finished, or unlock a new pattern with your payment receipt.
          </p>
        </div>

        {/* Search Input */}
        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-[#7D6C63] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search patterns or hook size..."
            className="w-full rounded-full border border-[#E6D6CC] bg-white pl-10 pr-4 py-2.5 text-sm text-[#231915] placeholder:text-[#9C8B82] focus:border-[#C86442] focus:outline-none"
          />
        </div>
      </div>

      {bannerNotice && (
        <div className="rounded-2xl bg-[#DCE3D6] border border-[#BFD0B4] px-4 py-3 flex items-center justify-between gap-3 text-sm font-medium text-[#4D5E46]">
          <span>{bannerNotice}</span>
          <button
            type="button"
            onClick={() => setBannerNotice("")}
            className="text-xs underline hover:no-underline"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Filter Tabs */}
      <div className="flex flex-wrap items-center gap-2">
        {(
          [
            { id: "all", label: `All Patterns (${counts.all})` },
            { id: "unlocked", label: `Unlocked & Free (${counts.unlocked})` },
            {
              id: "pending",
              label: `Pending Verification (${counts.pending})`,
            },
            { id: "locked", label: `Available to Unlock (${counts.locked})` },
          ] as { id: FilterTab; label: string }[]
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`rounded-full px-4 py-2 text-xs sm:text-sm font-medium transition-colors ${
              activeTab === tab.id
                ? "bg-[#C86442] text-white"
                : "bg-[#F4E7E0] text-[#5E504A] hover:bg-[#EBD7CC] hover:text-[#231915]"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Patterns 3-Column Grid */}
      {filteredPatterns.length === 0 ? (
        <div className="rounded-3xl bg-white border border-[#EFE4DD] p-10 text-center space-y-2">
          <p className="font-serif text-xl font-semibold text-[#231915]">
            No matching crochet patterns found
          </p>
          <p className="text-sm text-[#5E504A]">
            Try clearing your search or switching to All Patterns.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
          {filteredPatterns.map((pattern) => {
            const isUnlockedOrFree =
              pattern.accessStatus === "unlocked" ||
              pattern.accessStatus === "free";
            const isPending = pattern.accessStatus === "pending";
            const isLocked = pattern.accessStatus === "locked";

            return (
              <div
                key={pattern.slug}
                className="flex flex-col h-full rounded-3xl bg-white border border-[#EFE4DD] overflow-hidden shadow-xs hover:shadow-md transition-shadow"
              >
                <div className="aspect-[4/3] w-full shrink-0 overflow-hidden bg-[#F4E7E0]">
                  <MediaPlaceholder
                    type="image"
                    aspectClassName="h-full w-full"
                    compact
                    label={pattern.title}
                  />
                </div>

                <div className="flex flex-col flex-1 p-5">
                  {/* Status Badge Row */}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    {pattern.accessStatus === "free" && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#DCE3D6] px-2.5 py-0.5 text-xs font-semibold text-[#4D5E46]">
                        <Sparkles className="w-3 h-3" />
                        Free Pattern
                      </span>
                    )}
                    {pattern.accessStatus === "unlocked" && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#DCE3D6] px-2.5 py-0.5 text-xs font-semibold text-[#4D5E46]">
                        <CheckCircle2 className="w-3 h-3" />
                        Unlocked •{" "}
                        {pattern.unlockedTier === "advanced"
                          ? "Advanced"
                          : "Beginner"}
                      </span>
                    )}
                    {isPending && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#FEF3C7] px-2.5 py-0.5 text-xs font-semibold text-[#92400E]">
                        <Clock className="w-3 h-3" />
                        Pending Verification
                      </span>
                    )}
                    {isLocked && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#F4E7E0] px-2.5 py-0.5 text-xs font-semibold text-[#9A4B30]">
                        <Lock className="w-3 h-3" />
                        From ${pattern.beginnerTier.priceUSD} / PKR{" "}
                        {pattern.beginnerTier.pricePKR.toLocaleString()}
                      </span>
                    )}

                    <span className="text-xs font-medium text-[#7D6C63]">
                      {pattern.category}
                    </span>
                  </div>

                  {/* Title & Specs */}
                  <h2 className="font-serif text-xl font-bold text-[#231915] mt-3">
                    {pattern.title}
                  </h2>

                  <div className="flex flex-wrap items-center gap-2 mt-2 text-xs text-[#5E504A]">
                    <span className="rounded-lg bg-[#FAF6F2] border border-[#EFE4DD] px-2.5 py-1">
                      {pattern.hookSize}
                    </span>
                    <span className="rounded-lg bg-[#FAF6F2] border border-[#EFE4DD] px-2.5 py-1">
                      {pattern.yarnWeight}
                    </span>
                    <span className="rounded-lg bg-[#FAF6F2] border border-[#EFE4DD] px-2.5 py-1">
                      {pattern.estimatedTime}
                    </span>
                  </div>

                  {/* State-Specific Body */}
                  {isUnlockedOrFree && (
                    <div className="mt-4 space-y-1.5">
                      <div className="flex items-center justify-between text-xs font-medium text-[#5E504A]">
                        <span>
                          Row {pattern.progress.currentRow} of{" "}
                          {pattern.progress.totalRows}
                        </span>
                        <span className="text-[#4D5E46] font-semibold">
                          {pattern.progress.percentComplete}%
                        </span>
                      </div>
                      <div className="h-2 w-full rounded-full bg-[#F4E7E0] overflow-hidden">
                        <div
                          className="h-full rounded-full bg-[#C86442] transition-all duration-300"
                          style={{
                            width: `${pattern.progress.percentComplete}%`,
                          }}
                        />
                      </div>
                    </div>
                  )}

                  {isPending && pattern.pendingOrder && (
                    <div className="mt-4 rounded-2xl bg-[#FEF3C7]/60 border border-[#F59E0B]/30 p-3 text-xs text-[#92400E] space-y-1">
                      <p className="font-semibold">
                        Tier: {pattern.pendingOrder.tier === "advanced" ? "Advanced" : "Beginner-Friendly"}
                      </p>
                      <p>Ref ID: {pattern.pendingOrder.transactionId}</p>
                      <p>Waiting for receipt approval.</p>
                    </div>
                  )}

                  {isLocked && (
                    <div className="mt-4 rounded-2xl bg-[#FAF6F2] border border-[#EFE4DD] p-3 text-xs text-[#5E504A] space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="inline-flex items-center gap-1 font-medium text-[#231915]">
                          <Tag className="w-3 h-3 text-[#C86442]" />
                          Beginner ({pattern.beginnerTier.totalRows} rows)
                        </span>
                        <span>
                          ${pattern.beginnerTier.priceUSD} / PKR{" "}
                          {pattern.beginnerTier.pricePKR.toLocaleString()}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="inline-flex items-center gap-1 font-medium text-[#231915]">
                          <Sparkles className="w-3 h-3 text-[#C86442]" />
                          Advanced ({pattern.advancedTier.totalRows} rows)
                        </span>
                        <span>
                          ${pattern.advancedTier.priceUSD} / PKR{" "}
                          {pattern.advancedTier.pricePKR.toLocaleString()}
                        </span>
                      </div>
                    </div>
                  )}

                  {/* Footer CTA */}
                  <div className="mt-auto pt-4 border-t border-[#F4E7E0] flex flex-col gap-2">
                    {isUnlockedOrFree && (
                      <button
                        type="button"
                        onClick={() => setActiveReaderSlug(pattern.slug)}
                        className="w-full rounded-full bg-[#C86442] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#B25434] transition-colors"
                      >
                        {pattern.progress.currentRow > 0
                          ? `Continue Row ${pattern.progress.currentRow}`
                          : "Open Interactive Pattern"}
                      </button>
                    )}

                    {isPending && pattern.pendingOrder && (
                      <>
                        <button
                          type="button"
                          disabled
                          className="w-full rounded-full bg-[#F4E7E0] px-4 py-2.5 text-sm font-medium text-[#92400E] cursor-not-allowed"
                        >
                          Awaiting Receipt Verification
                        </button>
                        <button
                          type="button"
                          disabled={
                            verifyingOrderId === pattern.pendingOrder.orderId
                          }
                          onClick={() => handleSimulateAdminApproval(pattern)}
                          className="w-full rounded-full border border-[#C86442] bg-white px-4 py-2 text-xs font-semibold text-[#C86442] hover:bg-[#FFF9F6] transition-colors"
                        >
                          {verifyingOrderId === pattern.pendingOrder.orderId
                            ? "Approving..."
                            : "Simulate Admin Approval"}
                        </button>
                      </>
                    )}

                    {isLocked && (
                      <button
                        type="button"
                        onClick={() => setPurchaseTarget(pattern)}
                        className="w-full rounded-full bg-[#C86442] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#B25434] transition-colors"
                      >
                        Unlock Pattern
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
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
