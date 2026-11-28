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
  paymentMethod: "JazzCash" | "EasyPaisa" | "Local Bank" | "Stripe";
  amountUSD: number;
  amountPKR: number;
  transactionId: string;
  receiptImageUrl: string;
  status: "pending" | "approved" | "rejected";
  adminNote: string;
}

export interface AdminOrderLedgerCounts {
  all: number;
  pendingManualReceipts: number;
  stripeAutoApproved: number;
  refundsOrFlagged: number;
}

export const FALLBACK_ADMIN_ORDERS: AdminOrderLedgerItem[] = [
  {
    id: "ord-ledger-1",
    sourceType: "order",
    orderCode: "#ORD-4920",
    createdAt: "2026-11-28T06:40:00.000Z",
    studentName: "Haseeb Basit",
    studentEmail: "haseeb@example.com",
    itemType: "course",
    itemTitle: "Basic Crochet Masterclass",
    tier: "Beginner-to-Intermediate Course",
    paymentMethod: "JazzCash",
    amountUSD: 29,
    amountPKR: 8100,
    transactionId: "TRN-83294812",
    receiptImageUrl: "",
    status: "pending",
    adminNote: "",
  },
  {
    id: "ord-ledger-2",
    sourceType: "order",
    orderCode: "#ORD-4918",
    createdAt: "2026-11-28T04:15:00.000Z",
    studentName: "Sana Tariq",
    studentEmail: "sana.tariq@example.com",
    itemType: "pattern",
    itemTitle: "Crochet Pocket Wallet",
    tier: "Advanced Tier",
    paymentMethod: "Local Bank",
    amountUSD: 15,
    amountPKR: 4200,
    transactionId: "IBFT-994021",
    receiptImageUrl: "",
    status: "pending",
    adminNote: "",
  },
  {
    id: "ord-ledger-3",
    sourceType: "live_booking",
    orderCode: "#ORD-4915",
    createdAt: "2026-11-27T19:10:00.000Z",
    studentName: "Ayesha Khan",
    studentEmail: "ayesha.khan@example.com",
    itemType: "live_session",
    itemTitle: "1-on-1 Live: Amigurumi Ear Shaping",
    tier: "Google Meet",
    paymentMethod: "EasyPaisa",
    amountUSD: 45,
    amountPKR: 12500,
    transactionId: "EP-712049",
    receiptImageUrl: "",
    status: "pending",
    adminNote: "",
  },
  {
    id: "ord-ledger-4",
    sourceType: "order",
    orderCode: "#ORD-4911",
    createdAt: "2026-11-26T15:30:00.000Z",
    studentName: "Zainab Malik",
    studentEmail: "zainab.m@example.com",
    itemType: "course",
    itemTitle: "Amigurumi Masterclass: From Magic Ring to Plushies",
    tier: "All Levels",
    paymentMethod: "Stripe",
    amountUSD: 39,
    amountPKR: 10900,
    transactionId: "ch_3QdL912MIMSY",
    receiptImageUrl: "",
    status: "approved",
    adminNote: "Stripe automated settlement",
  },
  {
    id: "ord-ledger-5",
    sourceType: "order",
    orderCode: "#ORD-4907",
    createdAt: "2026-11-24T11:20:00.000Z",
    studentName: "Maryam Raza",
    studentEmail: "maryam.raza@example.com",
    itemType: "pattern",
    itemTitle: "Floral Granny Square Tote Bag",
    tier: "Beginner-Friendly Tier",
    paymentMethod: "Stripe",
    amountUSD: 9,
    amountPKR: 2500,
    transactionId: "ch_3QcM840MIMSY",
    receiptImageUrl: "",
    status: "approved",
    adminNote: "Stripe automated settlement",
  },
  {
    id: "ord-ledger-6",
    sourceType: "order",
    orderCode: "#ORD-4899",
    createdAt: "2026-11-20T09:05:00.000Z",
    studentName: "Nadia Qureshi",
    studentEmail: "nadia.q@example.com",
    itemType: "pattern",
    itemTitle: "Cozy Chunky Cardigan",
    tier: "Advanced Tier",
    paymentMethod: "Local Bank",
    amountUSD: 15,
    amountPKR: 4200,
    transactionId: "IBFT-100231",
    receiptImageUrl: "",
    status: "rejected",
    adminNote:
      "Screenshot blurry and reference digits mismatched — asked student to re-upload.",
  },
];
