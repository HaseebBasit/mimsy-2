"use client";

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

  return (
    <div className="space-y-6">
      {/* 4.1 Header & Filter Tabs Bar */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#231915]">
              Order &amp; Payment Verification Ledger
            </h1>
            <p className="text-sm text-[#5E504A] mt-1">
              Audit local manual transfers, verify receipt images, and manage
              gateway settlements.
            </p>
          </div>

          <button
            type="button"
            onClick={() => void handleExportCsv()}
            className="inline-flex items-center justify-center gap-2 rounded-full border border-[#DFC7BA] bg-white hover:border-[#C86442] px-5 py-2.5 text-xs sm:text-sm font-semibold text-[#231915] transition-colors shrink-0 self-start sm:self-auto"
          >
            <Download className="w-4 h-4 text-[#C86442]" />↓ Export CSV
          </button>
        </div>

        {/* Filter Tabs + Search + Date Range Pill */}
        <div className="flex flex-wrap items-center justify-between gap-4 my-5">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setActiveTab("all")}
              className={`rounded-full px-4 py-2 text-xs sm:text-sm font-semibold transition-colors ${
                activeTab === "all"
                  ? "bg-[#C86442] text-white"
                  : "bg-[#F4E7E0] text-[#5E504A] hover:bg-[#EBD7CC]"
              }`}
            >
              All Orders ({counts.all})
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("pending")}
              className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs sm:text-sm font-semibold transition-colors ${
                activeTab === "pending"
                  ? "bg-[#C86442] text-white"
                  : "bg-[#F4E7E0] text-[#5E504A] hover:bg-[#EBD7CC]"
              }`}
            >
              <span>Pending Manual Receipts</span>
              <span
                className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                  activeTab === "pending"
                    ? "bg-white text-[#C86442]"
                    : "bg-[#C86442] text-white"
                }`}
              >
                {counts.pending}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("approved")}
              className={`rounded-full px-4 py-2 text-xs sm:text-sm font-semibold transition-colors ${
                activeTab === "approved"
                  ? "bg-[#C86442] text-white"
                  : "bg-[#F4E7E0] text-[#5E504A] hover:bg-[#EBD7CC]"
              }`}
            >
              Approved (Unlocked) ({counts.approved})
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("rejected")}
              className={`rounded-full px-4 py-2 text-xs sm:text-sm font-semibold transition-colors ${
                activeTab === "rejected"
                  ? "bg-[#C86442] text-white"
                  : "bg-[#F4E7E0] text-[#5E504A] hover:bg-[#EBD7CC]"
              }`}
            >
              Rejected ({counts.rejected})
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-3 w-full xl:w-auto">
            <div className="relative flex-1 sm:w-56">
              <Search className="w-4 h-4 text-[#7D6C63] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search order ID or Ref..."
                className="w-full rounded-full border border-[#E6D6CC] bg-white pl-10 pr-4 py-2 text-xs sm:text-sm text-[#231915] focus:border-[#C86442] focus:outline-none"
              />
            </div>

            <select
              value={dateRange}
              onChange={(e) =>
                setDateRange(e.target.value === "all" ? "all" : "30d")
              }
              aria-label="Filter ledger by date range"
              className="rounded-full border border-[#E6D6CC] bg-white px-4 py-2 text-xs sm:text-sm font-medium text-[#231915] focus:border-[#C86442] focus:outline-none"
            >
              <option value="30d">Date Range: Last 30 Days</option>
              <option value="all">Date Range: All Time</option>
            </select>
          </div>
        </div>
      </div>

      {/* 4.2 Interactive Local Receipt Inspection Card */}
      <div
        ref={inspectorRef}
        className="bg-white border border-[#EFE4DD] rounded-2xl p-6 mb-6 shadow-xs"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-serif text-xl font-bold text-[#231915]">
            Interactive Local Receipt Inspection (Pending Verification)
          </h2>
          {inspectedOrder && (
            <span className="rounded-full bg-[#FEF3C7] px-3 py-1 text-xs font-semibold text-[#92400E]">
              {inspectedOrder.orderCode} • {pendingOrders.length} Pending in Queue
            </span>
          )}
        </div>

        {!inspectedOrder ? (
          <div className="mt-4 rounded-xl bg-[#FAF6F2] border border-[#EFE4DD] p-8 text-center space-y-1">
            <p className="font-serif text-lg font-semibold text-[#231915]">
              {isLoading
                ? "Loading pending payment receipts..."
                : "No payment receipts awaiting verification"}
            </p>
            <p className="text-xs sm:text-sm text-[#5E504A]">
              New JazzCash, EasyPaisa, and Bank Transfer uploads will appear here
              automatically.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mt-4">
            {/* Left 5 Columns — Uploaded Receipt Image */}
            <div className="lg:col-span-5 bg-[#FAF6F2] border border-[#EFE4DD] rounded-xl p-4 flex flex-col sm:flex-row lg:flex-col xl:flex-row items-center gap-4">
              <button
                type="button"
                onClick={() => setZoomedReceipt(inspectedOrder)}
                className="relative group w-full sm:w-44 lg:w-full xl:w-44 shrink-0 rounded-xl overflow-hidden border border-[#E6D6CC] text-left"
              >
                {inspectedOrder.receiptImageUrl ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={inspectedOrder.receiptImageUrl}
                    alt={`Receipt screenshot from ${inspectedOrder.studentName}`}
                    className="w-full h-36 object-cover"
                  />
                ) : (
                  <MediaPlaceholder
                    type="image"
                    aspectClassName="aspect-[4/3]"
                    compact
                    label="JazzCash / Bank Receipt Screenshot"
                  />
                )}
                <span className="absolute bottom-2 right-2 inline-flex items-center gap-1 rounded-full bg-[#231915]/80 text-white px-2.5 py-1 text-[10px] font-semibold">
                  <ZoomIn className="w-3 h-3" />
                  Enlarge
                </span>
              </button>

              <div className="space-y-1.5 text-xs min-w-0 w-full">
                <span className="inline-flex rounded-full bg-[#FEF3C7] px-2.5 py-0.5 font-semibold text-[#92400E]">
                  {inspectedOrder.paymentMethod}
                </span>
                <p className="font-mono font-bold text-[#231915] truncate">
                  Transaction ID: {inspectedOrder.transactionId}
                </p>
                <p className="font-semibold text-[#C86442]">
                  PKR {inspectedOrder.amountPKR.toLocaleString()} / $
                  {inspectedOrder.amountUSD} USD
                </p>
                <p className="text-[#7D6C63]">
                  Submitted:{" "}
                  {new Date(inspectedOrder.createdAt).toLocaleDateString(
                    "en-US",
                    {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    }
                  )}
                </p>
              </div>
            </div>

            {/* Right 7 Columns — Transaction Verification Details */}
            <div className="lg:col-span-7 bg-[#FAF6F2] border border-[#EFE4DD] rounded-xl p-4 flex flex-col justify-between gap-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2 text-xs sm:text-sm">
                <div>
                  <span className="text-[#7D6C63]">Student:</span>{" "}
                  <strong className="text-[#231915]">
                    {inspectedOrder.studentName}
                  </strong>{" "}
                  {inspectedOrder.studentEmail && (
                    <span className="text-xs text-[#5E504A]">
                      ({inspectedOrder.studentEmail})
                    </span>
                  )}
                </div>

                <div>
                  <span className="text-[#7D6C63]">Claimed Method:</span>{" "}
                  <strong className="text-[#231915]">
                    {inspectedOrder.paymentMethod} Receipt
                  </strong>
                </div>

                <div className="sm:col-span-2">
                  <span className="text-[#7D6C63]">Purchased:</span>{" "}
                  <strong className="text-[#231915]">
                    {inspectedOrder.itemTitle} ({inspectedOrder.tier})
                  </strong>
                </div>

                <div>
                  <span className="text-[#7D6C63]">Submitted Amount:</span>{" "}
                  <strong className="text-[#C86442]">
                    PKR {inspectedOrder.amountPKR.toLocaleString()} (~$
                    {inspectedOrder.amountUSD.toFixed(2)} USD)
                  </strong>
                </div>

                <div>
                  <span className="text-[#7D6C63]">Transaction ID:</span>{" "}
                  <strong className="font-mono text-[#231915]">
                    {inspectedOrder.transactionId}
                  </strong>
                </div>
              </div>

              <div className="space-y-3 pt-2 border-t border-[#EFE4DD]">
                <input
                  type="text"
                  value={adminNoteDraft}
                  onChange={(e) => setAdminNoteDraft(e.target.value)}
                  placeholder="Optional note for student (required if rejecting)..."
                  className="w-full rounded-xl border border-[#E5D8D0] bg-white px-3.5 py-2 text-xs sm:text-sm text-[#231915] focus:border-[#C86442] focus:outline-none"
                />

                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    disabled={isVerifying}
                    onClick={() => void handleVerifyAction("approve")}
                    className="inline-flex items-center gap-1.5 bg-[#6B8063] hover:bg-[#586B51] disabled:opacity-60 text-white px-4 py-2 rounded-xl font-medium text-xs sm:text-sm transition-colors"
                  >
                    <Check className="w-4 h-4" />✓ Approve &amp; Unlock Content
                  </button>

                  <button
                    type="button"
                    disabled={isVerifying}
                    onClick={() => void handleVerifyAction("reject")}
                    className="inline-flex items-center gap-1.5 border border-[#C86442] text-[#C86442] hover:bg-[#FDF7F4] disabled:opacity-60 px-4 py-2 rounded-xl font-medium text-xs sm:text-sm transition-colors"
                  >
                    ✕ Reject with Note
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* 4.3 Complete Transactions Audit Table */}
      <div className="bg-white border border-[#EFE4DD] rounded-2xl p-6 shadow-xs space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-serif text-xl font-bold text-[#231915]">
            Transactions Audit Table
          </h2>
          <span className="text-xs font-medium text-[#7D6C63]">
            {filteredOrders.length} transactions shown
          </span>
        </div>

        <div className="overflow-x-auto rounded-xl border border-[#EFE4DD]">
          <table className="w-full text-left border-collapse min-w-[880px]">
            <thead>
              <tr className="bg-[#F4E7E0] text-[#231915] text-[11px] font-bold uppercase tracking-wider">
                <th className="px-4 py-3">Order ID</th>
                <th className="px-4 py-3">Date &amp; Time</th>
                <th className="px-4 py-3">Student Name</th>
                <th className="px-4 py-3">Purchased Item &amp; Tier</th>
                <th className="px-4 py-3">Method</th>
                <th className="px-4 py-3">Amount</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFE4DD] text-xs sm:text-sm">
              {filteredOrders.length === 0 ? (
                <tr>
                  <td
                    colSpan={8}
                    className="px-4 py-8 text-center text-sm text-[#5E504A]"
                  >
                    {isLoading
                      ? "Loading payment ledger from MongoDB..."
                      : orders.length === 0
                        ? "No student orders or manual transfer receipts recorded yet."
                        : "No orders match your current filter or search."}
                  </td>
                </tr>
              ) : (
                filteredOrders.map((item) => {
                  const formattedDate = new Date(
                    item.createdAt
                  ).toLocaleString("en-US", {
                    month: "short",
                    day: "numeric",
                    hour: "2-digit",
                    minute: "2-digit",
                  });

                  const isPending = item.status === "pending";
                  const isRejected = item.status === "rejected";
                  const statusLabel = isPending
                    ? "Pending Review"
                    : isRejected
                      ? "Rejected"
                      : "Approved (Unlocked)";

                  return (
                    <tr key={item.id} className="hover:bg-[#FAF6F2]/75">
                      <td className="px-4 py-3 font-mono font-bold text-[#231915] whitespace-nowrap">
                        {item.orderCode}
                      </td>

                      <td className="px-4 py-3 text-[#5E504A] whitespace-nowrap">
                        {formattedDate}
                      </td>

                      <td className="px-4 py-3">
                        <p className="font-semibold text-[#231915]">
                          {item.studentName}
                        </p>
                        {item.studentEmail && (
                          <p className="text-[11px] text-[#7D6C63]">
                            {item.studentEmail}
                          </p>
                        )}
                      </td>

                      <td className="px-4 py-3">
                        <p className="font-medium text-[#231915]">
                          {item.itemTitle}
                        </p>
                        <p className="text-[11px] text-[#7D6C63] capitalize">
                          {item.tier}
                        </p>
                      </td>

                      <td className="px-4 py-3 whitespace-nowrap font-medium text-[#231915]">
                        {item.paymentMethod}
                      </td>

                      <td className="px-4 py-3 whitespace-nowrap">
                        <p className="font-semibold text-[#231915]">
                          ${item.amountUSD.toFixed(2)}
                        </p>
                        <p className="text-[11px] text-[#7D6C63]">
                          PKR {item.amountPKR.toLocaleString()}
                        </p>
                      </td>

                      <td className="px-4 py-3 whitespace-nowrap">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                            isPending
                              ? "bg-[#FEF3C7] text-[#92400E]"
                              : isRejected
                                ? "bg-[#FEE2E2] text-[#991B1B]"
                                : "bg-[#DCE3D6] text-[#4D5E46]"
                          }`}
                        >
                          {statusLabel}
                        </span>
                      </td>

                      <td className="px-4 py-3 text-right whitespace-nowrap">
                        {isPending ? (
                          <button
                            type="button"
                            onClick={() => handleSelectForInspection(item)}
                            className="inline-flex items-center gap-1.5 rounded-lg bg-[#C86442] hover:bg-[#B25333] text-white px-3 py-1.5 text-xs font-semibold transition-colors"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            Inspect Receipt
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setDetailModalItem(item)}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-[#DFC7BA] bg-white hover:border-[#C86442] text-[#231915] px-3 py-1.5 text-xs font-semibold transition-colors"
                          >
                            View Details
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Enlarged Receipt Image Lightbox */}
      {zoomedReceipt && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#231915]/65 backdrop-blur-xs p-4"
          role="dialog"
          aria-modal="true"
        >
          <div ref={zoomedReceiptDialogRef} tabIndex={-1} className="outline-none w-full max-w-2xl rounded-3xl bg-[#FAF6F2] border border-[#E6D6CC] shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 bg-[#F4E7E0] border-b border-[#E6D6CC]">
              <h3 className="font-serif text-lg font-bold text-[#231915]">
                {zoomedReceipt.orderCode} — Uploaded Transfer Screenshot
              </h3>
              <button
                type="button"
                onClick={() => setZoomedReceipt(null)}
                className="p-1.5 rounded-full text-[#5E504A] hover:bg-[#E6D6CC]/60"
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
                  className="max-h-[70vh] mx-auto rounded-2xl border border-[#E6D6CC] object-contain"
                />
              ) : (
                <MediaPlaceholder
                  type="image"
                  aspectClassName="aspect-[16/10]"
                  label={`Transfer Screenshot • ${zoomedReceipt.paymentMethod} • Ref ${zoomedReceipt.transactionId}`}
                  className="rounded-2xl"
                />
              )}
            </div>
          </div>
        </div>
      )}

      {/* Order Details Modal */}
      {detailModalItem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#231915]/55 backdrop-blur-xs p-4"
          role="dialog"
          aria-modal="true"
        >
          <div ref={detailModalItemDialogRef} tabIndex={-1} className="outline-none w-full max-w-md rounded-3xl bg-[#FAF6F2] border border-[#E6D6CC] shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 bg-[#F4E7E0] border-b border-[#E6D6CC]">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#9A4B30]">
                  {detailModalItem.orderCode}
                </p>
                <h3 className="font-serif text-lg font-bold text-[#231915]">
                  {detailModalItem.itemTitle}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setDetailModalItem(null)}
                className="p-1.5 rounded-full text-[#5E504A] hover:bg-[#E6D6CC]/60"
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
                <strong className="text-[#C86442]">
                  ${detailModalItem.amountUSD.toFixed(2)} USD (PKR{" "}
                  {detailModalItem.amountPKR.toLocaleString()})
                </strong>
              </p>
              {detailModalItem.adminNote && (
                <p className="rounded-xl bg-white border border-[#EFE4DD] p-3 text-xs text-[#5E504A]">
                  <strong className="text-[#231915]">Admin Note:</strong>{" "}
                  {detailModalItem.adminNote}
                </p>
              )}
              <div className="pt-3 flex justify-end">
                <button
                  type="button"
                  onClick={() => setDetailModalItem(null)}
                  className="rounded-full bg-[#C86442] text-white px-5 py-2 text-xs font-semibold"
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
