"use client";
/* eslint-disable @next/next/no-img-element */

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Calendar,
  Check,
  CheckCircle2,
  DollarSign,
  Eye,
  MessageSquare,
  Plus,
  Receipt,
  Users,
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

  const q = overview.pendingVerificationQueue;
  const oldest = q.length > 0 ? q[q.length - 1] : null;
  const nextCall = overview.upcomingLiveSessions[0];
  const ago = (iso: string) => {
    const mins = Math.max(1, Math.round((Date.now() - new Date(iso).getTime()) / 60000));
    if (mins < 60) return `${mins} min ago`;
    if (mins < 1440) return `${Math.round(mins / 60)} hours ago`;
    return new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short" });
  };
  const ITEM_IMG: Record<string, string> = { course: "/design/cardigan.jpg", pattern: "/design/rabbit.jpg", live_session: "/design/hands.jpg" };
  const tiles = [
    { label: "Revenue", value: formatCompactPKR(overview.revenue.totalPKR).replace("PKR", "Rs"), sub: overview.revenue.growthLabel, Icon: DollarSign, cls: "bg-[#3A241D] text-white", sub2: "text-white", doily: true },
    { label: "Pending receipts", value: String(overview.pendingReceiptsCount), sub: oldest ? `Oldest from ${ago(oldest.createdAt)}` : "Nothing waiting", Icon: Receipt, cls: "bg-[#B54E30] text-white", sub2: "text-white", doily: true },
    { label: "Active students", value: String(overview.activeStudents.totalCount), sub: `${overview.activeStudents.activeThisWeek} learning this week`, Icon: Users, cls: "bg-white border border-[#EADCD2]", sub2: "text-[#6E5B53]", doily: false },
    { label: "Upcoming calls", value: String(overview.upcomingSessionsCount), sub: nextCall ? `Next: ${nextCall.dateStr}, ${nextCall.timeSlotGMT8}` : "None booked", Icon: Calendar, cls: "bg-white border border-[#EADCD2]", sub2: "text-[#6E5B53]", doily: false },
  ];

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="m-h2">Overview</h1>
        <div className="flex flex-wrap gap-3">
          <Link href="/admin/catalog" className="m-btn m-btn-outline"><Plus className="w-4 h-4" aria-hidden="true" />Add to catalog</Link>
          <Link href="/admin/orders" className="m-btn m-btn-clay">Verify receipts</Link>
        </div>
      </div>

      <div className="flex flex-wrap gap-4" aria-busy={isLoading}>
        {tiles.map((t) => (
          <div key={t.label} className={`relative overflow-hidden flex-[1_1_200px] min-w-0 rounded-lg p-[22px] flex flex-col gap-1.5 ${t.cls}`}>
            {t.doily && <img src="/design/doily-peach.svg" alt="" aria-hidden="true" className="m-spin absolute max-w-none pointer-events-none w-[260px] right-[-110px] bottom-[-130px] opacity-30" />}
            <div className="relative flex items-center justify-between gap-3">
              <span className="text-[15px] font-semibold">{t.label}</span>
              <span className={`w-10 h-10 rounded-full flex items-center justify-center ${t.doily ? "bg-white/20" : "bg-[#FBF4EE] text-[#B54E30]"}`}><t.Icon className="w-5 h-5" aria-hidden="true" /></span>
            </div>
            <span className="relative m-serif text-[38px] leading-[1.25] whitespace-nowrap">{isLoading ? "…" : t.value}</span>
            <span className={`relative text-[14px] ${t.sub2}`}>{t.sub}</span>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap gap-6 items-start">
        <section className="flex-[1.5_1_520px] min-w-0 bg-white border border-[#EADCD2] rounded-[10px] p-[clamp(20px,2.4vw,28px)] flex flex-col gap-4">
          <div className="flex items-center justify-between gap-3">
            <h2 className="m-h3">Receipts waiting</h2>
            <Link href="/admin/orders" className="text-[15px] font-semibold text-[#B54E30]">Open orders</Link>
          </div>
          {q.length === 0 ? (
            <p className="m-0 rounded-lg bg-[#FBF4EE] px-5 py-6 text-[15px] text-[#6E5B53]">No receipts waiting. Nice and tidy.</p>
          ) : (
            <ul className="m-0 p-0 list-none flex flex-col">
              {q.slice(0, 6).map((item) => (
                <li key={item.id} className="flex flex-wrap items-center gap-4 py-4 border-b-2 border-dashed border-[#EADCD2] last:border-b-0">
                  <img src={ITEM_IMG[item.itemType] || "/design/shell.jpg"} alt="" className="w-14 h-14 rounded-md object-cover flex-none" />
                  <div className="flex-[1_1_200px] min-w-0">
                    <p className="m-0 text-[16px] font-semibold">{item.studentName}</p>
                    <p className="m-0 text-[14px] text-[#6E5B53]">{item.itemTitle}{item.tier ? `, ${item.tier}` : ""}</p>
                  </div>
                  <span className="text-[14px] text-[#6E5B53]">{formatChannelName(item.paymentMethod)}</span>
                  <span className="text-[16px] font-semibold whitespace-nowrap">Rs {item.amountPKR.toLocaleString()}</span>
                  <div className="flex gap-2">
                    <button type="button" onClick={() => setInspectItem(item)} className="m-btn m-btn-clay m-btn-sm"><Eye className="w-4 h-4" aria-hidden="true" />Review</button>
                    <button type="button" disabled={processingId === item.id} onClick={() => void handleQuickVerify(item, "approve")} aria-label={`Approve ${item.itemTitle}`} className="w-10 h-10 rounded border border-[#EADCD2] flex items-center justify-center text-[#4E6248] disabled:opacity-50"><Check className="w-5 h-5" aria-hidden="true" /></button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <div className="flex-[1_1_360px] min-w-0 flex flex-col gap-6">
          <section className="relative overflow-hidden rounded-[10px] bg-[#3A241D] p-[clamp(20px,2.4vw,28px)] flex flex-col gap-4 text-white">
            <img src="/design/doily-peach.svg" alt="" aria-hidden="true" className="m-spin absolute max-w-none pointer-events-none w-[420px] right-[-180px] top-[-200px] opacity-[.16]" />
            <div className="relative flex items-center justify-between gap-3">
              <h2 className="m-h3 !text-white">Next live calls</h2>
              <Link href="/admin/live-slots" className="text-[15px] font-semibold text-[#F8CDB5]">All slots</Link>
            </div>
            {overview.upcomingLiveSessions.length === 0 ? (
              <p className="relative m-0 text-[15px] text-[#EADCD2]">No calls booked yet.</p>
            ) : (
              <ul className="relative m-0 p-0 list-none flex flex-col gap-3">
                {overview.upcomingLiveSessions.slice(0, 4).map((sess) => (
                  <li key={sess.id} className="flex items-center gap-4 rounded-lg bg-white/10 p-3">
                    <span className="w-14 flex-none rounded bg-white text-[#261A17] text-center py-1.5 text-[13px] font-semibold leading-tight">{sess.dateStr}</span>
                    <div className="flex-1 min-w-0">
                      <p className="m-0 text-[16px] font-semibold truncate">{sess.studentName}</p>
                      <p className="m-0 text-[14px] text-[#EADCD2]">{sess.timeSlotGMT8}, {sess.platform}</p>
                    </div>
                    {sess.meetingLink ? <a href={sess.meetingLink} target="_blank" rel="noopener noreferrer" className="m-btn m-btn-peach m-btn-sm">Start</a> : <Link href="/admin/live-slots" className="m-btn m-btn-peach m-btn-sm">Add link</Link>}
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="bg-white border border-[#EADCD2] rounded-[10px] p-[clamp(20px,2.4vw,28px)] flex flex-col gap-4">
            <div className="flex items-center justify-between gap-3">
              <h2 className="m-h3">New stitch questions</h2>
              <Link href="/admin/student-progress" className="text-[15px] font-semibold text-[#B54E30]">Open inbox</Link>
            </div>
            {overview.recentStitchQuestions.length === 0 ? (
              <p className="m-0 text-[15px] text-[#6E5B53]">No new questions.</p>
            ) : (
              <ul className="m-0 p-0 list-none flex flex-col gap-4">
                {overview.recentStitchQuestions.slice(0, 3).map((qq) => (
                  <li key={qq.id} className="flex gap-3">
                    <span className="w-10 h-10 rounded-full bg-[#3A241D] text-white text-[13px] font-semibold flex items-center justify-center flex-none">{qq.studentName.split(" ").map((w) => w[0]).slice(0, 2).join("")}</span>
                    <div className="flex-1 min-w-0 flex flex-col gap-1">
                      <p className="m-0 text-[15px]"><span className="font-semibold">{qq.studentName}</span> <span className="text-[#6E5B53]">{qq.topicTitle}</span></p>
                      <p className="m-0 text-[15px] leading-[1.5]">{qq.questionOrNote}</p>
                      <div className="flex items-center justify-between gap-3">
                        <span className="text-[13px] text-[#6E5B53]">{ago(qq.createdAt)}</span>
                        <Link href="/admin/student-progress" className="m-btn m-btn-clay m-btn-sm"><MessageSquare className="w-4 h-4" aria-hidden="true" />Reply</Link>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>

      {/* Inspect Payment Receipt Lightbox Modal */}
      {inspectItem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#261A17]/60 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="inspect-receipt-title"
        >
          <div ref={inspectItemDialogRef} tabIndex={-1} className="m-reveal outline-none w-full max-w-lg rounded-[10px] bg-white shadow-[0_30px_80px_rgba(38,26,23,.35)] overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 bg-[#FBF4EE] border-b border-[#E6D6CC]">
              <div>
                <p className="text-[11px] font-semibold text-[#9A4B30]">
                  Receipt Verification Preview
                </p>
                <h3
                  id="inspect-receipt-title"
                  className="m-serif text-[22px] leading-[1.25] text-[#261A17]"
                >
                  {inspectItem.studentName} — {inspectItem.itemTitle}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setInspectItem(null)}
                aria-label="Close receipt inspection modal"
                className="p-1.5 rounded-full text-[#6E5B53] hover:bg-[#E6D6CC]/60"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              {inspectItem.receiptImageUrl ? (
                <div className="rounded-[10px] overflow-hidden border border-[#E6D6CC] bg-white p-2 flex justify-center">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={inspectItem.receiptImageUrl}
                    alt={`Receipt screenshot from ${inspectItem.studentName}`}
                    className="max-h-72 object-contain rounded-md"
                  />
                </div>
              ) : (
                <MediaPlaceholder
                  type="image"
                  aspectClassName="aspect-[16/10]"
                  label={`Payment Receipt Screenshot (${formatChannelName(inspectItem.paymentMethod)} • ${inspectItem.transactionId})`}
                  className="rounded-[10px]"
                />
              )}

              <div className="rounded-[10px] bg-white border border-[#EADCD2] p-4 grid grid-cols-2 gap-3 text-xs">
                <div>
                  <p className="text-[#7D6C63]">Transaction ID</p>
                  <p className="font-mono font-semibold text-[#261A17] mt-0.5">
                    {inspectItem.transactionId}
                  </p>
                </div>
                <div>
                  <p className="text-[#7D6C63]">Amount</p>
                  <p className="font-semibold text-[#B54E30] mt-0.5">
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
                  className="rounded-full bg-[#B54E30] hover:bg-[#7E3118] px-5 py-2 text-xs font-semibold text-white"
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
          className="fixed bottom-5 right-5 z-50 bg-white border border-[#E5EDE1] rounded-[10px] px-4 py-3 shadow-xl flex items-center gap-3 max-w-sm"
        >
          <CheckCircle2
            className="w-5 h-5 text-[#4E6248] shrink-0"
            aria-hidden="true"
          />
          <p className="text-xs sm:text-sm font-semibold text-[#261A17]">
            {toastMessage}
          </p>
          <button
            type="button"
            onClick={() => setToastMessage(null)}
            aria-label="Close notification"
            className="p-1 text-[#6E5B53] hover:text-[#261A17]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
}
