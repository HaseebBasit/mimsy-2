"use client";
/* eslint-disable @next/next/no-img-element */

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Check,
  CheckCircle2,
  Download,
  Eye,
  Search,
  X,
  ZoomIn,
} from "lucide-react";
import { MediaPlaceholder } from "@/components/MediaPlaceholder";
import { type AdminOrderLedgerItem } from "@/data/adminOrders";
import {
  fetchAdminOrdersApi,
  fetchAdminOrdersCsvApi,
  verifyAdminOrderLedgerApi,
} from "@/lib/api";
import { useDialogA11y } from "@/lib/useDialogA11y";

type OrderTab = "all" | "pending" | "approved" | "rejected";

function escapeCsvCell(value: string | number): string {
  const str = String(value ?? "");
  if (/[",\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export default function AdminOrdersLedgerPage() {
  const inspectorRef = useRef<HTMLDivElement | null>(null);

  const [orders, setOrders] = useState<AdminOrderLedgerItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<OrderTab>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [dateRange, setDateRange] = useState<"30d" | "all">("30d");

  const [selectedPendingId, setSelectedPendingId] = useState<string | null>(
    null
  );
  const [adminNoteDraft, setAdminNoteDraft] = useState("");
  const [zoomedReceipt, setZoomedReceipt] =
    useState<AdminOrderLedgerItem | null>(null);
  const zoomedReceiptDialogRef = useDialogA11y<HTMLDivElement>(Boolean(zoomedReceipt), () =>
    setZoomedReceipt(null)
  );
  const [detailModalItem, setDetailModalItem] =
    useState<AdminOrderLedgerItem | null>(null);
  const detailModalItemDialogRef = useDialogA11y<HTMLDivElement>(Boolean(detailModalItem), () =>
    setDetailModalItem(null)
  );

  const [isVerifying, setIsVerifying] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetchAdminOrdersApi({ range: dateRange })
      .then((res) => {
        if (!active) return;
        if (res.source === "api") {
          setOrders(res.orders);
          window.dispatchEvent(
            new CustomEvent("mimsy-admin-pending-updated", {
              detail: res.counts.pending,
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
  }, [dateRange]);

  const counts = useMemo(() => {
    return {
      all: orders.length,
      pending: orders.filter((o) => o.status === "pending").length,
      approved: orders.filter((o) => o.status === "approved").length,
      rejected: orders.filter((o) => o.status === "rejected").length,
    };
  }, [orders]);

  const filteredOrders = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return orders.filter((item) => {
      const matchesTab =
        activeTab === "all"
          ? true
          : activeTab === "pending"
            ? item.status === "pending"
            : activeTab === "approved"
              ? item.status === "approved"
              : item.status === "rejected";

      if (!matchesTab) return false;
      if (!q) return true;

      return (
        item.orderCode.toLowerCase().includes(q) ||
        item.studentName.toLowerCase().includes(q) ||
        item.studentEmail.toLowerCase().includes(q) ||
        item.itemTitle.toLowerCase().includes(q) ||
        item.transactionId.toLowerCase().includes(q)
      );
    });
  }, [orders, activeTab, searchQuery]);

  const pendingOrders = useMemo(
    () => orders.filter((o) => o.status === "pending"),
    [orders]
  );

  const inspectedOrder = useMemo(() => {
    if (selectedPendingId) {
      const matched = pendingOrders.find((o) => o.id === selectedPendingId);
      if (matched) return matched;
    }
    return pendingOrders[0] || null;
  }, [pendingOrders, selectedPendingId]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((curr) => (curr === msg ? null : curr));
    }, 3000);
  };

  const handleSelectForInspection = (item: AdminOrderLedgerItem) => {
    setSelectedPendingId(item.id);
    setAdminNoteDraft(item.adminNote || "");
    inspectorRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleVerifyAction = async (action: "approve" | "reject") => {
    if (!inspectedOrder) return;
    if (action === "reject" && !adminNoteDraft.trim()) {
      showToast(
        "Please enter a brief note explaining why the receipt is rejected."
      );
      return;
    }

    setIsVerifying(true);
    const noteText =
      adminNoteDraft.trim() ||
      (action === "approve"
        ? "Verified and unlocked by Mimsy."
        : "Screenshot unclear or Transaction ID not matched — please re-upload.");

    const res = await verifyAdminOrderLedgerApi(inspectedOrder.id, {
      action,
      adminNote: noteText,
    });
    setIsVerifying(false);

    if (!res.ok) {
      showToast(res.error || "Could not update order status.");
      return;
    }

    const updatedOrders = orders.map((item) =>
      item.id === inspectedOrder.id
        ? {
            ...item,
            status:
              action === "approve"
                ? ("approved" as const)
                : ("rejected" as const),
            adminNote: noteText,
          }
        : item
    );

    const remainingPending = updatedOrders.filter((o) => o.status === "pending");
    const nextPendingCount =
      typeof res.pendingManualReceipts === "number"
        ? res.pendingManualReceipts
        : remainingPending.length;

    setOrders(updatedOrders);
    setSelectedPendingId(remainingPending[0]?.id || null);
    setAdminNoteDraft("");

    window.dispatchEvent(
      new CustomEvent("mimsy-admin-pending-updated", {
        detail: nextPendingCount,
      })
    );

    showToast(
      action === "approve"
        ? `Approved ${inspectedOrder.orderCode} & unlocked access for ${inspectedOrder.studentName}!`
        : `Rejected ${inspectedOrder.orderCode} with student note.`
    );
  };

  const handleExportCsv = async () => {
    const apiRes = await fetchAdminOrdersCsvApi({
      status: activeTab,
      search: searchQuery,
      range: dateRange,
    });

    let csvText = "";
    if (apiRes.source === "api") {
      csvText = apiRes.csvText;
    } else {
      const header = [
        "Order ID",
        "Date",
        "Student Name",
        "Email",
        "Item & Tier",
        "Method",
        "Amount USD",
        "Amount PKR",
        "Transaction ID",
        "Status",
      ].join(",");
      const rows = filteredOrders.map((item) =>
        [
          item.orderCode,
          new Date(item.createdAt).toISOString().slice(0, 10),
          item.studentName,
          item.studentEmail,
          `${item.itemTitle} (${item.tier})`,
          item.paymentMethod,
          item.amountUSD.toFixed(2),
          item.amountPKR,
          item.transactionId,
          item.status,
        ]
          .map(escapeCsvCell)
          .join(",")
      );
      csvText = [header, ...rows].join("\n");
    }

    const blob = new Blob([csvText], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "mimsy-orders-ledger.csv";
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    showToast("Exported Orders Ledger CSV!");
  };

  const pendingTotal = pendingOrders.reduce((sum, o) => sum + (Number(o.amountPKR) || 0), 0);
  const initials = (n: string) => n.split(/\s+/).map((w) => w[0]).slice(0, 2).join("").toUpperCase();
  const statusCls = (st: AdminOrderLedgerItem["status"]) =>
    st === "approved" ? "bg-[#E5EDE1] text-[#4E6248]" : st === "pending" ? "bg-[#FBF4EE] text-[#7E3118]" : "bg-[#FBE9E4] text-[#8A2E17]";
  const field = "min-h-[48px] rounded border border-[#CDB8AC] bg-white px-4 text-base focus:border-[#B54E30] focus-visible:outline-none";
  const tiles = [
    { label: "Waiting for you", n: counts.pending, sub: `Rs ${pendingTotal.toLocaleString()} in total`, Icon: Eye, dark: true, tab: "pending" as OrderTab },
    { label: "Approved", n: counts.approved, sub: dateRange === "30d" ? "Last 30 days" : "All time", Icon: CheckCircle2, dark: false, tab: "approved" as OrderTab },
    { label: "Rejected", n: counts.rejected, sub: dateRange === "30d" ? "Last 30 days" : "All time", Icon: X, dark: false, tab: "rejected" as OrderTab },
  ];

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="m-h2">Orders</h1>
        <p className="m-0 mt-1 text-base text-[#6E5B53]">{counts.pending === 0 ? "No receipts are waiting." : `${counts.pending} ${counts.pending === 1 ? "receipt is" : "receipts are"} waiting for you.`}</p>
      </div>

      <div className="flex flex-wrap gap-4" aria-busy={isLoading}>
        {tiles.map((t) => (
          <button key={t.label} type="button" onClick={() => setActiveTab(t.tab)} aria-pressed={activeTab === t.tab}
            className={`m-lift relative overflow-hidden flex-[1_1_200px] min-w-0 rounded-lg p-[22px] flex flex-col gap-1.5 text-left ${t.dark ? "bg-[#3A241D] text-white" : "bg-white border border-[#EADCD2]"} ${activeTab === t.tab ? "ring-2 ring-[#B54E30] ring-offset-2" : ""}`}>
            {t.dark && <img src="/design/doily-peach.svg" alt="" aria-hidden="true" className="m-spin absolute max-w-none pointer-events-none w-[260px] right-[-110px] bottom-[-130px] opacity-30" />}
            <span className="relative flex items-center justify-between gap-3 text-[15px] font-semibold">{t.label}<t.Icon className={`w-5 h-5 ${t.dark ? "text-[#F8CDB5]" : "text-[#B54E30]"}`} aria-hidden="true" /></span>
            <span className="relative m-serif text-[38px] leading-[1.25]">{isLoading ? "…" : t.n}</span>
            <span className={`relative text-[14px] ${t.dark ? "text-[#EADCD2]" : "text-[#6E5B53]"}`}>{t.sub}</span>
          </button>
        ))}
      </div>

      {pendingOrders.length > 0 && inspectedOrder && (
        <div ref={inspectorRef} className="flex flex-wrap gap-6 items-start scroll-mt-24">
          <section className="flex-[0_1_300px] min-w-[260px] flex flex-col gap-3">
            <h2 className="m-h3">To verify</h2>
            {pendingOrders.map((o) => {
              const on = o.id === inspectedOrder.id;
              return (
                <button key={o.id} type="button" aria-pressed={on} onClick={() => handleSelectForInspection(o)}
                  className={`flex items-center gap-3 rounded-lg p-4 text-left border ${on ? "bg-[#FBF4EE] border-[#B54E30]" : "bg-white border-[#EADCD2]"}`}>
                  <span className="w-10 h-10 rounded-full bg-[#3A241D] text-white text-[13px] font-semibold flex items-center justify-center flex-none">{initials(o.studentName)}</span>
                  <span className="min-w-0">
                    <span className="block text-[16px] font-semibold truncate">{o.studentName}</span>
                    <span className="block text-[14px] text-[#6E5B53] truncate">{o.itemTitle}</span>
                    <span className="block text-[14px] text-[#6E5B53]">{o.paymentMethod}, Rs {o.amountPKR.toLocaleString()}</span>
                  </span>
                </button>
              );
            })}
          </section>

          <section className="flex-[1_1_340px] min-w-0 flex flex-col gap-3">
            <div className="flex items-center justify-between gap-3">
              <h2 className="m-h3">Receipt</h2>
              <button type="button" onClick={() => setZoomedReceipt(inspectedOrder)} aria-label="Zoom in" className="w-11 h-11 rounded bg-white border border-[#EADCD2] flex items-center justify-center"><ZoomIn className="w-5 h-5" aria-hidden="true" /></button>
            </div>
            <button type="button" onClick={() => setZoomedReceipt(inspectedOrder)} className="block w-full aspect-[3/4] max-h-[520px] rounded-[10px] bg-[#FBF4EE] overflow-hidden border border-[#EADCD2]">
              {inspectedOrder.receiptImageUrl ? (
                <img src={inspectedOrder.receiptImageUrl} alt={`Receipt from ${inspectedOrder.studentName}`} className="w-full h-full object-contain" />
              ) : (
                <span className="flex h-full flex-col items-center justify-center gap-2 p-6 text-center text-[15px] text-[#6E5B53]"><Eye className="w-8 h-8 text-[#B54E30]" aria-hidden="true" />No screenshot was uploaded. Match the Transaction ID instead.</span>
              )}
            </button>
          </section>

          <section className="flex-[1_1_340px] min-w-0 bg-white border border-[#EADCD2] rounded-[10px] p-6 flex flex-col gap-4">
            <h2 className="m-h3">Match the details</h2>
            <dl className="m-0 flex flex-col">
              {[
                ["Student", inspectedOrder.studentName],
                ["Email", inspectedOrder.studentEmail],
                ["Item", `${inspectedOrder.itemTitle}${inspectedOrder.tier ? `, ${inspectedOrder.tier}` : ""}`],
                ["Amount due", `Rs ${inspectedOrder.amountPKR.toLocaleString()} / $${inspectedOrder.amountUSD.toFixed(2)}`],
                ["Method", inspectedOrder.paymentMethod],
                ["Transaction ID", inspectedOrder.transactionId || "Not given"],
                ["Sent", new Date(inspectedOrder.createdAt).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" })],
              ].map(([k, v]) => (
                <div key={k} className="flex justify-between gap-4 py-2.5 border-b-2 border-dashed border-[#EADCD2] last:border-b-0">
                  <dt className="text-[15px] text-[#6E5B53]">{k}</dt><dd className="m-0 text-[15px] font-semibold text-right break-all">{v}</dd>
                </div>
              ))}
            </dl>
            <label htmlFor="order-note" className="text-[15px] font-semibold">Note to the student</label>
            <textarea id="order-note" rows={3} value={adminNoteDraft} onChange={(e) => setAdminNoteDraft(e.target.value)} placeholder="Needed if you reject the receipt" className={`${field} py-3`} />
            <div className="flex flex-wrap gap-3">
              <button type="button" disabled={isVerifying} onClick={() => void handleVerifyAction("approve")} className="m-btn m-btn-clay disabled:opacity-60"><Check className="w-4 h-4" aria-hidden="true" />Approve and unlock</button>
              <button type="button" disabled={isVerifying} onClick={() => void handleVerifyAction("reject")} className="m-btn m-btn-outline disabled:opacity-60">Reject receipt</button>
            </div>
            <p className="m-0 text-[14px] text-[#6E5B53]">The student is told either way. If you reject it, add a reason.</p>
          </section>
        </div>
      )}

      <section className="flex flex-col gap-4">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 className="m-h3">Transactions</h2>
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex gap-1 rounded-full bg-[#FBF4EE] p-1">
              {(["all", "pending", "approved", "rejected"] as OrderTab[]).map((t) => (
                <button key={t} type="button" aria-pressed={activeTab === t} onClick={() => setActiveTab(t)} className={`min-h-[40px] px-4 rounded-full text-[14px] font-semibold capitalize ${activeTab === t ? "bg-[#B54E30] text-white" : "text-[#261A17]"}`}>{t} ({counts[t]})</button>
              ))}
            </div>
            <select value={dateRange} onChange={(e) => setDateRange(e.target.value as "30d" | "all")} aria-label="Date range" className={field}>
              <option value="30d">Last 30 days</option>
              <option value="all">All time</option>
            </select>
            <label className="relative">
              <span className="sr-only">Search orders</span>
              <Search className="w-5 h-5 text-[#6E5B53] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
              <input type="search" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder="Name, item or ID" className={`${field} pl-10 w-[220px]`} />
            </label>
            <button type="button" onClick={() => void handleExportCsv()} className="m-btn m-btn-outline"><Download className="w-4 h-4" aria-hidden="true" />Export</button>
          </div>
        </div>
        <div className="overflow-x-auto rounded-lg border border-[#EADCD2] bg-white">
          <table className="w-full min-w-[720px] border-collapse text-left text-[15px]">
            <thead><tr className="bg-[#FBF4EE]">{["Date", "Student", "Method", "Amount", "Status", ""].map((h, i) => (<th key={i} scope="col" className="px-4 py-3 font-semibold">{h}</th>))}</tr></thead>
            <tbody>
              {filteredOrders.length === 0 ? (
                <tr><td colSpan={6} className="px-4 py-8 text-center text-[#6E5B53]">{isLoading ? "Loading orders..." : "No orders match."}</td></tr>
              ) : filteredOrders.map((o) => (
                <tr key={o.id} className="border-t border-dashed border-[#EADCD2]">
                  <td className="px-4 py-3 whitespace-nowrap">{new Date(o.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}</td>
                  <td className="px-4 py-3"><span className="block font-semibold">{o.studentName}</span><span className="block text-[14px] text-[#6E5B53]">{o.itemTitle}</span></td>
                  <td className="px-4 py-3">{o.paymentMethod}</td>
                  <td className="px-4 py-3 whitespace-nowrap">Rs {o.amountPKR.toLocaleString()}</td>
                  <td className="px-4 py-3"><span className={`m-tag ${statusCls(o.status)}`}>{o.status.charAt(0).toUpperCase() + o.status.slice(1)}</span></td>
                  <td className="px-4 py-3 text-right"><button type="button" onClick={() => (o.status === "pending" ? handleSelectForInspection(o) : setDetailModalItem(o))} className="font-semibold text-[#B54E30] underline underline-offset-4">{o.status === "pending" ? "Review" : "Details"}</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Enlarged Receipt Image Lightbox */}
      {zoomedReceipt && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#261A17]/65 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div ref={zoomedReceiptDialogRef} tabIndex={-1} className="m-reveal outline-none w-full max-w-2xl rounded-[10px] bg-white shadow-[0_30px_80px_rgba(38,26,23,.35)] overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 bg-[#FBF4EE] border-b border-[#E6D6CC]">
              <h3 className="m-serif text-[22px] leading-[1.25] text-[#261A17]">
                {zoomedReceipt.orderCode} — Uploaded Transfer Screenshot
              </h3>
              <button
                type="button"
                onClick={() => setZoomedReceipt(null)}
                className="p-1.5 rounded-full text-[#6E5B53] hover:bg-[#E6D6CC]/60"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6">
              {zoomedReceipt.receiptImageUrl ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={zoomedReceipt.receiptImageUrl}
                  alt={`Enlarged receipt from ${zoomedReceipt.studentName}`}
                  className="max-h-[70vh] mx-auto rounded-[10px] border border-[#E6D6CC] object-contain"
                />
              ) : (
                <MediaPlaceholder
                  type="image"
                  aspectClassName="aspect-[16/10]"
                  label={`Transfer Screenshot • ${zoomedReceipt.paymentMethod} • Ref ${zoomedReceipt.transactionId}`}
                  className="rounded-[10px]"
                />
              )}
            </div>
          </div>
        </div>
      )}

      {/* Order Details Modal */}
      {detailModalItem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#261A17]/55 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div ref={detailModalItemDialogRef} tabIndex={-1} className="m-reveal outline-none w-full max-w-md rounded-[10px] bg-white shadow-[0_30px_80px_rgba(38,26,23,.35)] overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 bg-[#FBF4EE] border-b border-[#E6D6CC]">
              <div>
                <p className="text-[11px] font-semibold text-[#9A4B30]">
                  {detailModalItem.orderCode}
                </p>
                <h3 className="m-serif text-[22px] leading-[1.25] text-[#261A17]">
                  {detailModalItem.itemTitle}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setDetailModalItem(null)}
                className="p-1.5 rounded-full text-[#6E5B53] hover:bg-[#E6D6CC]/60"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 space-y-2.5 text-xs sm:text-sm">
              <p>
                <span className="text-[#7D6C63]">Student:</span>{" "}
                <strong>{detailModalItem.studentName}</strong>
              </p>
              <p>
                <span className="text-[#7D6C63]">Payment Method:</span>{" "}
                <strong>{detailModalItem.paymentMethod}</strong>
              </p>
              <p>
                <span className="text-[#7D6C63]">Transaction ID:</span>{" "}
                <strong className="font-mono">
                  {detailModalItem.transactionId}
                </strong>
              </p>
              <p>
                <span className="text-[#7D6C63]">Amount:</span>{" "}
                <strong className="text-[#B54E30]">
                  ${detailModalItem.amountUSD.toFixed(2)} USD (PKR{" "}
                  {detailModalItem.amountPKR.toLocaleString()})
                </strong>
              </p>
              {detailModalItem.adminNote && (
                <p className="rounded-md bg-white border border-[#EADCD2] p-3 text-xs text-[#6E5B53]">
                  <strong className="text-[#261A17]">Admin Note:</strong>{" "}
                  {detailModalItem.adminNote}
                </p>
              )}
              <div className="pt-3 flex justify-end">
                <button
                  type="button"
                  onClick={() => setDetailModalItem(null)}
                  className="rounded-full bg-[#B54E30] text-white px-5 py-2 text-xs font-semibold"
                >
                  Close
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
