"use client";
/* eslint-disable @next/next/no-img-element */

import React, { useEffect, useMemo, useState } from "react";
import {
  Camera,
  CheckCircle2,
  Download,
  Eye,
  EyeOff,
  Lock,
  X,
} from "lucide-react";
import { type SkillLevelChoice, useAuth } from "@/context/AuthContext";
import {
  type BillingOrderItem,
  fetchDashboardSettings,
  updatePasswordApi,
} from "@/lib/api";
import { useDialogA11y } from "@/lib/useDialogA11y";

const TIMEZONE_OPTIONS = [
  { value: "Asia/Karachi", label: "Asia/Karachi (PKT GMT+5)" },
  {
    value: "Asia/Shanghai",
    label: "Asia/Shanghai (CST GMT+8 — Mimsy Local)",
  },
  { value: "Europe/London", label: "Europe/London (GMT+0)" },
  { value: "America/New_York", label: "America/New_York (EST GMT-5)" },
];

function formatOrderMethod(method: string): string {
  const lower = String(method || "").toLowerCase();
  if (lower === "jazzcash") return "JazzCash";
  if (lower === "easypaisa") return "EasyPaisa";
  return "Local Bank Transfer";
}

/**
 * Shrinks a profile photo to a 256px square JPEG (~20–40 KB) before it is
 * saved, instead of storing a multi-megabyte original on the account.
 */
function resizeAvatar(file: File, size = 256): Promise<string> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new window.Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      const side = Math.min(img.naturalWidth, img.naturalHeight);
      const canvas = document.createElement("canvas");
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext("2d");
      if (!ctx || !side) {
        reject(new Error("Unsupported image"));
        return;
      }
      ctx.drawImage(
        img,
        (img.naturalWidth - side) / 2,
        (img.naturalHeight - side) / 2,
        side,
        side,
        0,
        0,
        size,
        size
      );
      resolve(canvas.toDataURL("image/jpeg", 0.85));
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Unreadable image"));
    };
    img.src = url;
  });
}

export default function DashboardSettingsPage() {
  const { user, updateProfile } = useAuth();

  const [name, setName] = useState(user?.name || "");
  const [skillLevel, setSkillLevel] = useState<SkillLevelChoice>(
    user?.skillLevel || "Beginner"
  );
  const [timezone, setTimezone] = useState(user?.timezone || "Asia/Karachi");
  const [avatarUrl, setAvatarUrl] = useState(user?.avatarUrl || "");
  const [isSavingProfile, setIsSavingProfile] = useState(false);

  const [orders, setOrders] = useState<BillingOrderItem[]>([]);
  const [selectedReceipt, setSelectedReceipt] =
    useState<BillingOrderItem | null>(null);
  const selectedReceiptDialogRef = useDialogA11y<HTMLDivElement>(Boolean(selectedReceipt), () =>
    setSelectedReceipt(null)
  );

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
        setOrders(res.orders);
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
    if (!["image/png", "image/jpeg", "image/webp"].includes(file.type)) {
      showToast("Please pick a PNG, JPEG, or WebP photo.");
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      showToast("Please pick a profile photo under 10 MB.");
      return;
    }
    void resizeAvatar(file)
      .then((dataUrl) => {
        setAvatarUrl(dataUrl);
        showToast("Avatar preview updated — click Save Profile Changes to apply.");
      })
      .catch(() => showToast("Could not read that image. Please try another photo."));
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSavingProfile(true);
    const res = await updateProfile({
      name: name.trim() || user?.name || "Student",
      skillLevel,
      timezone,
      avatarUrl,
    });
    setIsSavingProfile(false);
    showToast(
      res.ok
        ? "Profile preferences & timezone synced!"
        : res.error || "Could not save profile changes."
    );
  };

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentPassword || newPassword.length < 8) {
      setPasswordFeedback({
        type: "error",
        text: "Enter your current password and a new password of at least 8 characters.",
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

  const field = "w-full min-h-[48px] rounded border border-[#CDB8AC] bg-white px-4 text-base focus:border-[#B54E30] focus-visible:outline-none";
  const label = "block text-[13px] font-semibold mb-[7px]";
  const card = "bg-white border border-[#EADCD2] rounded-[10px] p-[clamp(20px,2.6vw,32px)] flex flex-col gap-5";
  const initials = (name || "M").split(/\s+/).map((w) => w[0]).slice(0, 2).join("").toUpperCase();
  const statusTag = (st: BillingOrderItem["status"]) =>
    st === "approved" ? "bg-[#E5EDE1] text-[#4E6248]" : st === "pending" ? "bg-[#FBF4EE] text-[#7E3118]" : "bg-[#FBE9E4] text-[#8A2E17]";

  return (
    <div className="flex flex-col gap-8">
      <h1 className="m-h2">Settings</h1>
      <div className="flex flex-wrap gap-6 items-start">
        <form onSubmit={handleSaveProfile} className={`${card} flex-[1_1_380px] min-w-0`}>
          <div>
            <h2 className="m-h3">Profile</h2>
            <p className="m-0 mt-1 text-[15px] text-[#6E5B53]">Mimsy sees this before a live session.</p>
          </div>
          <div className="flex items-center gap-4">
            <span className="w-[72px] h-[72px] rounded-full overflow-hidden bg-[#3A241D] text-white text-[20px] font-semibold flex items-center justify-center flex-none">
              {avatarUrl ? <img src={avatarUrl} alt="" className="w-full h-full object-cover" /> : initials}
            </span>
            <label className="m-btn m-btn-outline cursor-pointer">
              <Camera className="w-4 h-4" aria-hidden="true" />Change photo
              <input type="file" accept="image/png,image/jpeg,image/webp" className="sr-only" onChange={handleAvatarUpload} />
            </label>
          </div>
          <div><label htmlFor="set-name" className={label}>Full name</label><input id="set-name" value={name} onChange={(e) => setName(e.target.value)} className={field} /></div>
          <div><label htmlFor="set-email" className={label}>Email address</label><input id="set-email" value={user?.email || ""} readOnly className={`${field} bg-[#FBF4EE] text-[#6E5B53]`} /></div>
          <div>
            <label htmlFor="set-skill" className={label}>Skill level</label>
            <select id="set-skill" value={skillLevel} onChange={(e) => setSkillLevel(e.target.value as SkillLevelChoice)} className={field}>
              <option value="Beginner">Beginner</option>
              <option value="Advanced">Advanced</option>
            </select>
          </div>
          <div>
            <label htmlFor="set-tz" className={label}>Timezone</label>
            <select id="set-tz" value={timezone} onChange={(e) => setTimezone(e.target.value)} className={field}>
              {TIMEZONE_OPTIONS.map((tz) => (<option key={tz.value} value={tz.value}>{tz.label}</option>))}
            </select>
            <p className="m-0 mt-2 text-[14px] text-[#6E5B53]">Session times everywhere follow this.</p>
          </div>
          <div><button type="submit" disabled={isSavingProfile} className="m-btn m-btn-clay disabled:opacity-60">{isSavingProfile ? "Saving..." : "Save changes"}</button></div>
        </form>

        <div className="flex-[1.3_1_460px] min-w-0 flex flex-col gap-6">
          <section className={card}>
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <h2 className="m-h3">Payment history</h2>
                <p className="m-0 mt-1 text-[15px] text-[#6E5B53]">Invoices are ready once a payment is approved.</p>
              </div>
              {lifetimeTotals.pkr > 0 && <span className="text-[15px] font-semibold">Total Rs {lifetimeTotals.pkr.toLocaleString()}</span>}
            </div>
            {orders.length === 0 ? (
              <p className="m-0 text-[15px] text-[#6E5B53]">No payments yet.</p>
            ) : (
              <div className="overflow-x-auto rounded-md border border-[#EADCD2]">
                <table className="w-full min-w-[560px] border-collapse text-left text-[15px]">
                  <thead><tr className="bg-[#FBF4EE]">{["Date", "Item", "Amount", "Status", "Invoice"].map((h) => (<th key={h} scope="col" className="px-4 py-3 font-semibold">{h}</th>))}</tr></thead>
                  <tbody>
                    {orders.map((o) => (
                      <tr key={o.id} className="border-t border-dashed border-[#EADCD2]">
                        <td className="px-4 py-3 whitespace-nowrap">{new Date(o.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}</td>
                        <td className="px-4 py-3">{o.itemTitle}</td>
                        <td className="px-4 py-3 whitespace-nowrap">Rs {Number(o.amountPKR).toLocaleString()}</td>
                        <td className="px-4 py-3"><span className={`m-tag ${statusTag(o.status)}`}>{o.status === "approved" ? "Approved" : o.status === "pending" ? "Pending" : "Rejected"}</span></td>
                        <td className="px-4 py-3">{o.status === "approved" ? <button type="button" onClick={() => setSelectedReceipt(o)} className="font-semibold text-[#B54E30] underline underline-offset-4">Download</button> : <span className="text-[#6E5B53]">Not ready</span>}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          <form onSubmit={handleUpdatePassword} className={card}>
            <div>
              <h2 className="m-h3">Password</h2>
              <p className="m-0 mt-1 text-[15px] text-[#6E5B53]">Use at least 8 characters.</p>
            </div>
            {[
              { id: "cur-pw", lbl: "Current password", val: currentPassword, set: setCurrentPassword, show: showCurrentPassword, toggle: setShowCurrentPassword, ph: "Enter current password" },
              { id: "new-pw", lbl: "New password", val: newPassword, set: setNewPassword, show: showNewPassword, toggle: setShowNewPassword, ph: "Enter new password" },
            ].map((f) => (
              <div key={f.id}>
                <label htmlFor={f.id} className={label}>{f.lbl}</label>
                <div className="relative">
                  <input id={f.id} type={f.show ? "text" : "password"} value={f.val} onChange={(e) => f.set(e.target.value)} placeholder={f.ph} className={`${field} pr-12`} />
                  <button type="button" onClick={() => f.toggle(!f.show)} aria-label={f.show ? "Hide password" : "Show password"} className="absolute right-1 top-1/2 -translate-y-1/2 w-11 h-11 flex items-center justify-center text-[#6E5B53]">{f.show ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}</button>
                </div>
              </div>
            ))}
            {passwordFeedback && <p role="status" className={`m-0 rounded-md px-4 py-3 text-[15px] font-semibold ${passwordFeedback.type === "ok" ? "bg-[#E5EDE1] text-[#4E6248]" : "bg-[#FBE9E4] text-[#8A2E17]"}`}>{passwordFeedback.text}</p>}
            <div><button type="submit" disabled={isUpdatingPassword} className="m-btn m-btn-outline disabled:opacity-60"><Lock className="w-4 h-4" aria-hidden="true" />{isUpdatingPassword ? "Updating..." : "Change password"}</button></div>
          </form>
        </div>
      </div>

      {/* Printable Receipt Summary Modal */}
      {selectedReceipt && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#261A17]/55 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="receipt-summary-title"
        >
          <div ref={selectedReceiptDialogRef} tabIndex={-1} className="m-reveal outline-none w-full max-w-md rounded-[10px] bg-white shadow-[0_30px_80px_rgba(38,26,23,.35)] overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 bg-[#FBF4EE] border-b border-[#E6D6CC]">
              <div>
                <p className="text-[11px] font-semibold text-[#9A4B30]">
                  Mimsy Payment Invoice
                </p>
                <h3
                  id="receipt-summary-title"
                  className="m-serif text-[22px] leading-[1.25] text-[#261A17]"
                >
                  {selectedReceipt.itemTitle}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedReceipt(null)}
                aria-label="Close receipt modal"
                className="p-1.5 rounded-full text-[#6E5B53] hover:bg-[#E6D6CC]/60"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-3 text-sm">
              <div className="flex justify-between gap-3 py-1.5 border-b border-[#EADCD2]">
                <span className="text-[#6E5B53]">Transaction Ref</span>
                <span className="font-mono font-semibold text-[#261A17]">
                  {selectedReceipt.transactionId || selectedReceipt.id}
                </span>
              </div>
              <div className="flex justify-between gap-3 py-1.5 border-b border-[#EADCD2]">
                <span className="text-[#6E5B53]">Date</span>
                <span className="font-medium text-[#261A17]">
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
              <div className="flex justify-between gap-3 py-1.5 border-b border-[#EADCD2]">
                <span className="text-[#6E5B53]">Payment Channel</span>
                <span className="font-medium text-[#261A17]">
                  {formatOrderMethod(selectedReceipt.paymentMethod)}
                </span>
              </div>
              <div className="flex justify-between gap-3 py-1.5 border-b border-[#EADCD2]">
                <span className="text-[#6E5B53]">Tier / Access</span>
                <span className="font-medium text-[#261A17] capitalize">
                  {selectedReceipt.tier}
                </span>
              </div>
              <div className="flex justify-between gap-3 py-1.5">
                <span className="text-[#6E5B53]">Total Amount</span>
                <span className="m-serif text-[18px] text-[#B54E30]">
                  ${selectedReceipt.amountUSD.toFixed(2)} USD (PKR{" "}
                  {selectedReceipt.amountPKR.toLocaleString()})
                </span>
              </div>

              <div className="pt-3 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedReceipt(null)}
                  className="rounded-full border border-[#DFC7BA] px-4 py-2 text-xs font-semibold text-[#6E5B53] hover:bg-[#FBF4EE]"
                >
                  Close
                </button>
                <button
                  type="button"
                  onClick={() => handleDownloadPrintableReceipt(selectedReceipt)}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#B54E30] hover:bg-[#7E3118] text-white px-5 py-2 text-xs font-semibold"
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
