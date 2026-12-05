"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  DollarSign,
  Eye,
  ExternalLink,
  MessageSquare,
  Plus,
  Receipt,
  Users,
  Video,
  X,
} from "lucide-react";
import { MediaPlaceholder } from "@/components/MediaPlaceholder";
import {
  type AdminOverviewData,
  type AdminPendingReceiptItem,
  EMPTY_ADMIN_OVERVIEW,
} from "@/data/adminDashboard";
import { fetchAdminOverviewApi, quickVerifyAdminOrderApi } from "@/lib/api";
import { useDialogA11y } from "@/lib/useDialogA11y";

function formatCompactPKR(amount: number): string {
  if (amount >= 1_000_000) {
    return `PKR ${(amount / 1_000_000).toFixed(2)}M`;
  }
  return `PKR ${amount.toLocaleString()}`;
}

function formatChannelName(method: string): string {
  const lower = String(method || "").toLowerCase();
  if (lower === "jazzcash") return "JazzCash";
  if (lower === "easypaisa") return "EasyPaisa";
  return "Local Bank";
}

export default function AdminOverviewPage() {
  const [overview, setOverview] = useState<AdminOverviewData>(
    EMPTY_ADMIN_OVERVIEW
  );
  const [isLoading, setIsLoading] = useState(true);
  const [inspectItem, setInspectItem] =
    useState<AdminPendingReceiptItem | null>(null);
  const inspectItemDialogRef = useDialogA11y<HTMLDivElement>(Boolean(inspectItem), () =>
    setInspectItem(null)
  );
  const [processingId, setProcessingId] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetchAdminOverviewApi()
      .then((res) => {
        if (!active) return;
        if (res.source === "api") {
          setOverview(res.data);
          window.dispatchEvent(
            new CustomEvent("mimsy-admin-pending-updated", {
              detail: res.data.pendingReceiptsCount,
            })
          );
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((curr) => (curr === msg ? null : curr));
    }, 3000);
  };

  const handleQuickVerify = async (
    item: AdminPendingReceiptItem,
    action: "approve" | "reject"
  ) => {
    setProcessingId(item.id);
    const res = await quickVerifyAdminOrderApi(item.id, action);
    setProcessingId(null);

    if (!res.ok) {
      showToast(res.message || "Could not verify receipt.");
      return;
    }

    setOverview((prev) => {
      const nextQueue = prev.pendingVerificationQueue.filter(
        (q) => q.id !== item.id
      );
      const nextPendingCount = Math.max(0, prev.pendingReceiptsCount - 1);
      const nextRevenueUSD =
        action === "approve"
          ? prev.revenue.totalUSD + (item.amountUSD || 0)
          : prev.revenue.totalUSD;
      const nextRevenuePKR =
        action === "approve"
          ? prev.revenue.totalPKR + (item.amountPKR || 0)
          : prev.revenue.totalPKR;

      window.dispatchEvent(
        new CustomEvent("mimsy-admin-pending-updated", {
          detail: nextPendingCount,
        })
      );

      return {
        ...prev,
        pendingReceiptsCount: nextPendingCount,
        revenue: {
          ...prev.revenue,
          totalUSD: nextRevenueUSD,
          totalPKR: nextRevenuePKR,
        },
        pendingVerificationQueue: nextQueue,
      };
    });

    if (inspectItem?.id === item.id) {
      setInspectItem(null);
    }

    showToast(
      action === "approve"
        ? `Approved & unlocked "${item.itemTitle}" for ${item.studentName}!`
        : `Marked "${item.itemTitle}" receipt as rejected.`
    );
  };

  return (
    <div className="space-y-6">
      {/* 1. Header Row */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#231915]">
            Welcome back, Mimsy! Studio &amp; Storefront Overview
          </h1>
          <p className="text-sm text-[#5E504A] mt-1">
            Monitor pending receipt verifications, upcoming China GMT+8
            coaching calls, and catalog sales.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <Link
            href="/admin/catalog"
            className="inline-flex items-center gap-2 rounded-full border border-[#DFC7BA] bg-white hover:border-[#C86442] px-4 py-2.5 text-xs sm:text-sm font-semibold text-[#231915] transition-colors"
          >
            <Plus className="w-4 h-4 text-[#9E4427]" />+ Add Pattern / Course
          </Link>

          <Link
            href="/admin/orders"
            className="inline-flex items-center gap-2 rounded-full bg-[#9E4427] hover:bg-[#85381F] px-5 py-2.5 text-xs sm:text-sm font-semibold text-white shadow-xs transition-colors"
          >
            <Receipt className="w-4 h-4" />
            Verify Receipts ({overview.pendingReceiptsCount})
          </Link>
        </div>
      </div>

      {/* 2. 4-Column KPI Summary Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5 my-6">
        {/* Card 1: Total Revenue */}
        <div className="bg-white border border-[#EFE4DD] rounded-2xl p-5 shadow-xs space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold uppercase tracking-wide text-[#5E504A]">
              Total Revenue
            </span>
            <span className="h-8 w-8 rounded-xl bg-[#F4E7E0] flex items-center justify-center text-[#9E4427]">
              <DollarSign className="w-4 h-4" />
            </span>
          </div>
          <p className="font-serif text-xl sm:text-2xl font-bold text-[#231915]">
            ${overview.revenue.totalUSD.toLocaleString()} USD /{" "}
            {formatCompactPKR(overview.revenue.totalPKR)}
          </p>
          <span className="inline-flex rounded-full bg-[#DCE3D6] px-2.5 py-0.5 text-[11px] font-semibold text-[#4D5E46]">
            {overview.revenue.growthLabel}
          </span>
        </div>

        {/* Card 2: Pending Receipt Verifications */}
        <Link
          href="/admin/orders"
          className="block bg-[#FFF9F2] border border-[#F59E0B]/40 rounded-2xl p-5 shadow-xs space-y-2 hover:border-[#C86442] transition-colors"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold uppercase tracking-wide text-[#92400E]">
              Pending Receipts
            </span>
            <span className="h-8 w-8 rounded-xl bg-[#FEF3C7] flex items-center justify-center text-[#92400E]">
              <Receipt className="w-4 h-4" />
            </span>
          </div>
          <p className="font-serif text-2xl font-bold text-[#231915]">
            {overview.pendingReceiptsCount} Awaiting Check
          </p>
          <span className="inline-flex rounded-full bg-[#FEF3C7] px-2.5 py-0.5 text-[11px] font-semibold text-[#92400E]">
            Requires Review →
          </span>
        </Link>

        {/* Card 3: Active Students */}
        <div className="bg-white border border-[#EFE4DD] rounded-2xl p-5 shadow-xs space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold uppercase tracking-wide text-[#5E504A]">
              Active Students
            </span>
            <span className="h-8 w-8 rounded-xl bg-[#F4E7E0] flex items-center justify-center text-[#9E4427]">
              <Users className="w-4 h-4" />
            </span>
          </div>
          <p className="font-serif text-2xl font-bold text-[#231915]">
            {overview.activeStudents.totalCount} Enrolled Makers
          </p>
          <p className="text-xs font-medium text-[#5E504A]">
            {overview.activeStudents.label}
          </p>
        </div>

        {/* Card 4: Upcoming 1-on-1 Sessions */}
        <div className="bg-white border border-[#EFE4DD] rounded-2xl p-5 shadow-xs space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold uppercase tracking-wide text-[#5E504A]">
              Upcoming 1-on-1 Calls
            </span>
            <span className="h-8 w-8 rounded-xl bg-[#DCE3D6] flex items-center justify-center text-[#4D5E46]">
              <Calendar className="w-4 h-4" />
            </span>
          </div>
          <p className="font-serif text-2xl font-bold text-[#231915]">
            {overview.upcomingSessionsCount} Confirmed This Week
          </p>
          <p className="text-xs font-medium text-[#4D5E46]">
            Synced China GMT+8
          </p>
        </div>
      </div>

      {/* 3. Main 2-Column Operational Workspace */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Left 7 Columns — Pending Manual Receipt Verifications */}
        <section className="xl:col-span-7 bg-white border border-[#EFE4DD] rounded-2xl p-6 shadow-xs space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-serif text-xl font-bold text-[#231915]">
                Pending Manual Receipt Verifications
              </h2>
              <p className="text-xs sm:text-sm text-[#5E504A] mt-0.5">
                Inspect Bank, JazzCash, and EasyPaisa screenshots to unlock
                patterns, courses, or live classes.
              </p>
            </div>
            <Link
              href="/admin/orders"
              className="text-xs font-semibold text-[#9E4427] hover:underline"
            >
              View All Orders →
            </Link>
          </div>

          {overview.pendingVerificationQueue.length === 0 ? (
            <div className="rounded-2xl bg-[#FAF6F2] border border-[#EFE4DD] p-8 text-center space-y-1.5">
              <p className="font-serif text-lg font-semibold text-[#231915]">
                {isLoading
                  ? "Loading live studio receipts..."
                  : "No payment receipts awaiting verification"}
              </p>
              <p className="text-xs text-[#5E504A]">
                New student bank or wallet transfers will appear here as they
                arrive.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {overview.pendingVerificationQueue.map((item) => {
                const isBusy = processingId === item.id;
                return (
                  <div
                    key={item.id}
                    className="rounded-2xl bg-[#FAF6F2] border border-[#EFE4DD] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="space-y-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-serif font-bold text-base text-[#231915]">
                          {item.studentName}
                        </span>
                        <span className="rounded-full bg-[#FEF3C7] px-2.5 py-0.5 text-[11px] font-semibold text-[#92400E]">
                          {formatChannelName(item.paymentMethod)}
                        </span>
                        <span className="font-mono text-[11px] font-semibold text-[#5E504A]">
                          Ref: {item.transactionId}
                        </span>
                      </div>

                      <p className="text-sm font-medium text-[#231915]">
                        {item.itemTitle}{" "}
                        <span className="text-xs font-normal text-[#7D6C63]">
                          ({item.tier})
                        </span>
                      </p>

                      <p className="text-xs font-semibold text-[#9E4427]">
                        PKR {item.amountPKR.toLocaleString()} / ${item.amountUSD}{" "}
                        USD
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => setInspectItem(item)}
                        className="inline-flex items-center gap-1.5 rounded-full border border-[#DFC7BA] bg-white hover:border-[#C86442] px-3 py-1.5 text-xs font-semibold text-[#231915] transition-colors"
                      >
                        <Eye className="w-3.5 h-3.5 text-[#9E4427]" />
                        Inspect Receipt
                      </button>

                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleQuickVerify(item, "approve")}
                        className="inline-flex items-center gap-1 rounded-full bg-[#4D5E46] hover:bg-[#3F4E39] disabled:opacity-60 px-3.5 py-1.5 text-xs font-semibold text-white transition-colors"
                      >
                        <Check className="w-3.5 h-3.5" />✓ Approve &amp; Unlock
                      </button>

                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleQuickVerify(item, "reject")}
                        className="inline-flex items-center gap-1 rounded-full border border-[#F5B5B5] bg-white hover:bg-[#FDE8E8] disabled:opacity-60 px-3 py-1.5 text-xs font-semibold text-[#9B1C1C] transition-colors"
                      >
                        ✕ Reject
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Right 5 Columns — Live 1-on-1 Sessions & Recent Questions */}
        <div className="xl:col-span-5 space-y-6">
          {/* Today's Live 1-on-1 Sessions (China GMT+8) */}
          <section className="bg-white border border-[#EFE4DD] rounded-2xl p-6 shadow-xs space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-serif text-xl font-bold text-[#231915]">
                Today&apos;s Live 1-on-1 Sessions (China GMT+8)
              </h2>
              <Link
                href="/admin/live-slots"
                className="text-xs font-semibold text-[#9E4427] hover:underline shrink-0"
              >
                Manage Slots
              </Link>
            </div>

            {overview.upcomingLiveSessions.length === 0 ? (
              <p className="text-sm text-[#5E504A] py-4">
                No confirmed live 1-on-1 calls scheduled right now.
              </p>
            ) : (
              <div className="space-y-3">
                {overview.upcomingLiveSessions.map((session) => (
                  <div
                    key={session.id}
                    className="rounded-2xl bg-[#FAF6F2] border border-[#EFE4DD] p-4 space-y-2.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="font-serif font-bold text-base text-[#231915]">
                          {session.topic}
                        </p>
                        <p className="text-xs text-[#5E504A]">
                          Student: <strong>{session.studentName}</strong> •{" "}
                          {session.dateStr}
                        </p>
                      </div>
                      <span className="rounded-full bg-[#DCE3D6] px-2.5 py-0.5 text-[11px] font-semibold text-[#4D5E46] shrink-0">
                        {session.platform}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 text-[11px] font-medium text-[#5E504A]">
                      <span className="inline-flex items-center gap-1 rounded-lg bg-white px-2.5 py-1 border border-[#EFE4DD]">
                        <Clock className="w-3 h-3 text-[#9E4427]" />
                        China: {session.timeSlotGMT8}
                      </span>
                      <span className="rounded-lg bg-white px-2.5 py-1 border border-[#EFE4DD]">
                        Student PKT: {session.timeSlotStudentLocal}
                      </span>
                    </div>

                    {session.meetingLink ? (
                      <a
                        href={session.meetingLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#9E4427] hover:bg-[#85381F] text-white text-xs font-semibold py-2 transition-colors"
                      >
                        <Video className="w-3.5 h-3.5" />
                        {session.platform === "Zoom"
                          ? "Join Zoom Classroom"
                          : "Start Google Meet"}
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    ) : (
                      <Link
                        href="/admin/live-slots"
                        className="w-full inline-flex items-center justify-center gap-2 rounded-full border border-[#DFC7BA] bg-white hover:border-[#C86442] text-[#9E4427] text-xs font-semibold py-2 transition-colors"
                      >
                        <Video className="w-3.5 h-3.5" />
                        Assign Meeting Link in Live Slots
                      </Link>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Recent Student Stitch Questions */}
          <section className="bg-white border border-[#EFE4DD] rounded-2xl p-6 shadow-xs space-y-3">
            <h2 className="font-serif text-lg font-bold text-[#231915] flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-[#9E4427]" />
              Recent Student Stitch Questions
            </h2>

            {overview.recentStitchQuestions.length === 0 ? (
              <p className="text-xs text-[#5E504A]">
                No unanswered stitch questions from students right now.
              </p>
            ) : (
              <div className="space-y-2.5">
                {overview.recentStitchQuestions.map((q) => (
                  <div
                    key={q.id}
                    className="rounded-xl bg-[#FAF6F2] border border-[#EFE4DD] p-3 text-xs space-y-1"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-[#231915]">
                        {q.topicTitle}
                      </span>
                      <span className="text-[#7D6C63]">{q.studentName}</span>
                    </div>
                    <p className="text-[#5E504A] leading-relaxed">
                      {q.questionOrNote}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>

      {/* Inspect Payment Receipt Lightbox Modal */}
      {inspectItem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#231915]/60 backdrop-blur-xs p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="inspect-receipt-title"
        >
          <div ref={inspectItemDialogRef} tabIndex={-1} className="outline-none w-full max-w-lg rounded-3xl bg-[#FAF6F2] border border-[#E6D6CC] shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 bg-[#F4E7E0] border-b border-[#E6D6CC]">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#9A4B30]">
                  Receipt Verification Preview
                </p>
                <h3
                  id="inspect-receipt-title"
                  className="font-serif text-xl font-bold text-[#231915]"
                >
                  {inspectItem.studentName} — {inspectItem.itemTitle}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setInspectItem(null)}
                aria-label="Close receipt inspection modal"
                className="p-1.5 rounded-full text-[#5E504A] hover:bg-[#E6D6CC]/60"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              {inspectItem.receiptImageUrl ? (
                <div className="rounded-2xl overflow-hidden border border-[#E6D6CC] bg-white p-2 flex justify-center">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={inspectItem.receiptImageUrl}
                    alt={`Receipt screenshot from ${inspectItem.studentName}`}
                    className="max-h-72 object-contain rounded-xl"
                  />
                </div>
              ) : (
                <MediaPlaceholder
                  type="image"
                  aspectClassName="aspect-[16/10]"
                  label={`Payment Receipt Screenshot (${formatChannelName(inspectItem.paymentMethod)} • ${inspectItem.transactionId})`}
                  className="rounded-2xl"
                />
              )}

              <div className="rounded-2xl bg-white border border-[#EFE4DD] p-4 grid grid-cols-2 gap-3 text-xs">
                <div>
                  <p className="text-[#7D6C63]">Transaction ID</p>
                  <p className="font-mono font-bold text-[#231915] mt-0.5">
                    {inspectItem.transactionId}
                  </p>
                </div>
                <div>
                  <p className="text-[#7D6C63]">Amount</p>
                  <p className="font-bold text-[#9E4427] mt-0.5">
                    PKR {inspectItem.amountPKR.toLocaleString()} ($
                    {inspectItem.amountUSD})
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => handleQuickVerify(inspectItem, "reject")}
                  className="rounded-full border border-[#F5B5B5] bg-white hover:bg-[#FDE8E8] px-4 py-2 text-xs font-semibold text-[#9B1C1C]"
                >
                  ✕ Reject Receipt
                </button>
                <button
                  type="button"
                  onClick={() => handleQuickVerify(inspectItem, "approve")}
                  className="rounded-full bg-[#9E4427] hover:bg-[#85381F] px-5 py-2 text-xs font-semibold text-white"
                >
                  ✓ Approve &amp; Unlock Access
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Toast Feedback */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 bg-white border border-[#DCE3D6] rounded-2xl px-4 py-3 shadow-xl flex items-center gap-3 max-w-sm"
        >
          <CheckCircle2
            className="w-5 h-5 text-[#4D5E46] shrink-0"
            aria-hidden="true"
          />
          <p className="text-xs sm:text-sm font-semibold text-[#231915]">
            {toastMessage}
          </p>
          <button
            type="button"
            onClick={() => setToastMessage(null)}
            aria-label="Close notification"
            className="p-1 text-[#5E504A] hover:text-[#231915]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
}
