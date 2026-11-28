"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Camera,
  Check,
  CheckCircle2,
  Clock,
  Download,
  Eye,
  EyeOff,
  Lock,
  Receipt,
  ShieldCheck,
  X,
} from "lucide-react";
import { MediaPlaceholder } from "@/components/MediaPlaceholder";
import { type SkillLevelChoice, useAuth } from "@/context/AuthContext";
import {
  type BillingOrderItem,
  fetchDashboardSettings,
  updatePasswordApi,
} from "@/lib/api";

const TIMEZONE_OPTIONS = [
  { value: "Asia/Karachi", label: "Asia/Karachi (PKT GMT+5)" },
  {
    value: "Asia/Shanghai",
    label: "Asia/Shanghai (CST GMT+8 — Mimsy Local)",
  },
  { value: "Europe/London", label: "Europe/London (GMT+0)" },
  { value: "America/New_York", label: "America/New_York (EST GMT-5)" },
];

const FALLBACK_BILLING_ORDERS: BillingOrderItem[] = [
  {
    id: "ord-masterclass-1",
    itemTitle: "Basic Crochet Masterclass",
    itemType: "course",
    tier: "All Levels",
    amountUSD: 29,
    amountPKR: 8100,
    paymentMethod: "bank_transfer",
    transactionId: "IBFT-401928",
    status: "approved",
    createdAt: "2026-11-08T10:30:00.000Z",
  },
  {
    id: "ord-wallet-2",
    itemTitle: "Crochet Pocket Wallet",
    itemType: "pattern",
    tier: "Advanced",
    amountUSD: 15,
    amountPKR: 4200,
    paymentMethod: "jazzcash",
    transactionId: "JC-992014",
    status: "approved",
    createdAt: "2026-11-16T14:20:00.000Z",
  },
  {
    id: "ord-bunny-3",
    itemTitle: "Amigurumi Bunny Plushie",
    itemType: "pattern",
    tier: "Beginner",
    amountUSD: 8,
    amountPKR: 2200,
    paymentMethod: "easypaisa",
    transactionId: "EP-773105",
    status: "approved",
    createdAt: "2026-11-24T09:15:00.000Z",
  },
  {
    id: "ord-live-4",
    itemTitle: "Live 1-on-1 Coaching (Pending Check)",
    itemType: "live_session",
    tier: "Dec Slot",
    amountUSD: 45,
    amountPKR: 12500,
    paymentMethod: "bank_transfer",
    transactionId: "RAAST-665109",
    status: "pending",
    createdAt: "2026-11-27T16:45:00.000Z",
  },
];

function formatOrderMethod(method: string): string {
  if (method === "jazzcash") return "JazzCash";
  if (method === "easypaisa") return "EasyPaisa";
  if (method === "stripe") return "Card / Stripe";
  return "Meezan Bank Transfer";
}

export default function DashboardSettingsPage() {
  const { user, updateProfile } = useAuth();

  const [name, setName] = useState(user?.name || "Ayesha Khan");
  const [skillLevel, setSkillLevel] = useState<SkillLevelChoice>(
    user?.skillLevel || "Advanced"
  );
  const [timezone, setTimezone] = useState(user?.timezone || "Asia/Karachi");
  const [avatarUrl, setAvatarUrl] = useState(user?.avatarUrl || "");
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(
    Boolean(user?.twoFactorEnabled)
  );
  const [isSavingProfile, setIsSavingProfile] = useState(false);

  const [orders, setOrders] = useState<BillingOrderItem[]>(
    FALLBACK_BILLING_ORDERS
  );
  const [selectedReceipt, setSelectedReceipt] =
    useState<BillingOrderItem | null>(null);

  // Password form state
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [isUpdatingPassword, setIsUpdatingPassword] = useState(false);
  const [passwordFeedback, setPasswordFeedback] = useState<{
    type: "ok" | "error";
    text: string;
  } | null>(null);

  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    setName(user.name || "");
    setSkillLevel(user.skillLevel || "Beginner");
    setTimezone(user.timezone || "Asia/Karachi");
    if (user.avatarUrl) setAvatarUrl(user.avatarUrl);
    if (typeof user.twoFactorEnabled === "boolean") {
      setTwoFactorEnabled(user.twoFactorEnabled);
    }
  }, [user]);

  useEffect(() => {
    let active = true;
    fetchDashboardSettings().then((res) => {
      if (!active) return;
      if (res.source === "api") {
        setName(res.profile.name);
        setSkillLevel(res.profile.skillLevel);
        setTimezone(res.profile.timezone || "Asia/Karachi");
        setAvatarUrl(res.profile.avatarUrl || "");
        setTwoFactorEnabled(Boolean(res.profile.twoFactorEnabled));
        if (res.orders.length > 0) {
          setOrders(res.orders);
        }
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const lifetimeTotals = useMemo(() => {
    const approved = orders.filter((o) => o.status === "approved");
    return {
      usd: approved.reduce((sum, o) => sum + (Number(o.amountUSD) || 0), 0),
      pkr: approved.reduce((sum, o) => sum + (Number(o.amountPKR) || 0), 0),
    };
  }, [orders]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 3000);
  };

  const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 4 * 1024 * 1024) {
      showToast("Please pick a profile photo under 4 MB.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setAvatarUrl(reader.result);
        showToast("Avatar preview updated — click Save Profile Changes to apply.");
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSavingProfile(true);
    await updateProfile({
      name: name.trim() || user?.name || "Student",
      skillLevel,
      timezone,
      avatarUrl,
      twoFactorEnabled,
    });
    setIsSavingProfile(false);
    showToast("Profile preferences & timezone synced!");
  };

  const handleToggle2FA = async () => {
    const next = !twoFactorEnabled;
    setTwoFactorEnabled(next);
    await updateProfile({
      name: name.trim() || user?.name || "Student",
      skillLevel,
      timezone,
      avatarUrl,
      twoFactorEnabled: next,
    });
    showToast(
      next
        ? "Two-Factor Authentication (2FA) enabled for your account."
        : "Two-Factor Authentication (2FA) turned off."
    );
  };

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentPassword || newPassword.length < 6) {
      setPasswordFeedback({
        type: "error",
        text: "Enter your current password and a new password of at least 6 characters.",
      });
      return;
    }

    setIsUpdatingPassword(true);
    setPasswordFeedback(null);

    const res = await updatePasswordApi({ currentPassword, newPassword });
    setIsUpdatingPassword(false);

    if (!res.ok) {
      setPasswordFeedback({ type: "error", text: res.message });
      return;
    }

    setCurrentPassword("");
    setNewPassword("");
    setPasswordFeedback({ type: "ok", text: res.message });
    showToast("Account password updated!");
  };

  const handleDownloadPrintableReceipt = (order: BillingOrderItem) => {
    const receiptText = [
      `MIMSY CROCHET — PAYMENT RECEIPT`,
      `Receipt Ref: ${order.transactionId || order.id}`,
      `Date: ${new Date(order.createdAt).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      })}`,
      `Student: ${name || user?.name || "Student"} (${user?.email || ""})`,
      `Item: ${order.itemTitle}`,
      `Tier / Option: ${order.tier}`,
      `Payment Method: ${formatOrderMethod(order.paymentMethod)}`,
      `Amount: $${order.amountUSD.toFixed(2)} USD (PKR ${order.amountPKR.toLocaleString()})`,
      `Status: ${order.status.toUpperCase()}`,
    ].join("\n");

    const blob = new Blob([receiptText], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `mimsy-receipt-${order.transactionId || order.id}.txt`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    showToast(`Downloaded receipt for "${order.itemTitle}"!`);
  };

  return (
    <div className="space-y-6">
      {/* 1. Top Back Link & Page Header */}
      <div className="space-y-2">
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#C86442] hover:text-[#A34D30] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          ← Back to Dashboard
        </Link>
        <h1 className="font-serif font-bold text-2xl sm:text-3xl text-[#231915]">
          Account Profile &amp; Preferences
        </h1>
        <p className="text-sm text-[#5E504A] max-w-2xl">
          Manage your personal information, skill settings, timezone
          synchronization, and billing history.
        </p>
      </div>

      {/* 2. Main 2-Column Asymmetric Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left 6 Columns — Personal Profile & Skill Level */}
        <form
          onSubmit={handleSaveProfile}
          className="lg:col-span-6 bg-white border border-[#EFE4DD] rounded-2xl p-6 shadow-xs"
        >
          <h2 className="font-serif font-bold text-xl text-[#231915]">
            Personal Profile &amp; Skill Level
          </h2>

          {/* Avatar & Account Header Row */}
          <div className="mt-5 flex items-center gap-4 pb-5 border-b border-[#F4E7E0]">
            <div className="relative h-16 w-16 shrink-0">
              <MediaPlaceholder
                type="portrait"
                src={avatarUrl || undefined}
                aspectClassName="aspect-square"
                compact
                label="Avatar"
                className="rounded-full h-full w-full"
              />
              <label
                className="absolute -bottom-1 -right-1 h-7 w-7 rounded-full bg-[#C86442] hover:bg-[#B25333] text-white flex items-center justify-center shadow-sm cursor-pointer border-2 border-white transition-colors"
                title="Upload profile avatar"
              >
                <Camera className="w-3.5 h-3.5" />
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleAvatarUpload}
                  className="sr-only"
                />
              </label>
            </div>

            <div className="min-w-0">
              <p className="font-serif font-bold text-lg text-[#231915] truncate">
                {name || user?.name || "Student"}
              </p>
              <p className="text-xs font-medium text-[#5E504A]">
                Student Account • {skillLevel} Track
              </p>
            </div>
          </div>

          {/* Full Name & Email */}
          <div className="mt-5 space-y-4">
            <div>
              <label
                htmlFor="settings-full-name"
                className="block text-xs font-semibold uppercase tracking-wide text-[#5E504A] mb-1.5"
              >
                Full Name
              </label>
              <input
                id="settings-full-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-white border border-[#E5D8D0] focus:border-[#C86442] focus:outline-none rounded-xl px-4 py-2.5 text-sm text-[#231915]"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label
                  htmlFor="settings-email"
                  className="block text-xs font-semibold uppercase tracking-wide text-[#5E504A]"
                >
                  Email Address
                </label>
                <span className="inline-flex items-center gap-1 text-[11px] text-[#7D6C63]">
                  <Lock className="w-3 h-3" />
                  Account email locked
                </span>
              </div>
              <input
                id="settings-email"
                type="email"
                readOnly
                value={user?.email || "student@mimsy.crafts"}
                className="w-full bg-[#FAF6F2] border border-[#E5D8D0] rounded-xl px-4 py-2.5 text-sm text-[#5E504A] cursor-not-allowed"
              />
            </div>
          </div>

          {/* Interactive Skill Level Radio Cards */}
          <div className="my-5">
            <p className="text-xs font-semibold uppercase tracking-wide text-[#5E504A] mb-2">
              Your Crochet Skill Level
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setSkillLevel("Beginner")}
                className={`text-left rounded-xl p-3.5 border transition-all flex items-start justify-between gap-2 ${
                  skillLevel === "Beginner"
                    ? "bg-[#C86442] border-[#C86442] text-white shadow-xs"
                    : "bg-white border-[#E5D8D0] text-[#231915] hover:border-[#C86442]/60"
                }`}
              >
                <div>
                  <p className="font-serif font-bold text-base">Beginner</p>
                  <p
                    className={`text-xs mt-0.5 ${
                      skillLevel === "Beginner"
                        ? "text-white/90"
                        : "text-[#5E504A]"
                    }`}
                  >
                    Start with Basics
                  </p>
                </div>
                {skillLevel === "Beginner" && (
                  <span className="h-5 w-5 rounded-full bg-white/20 flex items-center justify-center shrink-0">
                    <Check className="w-3.5 h-3.5 text-white" />
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={() => setSkillLevel("Advanced")}
                className={`text-left rounded-xl p-3.5 border transition-all flex items-start justify-between gap-2 ${
                  skillLevel === "Advanced"
                    ? "bg-[#C86442] border-[#C86442] text-white shadow-xs"
                    : "bg-white border-[#E5D8D0] text-[#231915] hover:border-[#C86442]/60"
                }`}
              >
                <div>
                  <p className="font-serif font-bold text-base">Advanced</p>
                  <p
                    className={`text-xs mt-0.5 ${
                      skillLevel === "Advanced"
                        ? "text-white/90"
                        : "text-[#5E504A]"
                    }`}
                  >
                    Garments &amp; Amigurumi
                  </p>
                </div>
                {skillLevel === "Advanced" && (
                  <span className="h-5 w-5 rounded-full bg-white/20 flex items-center justify-center shrink-0">
                    <Check className="w-3.5 h-3.5 text-white" />
                  </span>
                )}
              </button>
            </div>
          </div>

          {/* Preferred Timezone & Synchronization Box */}
          <div className="bg-[#F4E7E0]/75 border border-[#EBD7CC] rounded-xl p-4 my-4">
            <label
              htmlFor="settings-timezone"
              className="flex items-center gap-2 text-sm font-bold text-[#231915]"
            >
              <Clock className="w-4 h-4 text-[#C86442]" />
              Preferred Timezone &amp; Synchronization
            </label>
            <select
              id="settings-timezone"
              value={timezone}
              onChange={(e) => setTimezone(e.target.value)}
              className="bg-white border border-[#E5D8D0] rounded-lg w-full p-2.5 mt-2 text-sm text-[#231915] focus:border-[#C86442] focus:outline-none"
            >
              {TIMEZONE_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
            <p className="text-xs font-medium text-[#4D5E46] mt-2.5">
              ✓ Auto-Synced with Instructor Mimsy (China GMT+8) — Converts live
              coaching bookings seamlessly
            </p>
          </div>

          <button
            type="submit"
            disabled={isSavingProfile}
            className="bg-[#C86442] hover:bg-[#B25333] disabled:opacity-60 text-white px-5 py-2.5 rounded-xl font-medium text-sm transition-colors"
          >
            {isSavingProfile ? "Saving Profile..." : "Save Profile Changes"}
          </button>
        </form>

        {/* Right 6 Columns — 2 Stacked Cards */}
        <div className="lg:col-span-6 space-y-6">
          {/* Top Card — Payment History & Invoices */}
          <div className="bg-white border border-[#EFE4DD] rounded-2xl p-6 shadow-xs">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="font-serif font-bold text-xl text-[#231915]">
                  Payment History &amp; Invoices
                </h2>
                <p className="text-xs sm:text-sm text-[#5E504A] mt-0.5">
                  Receipts and manual payment verifications for your patterns
                  &amp; classes.
                </p>
              </div>
              <Receipt className="w-5 h-5 text-[#C86442] shrink-0 mt-1" />
            </div>

            <div className="mt-4 overflow-x-auto rounded-xl border border-[#EFE4DD]">
              <table className="w-full text-left border-collapse min-w-[520px]">
                <thead>
                  <tr className="bg-[#F4E7E0] text-[#231915] text-[11px] font-bold uppercase tracking-wider">
                    <th className="px-3.5 py-2.5">Date</th>
                    <th className="px-3.5 py-2.5">Item &amp; Tier</th>
                    <th className="px-3.5 py-2.5">Amount</th>
                    <th className="px-3.5 py-2.5">Status</th>
                    <th className="px-3.5 py-2.5 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EFE4DD] text-xs sm:text-sm">
                  {orders.map((order) => {
                    const formattedDate = new Date(
                      order.createdAt
                    ).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                    });
                    const isPending = order.status === "pending";
                    return (
                      <tr key={order.id} className="hover:bg-[#FAF6F2]/70">
                        <td className="px-3.5 py-3 text-[#5E504A] whitespace-nowrap">
                          {formattedDate}
                        </td>
                        <td className="px-3.5 py-3">
                          <p className="font-semibold text-[#231915]">
                            {order.itemTitle}
                          </p>
                          <p className="text-[11px] text-[#7D6C63] capitalize">
                            {order.tier}
                          </p>
                        </td>
                        <td className="px-3.5 py-3 font-medium text-[#231915] whitespace-nowrap">
                          ${order.amountUSD.toFixed(2)}
                        </td>
                        <td className="px-3.5 py-3 whitespace-nowrap">
                          <span
                            className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                              isPending
                                ? "bg-[#FEF3C7] text-[#92400E]"
                                : order.status === "rejected"
                                  ? "bg-[#FDE8E8] text-[#9B1C1C]"
                                  : "bg-[#DCE3D6] text-[#4D5E46]"
                            }`}
                          >
                            {isPending
                              ? "Pending"
                              : order.status === "rejected"
                                ? "Rejected"
                                : "Approved"}
                          </span>
                        </td>
                        <td className="px-3.5 py-3 text-right whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => setSelectedReceipt(order)}
                            className="text-xs font-semibold text-[#C86442] hover:underline"
                          >
                            Download Receipt
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="bg-[#FAF6F2] rounded-xl px-4 py-2.5 mt-4 font-semibold text-sm text-[#231915] flex items-center justify-between gap-2">
              <span>Lifetime Purchases:</span>
              <span className="text-[#C86442]">
                ${lifetimeTotals.usd.toFixed(2)} USD (PKR{" "}
                {lifetimeTotals.pkr.toLocaleString()})
              </span>
            </div>
          </div>

          {/* Bottom Card — Password & Security */}
          <form
            onSubmit={handleUpdatePassword}
            className="bg-white border border-[#EFE4DD] rounded-2xl p-6 shadow-xs space-y-4"
          >
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-serif font-bold text-xl text-[#231915]">
                Password &amp; Security
              </h2>
              <ShieldCheck className="w-5 h-5 text-[#4D5E46]" />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="current-password"
                  className="block text-xs font-semibold uppercase tracking-wide text-[#5E504A] mb-1.5"
                >
                  Current Password
                </label>
                <div className="relative">
                  <input
                    id="current-password"
                    type={showCurrentPassword ? "text" : "password"}
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    placeholder="Enter current password"
                    className="w-full bg-white border border-[#E5D8D0] focus:border-[#C86442] focus:outline-none rounded-xl pl-3.5 pr-10 py-2.5 text-sm text-[#231915]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowCurrentPassword((prev) => !prev)}
                    aria-label={
                      showCurrentPassword
                        ? "Hide current password"
                        : "Show current password"
                    }
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#7D6C63] hover:text-[#231915]"
                  >
                    {showCurrentPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              <div>
                <label
                  htmlFor="new-password"
                  className="block text-xs font-semibold uppercase tracking-wide text-[#5E504A] mb-1.5"
                >
                  New Password
                </label>
                <div className="relative">
                  <input
                    id="new-password"
                    type={showNewPassword ? "text" : "password"}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Minimum 6 characters"
                    className="w-full bg-white border border-[#E5D8D0] focus:border-[#C86442] focus:outline-none rounded-xl pl-3.5 pr-10 py-2.5 text-sm text-[#231915]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPassword((prev) => !prev)}
                    aria-label={
                      showNewPassword ? "Hide new password" : "Show new password"
                    }
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#7D6C63] hover:text-[#231915]"
                  >
                    {showNewPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>
            </div>

            {passwordFeedback && (
              <div
                className={`rounded-xl px-3.5 py-2.5 text-xs font-medium ${
                  passwordFeedback.type === "ok"
                    ? "bg-[#DCE3D6] text-[#4D5E46]"
                    : "bg-[#FEF3C7] text-[#92400E]"
                }`}
              >
                {passwordFeedback.text}
              </div>
            )}

            <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <button
                type="submit"
                disabled={isUpdatingPassword}
                className="rounded-xl border border-[#DFC7BA] bg-[#FAF6F2] hover:border-[#C86442] text-[#231915] font-semibold text-sm px-4 py-2.5 transition-colors self-start sm:self-auto"
              >
                {isUpdatingPassword ? "Updating..." : "Update Password"}
              </button>

              <button
                type="button"
                onClick={handleToggle2FA}
                className={`text-xs font-semibold transition-colors text-left sm:text-right ${
                  twoFactorEnabled
                    ? "text-[#4D5E46]"
                    : "text-[#C86442] hover:underline"
                }`}
              >
                {twoFactorEnabled
                  ? "✓ Two-Factor Authentication (2FA) Enabled"
                  : "Enable Two-Factor Authentication (2FA)"}
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Printable Receipt Summary Modal */}
      {selectedReceipt && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#231915]/55 backdrop-blur-xs p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="receipt-summary-title"
        >
          <div className="w-full max-w-md rounded-3xl bg-[#FAF6F2] border border-[#E6D6CC] shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 bg-[#F4E7E0] border-b border-[#E6D6CC]">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#9A4B30]">
                  Mimsy Payment Invoice
                </p>
                <h3
                  id="receipt-summary-title"
                  className="font-serif text-xl font-bold text-[#231915]"
                >
                  {selectedReceipt.itemTitle}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedReceipt(null)}
                aria-label="Close receipt modal"
                className="p-1.5 rounded-full text-[#5E504A] hover:bg-[#E6D6CC]/60"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-3 text-sm">
              <div className="flex justify-between gap-3 py-1.5 border-b border-[#EFE4DD]">
                <span className="text-[#5E504A]">Transaction Ref</span>
                <span className="font-mono font-semibold text-[#231915]">
                  {selectedReceipt.transactionId || selectedReceipt.id}
                </span>
              </div>
              <div className="flex justify-between gap-3 py-1.5 border-b border-[#EFE4DD]">
                <span className="text-[#5E504A]">Date</span>
                <span className="font-medium text-[#231915]">
                  {new Date(selectedReceipt.createdAt).toLocaleDateString(
                    "en-US",
                    {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    }
                  )}
                </span>
              </div>
              <div className="flex justify-between gap-3 py-1.5 border-b border-[#EFE4DD]">
                <span className="text-[#5E504A]">Payment Channel</span>
                <span className="font-medium text-[#231915]">
                  {formatOrderMethod(selectedReceipt.paymentMethod)}
                </span>
              </div>
              <div className="flex justify-between gap-3 py-1.5 border-b border-[#EFE4DD]">
                <span className="text-[#5E504A]">Tier / Access</span>
                <span className="font-medium text-[#231915] capitalize">
                  {selectedReceipt.tier}
                </span>
              </div>
              <div className="flex justify-between gap-3 py-1.5">
                <span className="text-[#5E504A]">Total Amount</span>
                <span className="font-serif font-bold text-base text-[#C86442]">
                  ${selectedReceipt.amountUSD.toFixed(2)} USD (PKR{" "}
                  {selectedReceipt.amountPKR.toLocaleString()})
                </span>
              </div>

              <div className="pt-3 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedReceipt(null)}
                  className="rounded-full border border-[#DFC7BA] px-4 py-2 text-xs font-semibold text-[#5E504A] hover:bg-[#F4E7E0]"
                >
                  Close
                </button>
                <button
                  type="button"
                  onClick={() => handleDownloadPrintableReceipt(selectedReceipt)}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#C86442] hover:bg-[#B25333] text-white px-5 py-2 text-xs font-semibold"
                >
                  <Download className="w-3.5 h-3.5" />
                  Save Printable Copy
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Toast Notification */}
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
