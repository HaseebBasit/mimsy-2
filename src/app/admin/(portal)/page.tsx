"use client";
/* eslint-disable @next/next/no-img-element */

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Plus,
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
  const hour = new Date().getHours();
  const hello = hour < 12 ? "Morning" : hour < 18 ? "Afternoon" : "Evening";
  const waiting = overview.pendingReceiptsCount;
  const tiles = [
    { label: "Total revenue", value: formatCompactPKR(overview.revenue.totalPKR).replace("PKR", "Rs"), sub: overview.revenue.growthLabel, bg: "#B5132F", fg: "#FFFFFF", small: true },
    { label: "Pending receipts", value: String(waiting), sub: oldest ? `Oldest from ${ago(oldest.createdAt)}` : "Nothing waiting", bg: "#FFE48A", fg: "#240A12" },
    { label: "Active students", value: String(overview.activeStudents.totalCount), sub: `${overview.activeStudents.activeThisWeek} learning this week`, bg: "#FFFFFF", fg: "#240A12" },
    { label: "Upcoming calls", value: String(overview.upcomingSessionsCount), sub: nextCall ? `Next: ${nextCall.dateStr}, ${nextCall.timeSlotGMT8}` : "None booked", bg: "#BCDDF5", fg: "#240A12" },
  ];
  const chipBg = ["#FFE48A", "#BCDDF5", "#F8CDB5"];
  const dateChip = (dateStr: string) => {
    const d = new Date(dateStr);
    if (Number.isNaN(d.getTime())) return { day: dateStr, week: "" };
    return { day: String(d.getDate()), week: d.toLocaleDateString("en-GB", { weekday: "short" }) };
  };
  const cardCls = "min-w-0 rounded-[36px] p-6 xl:p-[30px] flex flex-col";
  const cardTitle = "m-serif text-[clamp(23px,2.1vw,31px)] leading-[1.15]";

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-5 px-1 pt-7 pb-6 xl:pt-11 xl:pb-[30px]">
        <h1 className="m-serif m-0 text-[clamp(36px,5.6vw,80px)] leading-[1.1] tracking-[-0.03em] text-[#B5132F]">{hello}, Mimsy.<br />{isLoading ? "Checking receipts" : waiting === 0 ? "No receipts waiting" : `${waiting} ${waiting === 1 ? "receipt" : "receipts"} waiting`}</h1>
        <div className="flex flex-wrap gap-3">
          <Link href="/admin/catalog" className="m-btn m-btn-outline m-btn-lg"><Plus className="w-4 h-4" aria-hidden="true" />Add to catalog</Link>
          <Link href="/admin/orders" className="m-btn m-btn-cocoa m-btn-lg">Verify receipts</Link>
        </div>
      </div>

      <div className="m-bento" aria-busy={isLoading}>
        {tiles.map((t) => (
          <div key={t.label} className="m-half min-w-0 rounded-[34px] p-5 xl:px-7 xl:py-6 flex flex-col gap-1.5" style={{ gridColumn: "span 3", background: t.bg, color: t.fg }}>
            <span className="text-[16px] font-bold">{t.label}</span>
            <span className="m-num" style={t.small ? { fontSize: "clamp(20px,2.5vw,36px)" } : undefined}>{isLoading ? "…" : t.value}</span>
            <span className="text-[15px] font-medium">{t.sub}</span>
          </div>
        ))}

        <section className={`${cardCls} bg-white`} style={{ gridColumn: "span 12" }}>
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4">
            <h2 className={cardTitle}>Receipts waiting</h2>
            <Link href="/admin/orders" className="m-link text-[16px]">Open orders</Link>
          </div>
          {q.length === 0 ? (
            <p className="m-0 rounded-[26px] bg-[#FDEDE2] px-6 py-6 text-[16px]">No receipts waiting. Nice and tidy.</p>
          ) : (
            <ul className="m-0 p-0 list-none">
              {q.slice(0, 6).map((item) => (
                <li key={item.id} className="flex flex-wrap items-center gap-x-5 gap-y-3 py-4 border-t-2 border-[#F6DCD0]">
                  <div className="flex-[1_1_200px] min-w-0">
                    <p className="m-0 text-[17px] font-bold">{item.studentName}</p>
                    <p className="m-0 text-[15px] font-medium">{item.itemTitle}{item.tier ? `, ${item.tier}` : ""}, {formatChannelName(item.paymentMethod)}</p>
                  </div>
                  <span className="m-serif text-[21px] whitespace-nowrap">Rs {item.amountPKR.toLocaleString()}</span>
                  <div className="flex gap-1 max-sm:w-full">
                    <button type="button" onClick={() => setInspectItem(item)} aria-label={`View receipt from ${item.studentName}`} className="m-btn hover:bg-[#FDEDE2] !px-4 !text-[16px]">View</button>
                    <button type="button" disabled={processingId === item.id} onClick={() => void handleQuickVerify(item, "approve")} aria-label={`Approve ${item.itemTitle} for ${item.studentName}`} className="m-btn m-btn-clay max-sm:flex-1 disabled:opacity-50">{processingId === item.id ? "Approving..." : "Approve"}</button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className={`${cardCls} bg-white`} style={{ gridColumn: "span 6" }}>
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4">
            <h2 className={cardTitle}>Next live calls</h2>
            <Link href="/admin/live-slots" className="m-link text-[16px]">All slots</Link>
          </div>
          {overview.upcomingLiveSessions.length === 0 ? (
            <p className="m-0 rounded-[26px] bg-[#FDEDE2] px-6 py-6 text-[16px]">No calls booked yet.</p>
          ) : (
            <ul className="m-0 p-0 list-none">
              {overview.upcomingLiveSessions.slice(0, 4).map((sess, i) => {
                const chip = dateChip(sess.dateStr);
                return (
                  <li key={sess.id} className="flex items-center gap-4 py-4 border-t-2 border-[#F6DCD0]">
                    <span className="w-16 min-h-[64px] px-1 flex-none rounded-[20px] flex flex-col items-center justify-center text-center" style={{ background: chipBg[i % 3] }}>
                      <span className={chip.week ? "m-serif text-[25px] leading-none" : "text-[14px] font-bold leading-tight"}>{chip.day}</span>
                      {chip.week && <span className="mt-1 text-[14px] font-bold">{chip.week}</span>}
                    </span>
                    <div className="flex-1 min-w-0">
                      <p className="m-0 text-[17px] font-bold truncate">{sess.studentName}</p>
                      <p className="m-0 text-[15px] font-medium">{sess.timeSlotGMT8} China time, {sess.platform}</p>
                    </div>
                    {sess.meetingLink ? <a href={sess.meetingLink} target="_blank" rel="noopener noreferrer" className={`m-btn ${i === 0 ? "m-btn-cocoa" : "bg-[#FDEDE2] hover:bg-[#F8CDB5]"}`}>Start</a> : <Link href="/admin/live-slots" className="m-btn bg-[#FDEDE2] hover:bg-[#F8CDB5]">Add link</Link>}
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <section className={`${cardCls} bg-[#BCDDF5] gap-3`} style={{ gridColumn: "span 6" }}>
          <div className="flex flex-wrap items-center justify-between gap-3 pb-1">
            <h2 className={cardTitle}>New stitch questions</h2>
            {overview.recentStitchQuestions.length > 0 && <Link href="/admin/student-progress" className="m-link text-[16px]">Open inbox</Link>}
          </div>
          {overview.recentStitchQuestions.length === 0 ? (
            <p className="m-0 rounded-[24px_24px_24px_6px] bg-white px-5 py-4 text-[17px] font-medium">No new questions.</p>
          ) : (
            <ul className="m-0 p-0 list-none flex flex-col gap-4">
              {overview.recentStitchQuestions.slice(0, 3).map((qq) => (
                <li key={qq.id} className="flex flex-col gap-2.5">
                  <p className="m-0 rounded-[24px_24px_24px_6px] bg-white px-5 py-3.5 text-[17px] font-medium leading-[1.4]">{qq.questionOrNote}</p>
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-[15px] font-semibold">{qq.studentName}, {qq.topicTitle}, {ago(qq.createdAt)}</span>
                    <Link href="/admin/student-progress" className="m-btn m-btn-cocoa m-btn-sm">Reply</Link>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      {/* Inspect Payment Receipt Lightbox Modal */}
      {inspectItem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#240A12]/60 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="inspect-receipt-title"
        >
          <div ref={inspectItemDialogRef} tabIndex={-1} className="m-reveal outline-none w-full max-w-lg rounded-[30px] bg-white shadow-[0_30px_80px_rgba(36,10,18,.35)] overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 bg-[#FDEDE2] border-b border-[#F2DACD]">
              <div>
                <p className="text-[13px] font-semibold text-[#B5132F]">
                  Receipt Verification Preview
                </p>
                <h3
                  id="inspect-receipt-title"
                  className="m-serif text-[21px] leading-[1.2] text-[#240A12]"
                >
                  {inspectItem.studentName} — {inspectItem.itemTitle}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setInspectItem(null)}
                aria-label="Close receipt inspection modal"
                className="p-1.5 rounded-full text-[#6B474F] hover:bg-[#F2DACD]/60"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              {inspectItem.receiptImageUrl ? (
                <div className="rounded-[30px] overflow-hidden border border-[#F2DACD] bg-white p-2 flex justify-center">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={inspectItem.receiptImageUrl}
                    alt={`Receipt screenshot from ${inspectItem.studentName}`}
                    className="max-h-72 object-contain rounded-[20px]"
                  />
                </div>
              ) : (
                <MediaPlaceholder
                  type="image"
                  aspectClassName="aspect-[16/10]"
                  label={`Payment Receipt Screenshot (${formatChannelName(inspectItem.paymentMethod)} • ${inspectItem.transactionId})`}
                  className="rounded-[30px]"
                />
              )}

              <div className="rounded-[30px] bg-white border border-[#F2DACD] p-4 grid grid-cols-2 gap-3 text-[15px]">
                <div>
                  <p className="text-[#6B474F]">Transaction ID</p>
                  <p className="font-semibold text-[#240A12] mt-0.5">
                    {inspectItem.transactionId}
                  </p>
                </div>
                <div>
                  <p className="text-[#6B474F]">Amount</p>
                  <p className="font-semibold text-[#B5132F] mt-0.5">
                    PKR {inspectItem.amountPKR.toLocaleString()} ($
                    {inspectItem.amountUSD})
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => handleQuickVerify(inspectItem, "reject")}
                  className="m-btn m-btn-outline m-btn-sm"
                >
                  Reject receipt
                </button>
                <button
                  type="button"
                  onClick={() => handleQuickVerify(inspectItem, "approve")}
                  className="m-btn m-btn-clay m-btn-sm"
                >
                  Approve and unlock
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
          className="fixed bottom-5 right-5 z-50 bg-white border border-[#D5EEDC] rounded-[30px] px-4 py-3 shadow-xl flex items-center gap-3 max-w-sm"
        >
          <CheckCircle2
            className="w-5 h-5 text-[#1D5B3F] shrink-0"
            aria-hidden="true"
          />
          <p className="text-xs sm:text-sm font-semibold text-[#240A12]">
            {toastMessage}
          </p>
          <button
            type="button"
            onClick={() => setToastMessage(null)}
            aria-label="Close notification"
            className="p-1 text-[#6B474F] hover:text-[#240A12]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
}
