export interface AdminOrderLedgerItem {
  id: string;
  sourceType: "order" | "live_booking";
  orderCode: string;
  createdAt: string;
  studentName: string;
  studentEmail: string;
  itemType: "pattern" | "course" | "live_session";
  itemTitle: string;
  tier: string;
  paymentMethod: "JazzCash" | "EasyPaisa" | "Local Bank";
  amountUSD: number;
  amountPKR: number;
  transactionId: string;
  receiptImageUrl: string;
  status: "pending" | "approved" | "rejected";
  adminNote: string;
}

export interface AdminOrderLedgerCounts {
  all: number;
  pending: number;
  approved: number;
  rejected: number;
}

