"use client";

import React, { useEffect, useState } from "react";
import {
  CheckCircle2,
  CreditCard,
  Eye,
  EyeOff,
  KeyRound,
  Landmark,
  RefreshCw,
  ShieldCheck,
  Smartphone,
  X,
} from "lucide-react";
import { MediaPlaceholder } from "@/components/MediaPlaceholder";
import {
  type AdminStudioSettings,
  FALLBACK_ADMIN_STUDIO_SETTINGS,
} from "@/data/adminSettings";
import {
  fetchAdminStudioSettingsApi,
  updateAdminGeneralSettingsApi,
  updateAdminSecuritySettingsApi,
} from "@/lib/api";

const TIMEZONE_LOCATIONS = [
  "China (Asia/Shanghai GMT+8)",
  "Pakistan (Asia/Karachi PKT GMT+5)",
  "United Kingdom (Europe/London GMT+0)",
  "US East Coast (America/New_York EST GMT-5)",
];

export default function AdminStudioSettingsPage() {
  const [settings, setSettings] = useState<AdminStudioSettings>(
    FALLBACK_ADMIN_STUDIO_SETTINGS
  );
  const [showAccessKey, setShowAccessKey] = useState(false);

  // Security password state
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [showCurrentPwd, setShowCurrentPwd] = useState(false);
  const [showNewPwd, setShowNewPwd] = useState(false);

  const [isSavingPayments, setIsSavingPayments] = useState(false);
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [isSavingSecurity, setIsSavingSecurity] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetchAdminStudioSettingsApi().then((res) => {
      if (!active) return;
      if (res.source === "api") {
        setSettings(res.settings);
      }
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

  const handleSavePayments = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSavingPayments(true);
    const res = await updateAdminGeneralSettingsApi({
      usdToPkrRate: settings.usdToPkrRate,
      receivingAccounts: settings.receivingAccounts,
      paymentInstructionsNote: settings.paymentInstructionsNote,
    });
    setIsSavingPayments(false);

    if (!res.ok) {
      showToast(res.message || "Could not save payment settings.");
      return;
    }
    showToast(
      "Saved payment receiving accounts & synced student checkout modals!"
    );
  };

  const handleSaveStudioProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSavingProfile(true);
    const res = await updateAdminGeneralSettingsApi({
      instructorName: settings.instructorName,
      contactEmail: settings.contactEmail,
      studioLocation: settings.studioLocation,
    });
    setIsSavingProfile(false);

    if (!res.ok) {
      showToast(res.message || "Could not update studio profile.");
      return;
    }
    showToast("Updated instructor studio profile & timezone!");
  };

  const handleGenerateNewKey = () => {
    const randomSix = String(Math.floor(100000 + Math.random() * 900000));
    setSettings((prev) => ({ ...prev, adminAccessKey: randomSix }));
    setShowAccessKey(true);
    showToast(
      `Generated new 6-digit key (${randomSix}) — click Update Security Credentials to save.`
    );
  };

  const handleSaveSecurity = async (e: React.FormEvent) => {
    e.preventDefault();
    const keyVal = (settings.adminAccessKey || "").trim();
    if (keyVal && !/^\d{6}$/.test(keyVal)) {
      showToast("Admin 6-digit key must contain exactly 6 digits.");
      return;
    }

    setIsSavingSecurity(true);
    const res = await updateAdminSecuritySettingsApi({
      newAccessKey: keyVal || undefined,
      currentPassword: currentPassword || undefined,
      newPassword: newPassword || undefined,
    });
    setIsSavingSecurity(false);

    if (!res.ok) {
      showToast(res.message || "Could not update security credentials.");
      return;
    }

    setCurrentPassword("");
    setNewPassword("");
    showToast(res.message || "Updated admin security credentials!");
  };

  const previewPKR = Math.round(10 * (Number(settings.usdToPkrRate) || 278));

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#231915]">
          Studio Settings, Payment Accounts &amp; Security
        </h1>
        <p className="text-sm text-[#5E504A] mt-1">
          Manage your receiving Bank / JazzCash / EasyPaisa accounts,
          dual-currency rate, and administrator security.
        </p>
      </div>

      {/* 2-Column Settings Workspace */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Left 7 Columns — Local & International Receiving Accounts */}
        <form
          onSubmit={handleSavePayments}
          className="xl:col-span-7 bg-white border border-[#EFE4DD] rounded-2xl p-6 shadow-xs space-y-5"
        >
          <div>
            <h2 className="font-serif text-xl font-bold text-[#231915]">
              Payment Receiving Accounts (Student Checkout Sync)
            </h2>
            <p className="text-xs sm:text-sm text-[#5E504A] mt-0.5">
              Changes saved here automatically update the payment details shown
              to students during receipt checkout.
            </p>
          </div>

          {/* Dual Currency Rate Strip */}
          <div className="bg-[#F4E7E0]/75 border border-[#EBD7CC] rounded-xl p-4 my-4 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <label
                htmlFor="usd-pkr-rate"
                className="text-xs sm:text-sm font-bold text-[#231915]"
              >
                Base Exchange Rate (USD → PKR):
              </label>
              <input
                id="usd-pkr-rate"
                type="number"
                min={1}
                value={settings.usdToPkrRate}
                onChange={(e) =>
                  setSettings((prev) => ({
                    ...prev,
                    usdToPkrRate: Number(e.target.value) || 278,
                  }))
                }
                className="w-24 rounded-lg border border-[#E5D8D0] bg-white px-3 py-1.5 text-sm font-bold text-[#231915] focus:border-[#C86442] focus:outline-none"
              />
            </div>

            <span className="rounded-full bg-white border border-[#EBD7CC] px-3.5 py-1 text-xs font-semibold text-[#C86442]">
              $10.00 USD = PKR {previewPKR.toLocaleString()}
            </span>
          </div>

          {/* 3 Clean Account Cards */}
          <div className="space-y-4">
            {/* 1. Local Bank Transfer */}
            <div className="rounded-2xl bg-[#FAF6F2] border border-[#EFE4DD] p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-2 font-serif font-bold text-base text-[#231915]">
                  <Landmark className="w-4 h-4 text-[#C86442]" />
                  Local Bank Transfer ({settings.receivingAccounts.bankTransfer.bankName})
                </span>
                <button
                  type="button"
                  role="switch"
                  aria-checked={settings.receivingAccounts.bankTransfer.enabled}
                  onClick={() =>
                    setSettings((prev) => ({
                      ...prev,
                      receivingAccounts: {
                        ...prev.receivingAccounts,
                        bankTransfer: {
                          ...prev.receivingAccounts.bankTransfer,
                          enabled: !prev.receivingAccounts.bankTransfer.enabled,
                        },
                      },
                    }))
                  }
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                    settings.receivingAccounts.bankTransfer.enabled
                      ? "bg-[#4D5E46]"
                      : "bg-[#D5C2B7]"
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      settings.receivingAccounts.bankTransfer.enabled
                        ? "translate-x-6"
                        : "translate-x-1"
                    }`}
                  />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div>
                  <label className="block font-semibold text-[#5E504A] mb-1">
                    Bank Name
                  </label>
                  <input
                    type="text"
                    value={settings.receivingAccounts.bankTransfer.bankName}
                    onChange={(e) =>
                      setSettings((prev) => ({
                        ...prev,
                        receivingAccounts: {
                          ...prev.receivingAccounts,
                          bankTransfer: {
                            ...prev.receivingAccounts.bankTransfer,
                            bankName: e.target.value,
                          },
                        },
                      }))
                    }
                    className="w-full rounded-xl border border-[#E5D8D0] bg-white px-3 py-2 text-sm text-[#231915]"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-[#5E504A] mb-1">
                    Account Title
                  </label>
                  <input
                    type="text"
                    value={settings.receivingAccounts.bankTransfer.accountTitle}
                    onChange={(e) =>
                      setSettings((prev) => ({
                        ...prev,
                        receivingAccounts: {
                          ...prev.receivingAccounts,
                          bankTransfer: {
                            ...prev.receivingAccounts.bankTransfer,
                            accountTitle: e.target.value,
                          },
                        },
                      }))
                    }
                    className="w-full rounded-xl border border-[#E5D8D0] bg-white px-3 py-2 text-sm text-[#231915]"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-[#5E504A] mb-1">
                    Account Number
                  </label>
                  <input
                    type="text"
                    value={settings.receivingAccounts.bankTransfer.accountNumber}
                    onChange={(e) =>
                      setSettings((prev) => ({
                        ...prev,
                        receivingAccounts: {
                          ...prev.receivingAccounts,
                          bankTransfer: {
                            ...prev.receivingAccounts.bankTransfer,
                            accountNumber: e.target.value,
                          },
                        },
                      }))
                    }
                    className="w-full rounded-xl border border-[#E5D8D0] bg-white px-3 py-2 font-mono text-xs sm:text-sm text-[#231915]"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-[#5E504A] mb-1">
                    IBAN
                  </label>
                  <input
                    type="text"
                    value={settings.receivingAccounts.bankTransfer.iban}
                    onChange={(e) =>
                      setSettings((prev) => ({
                        ...prev,
                        receivingAccounts: {
                          ...prev.receivingAccounts,
                          bankTransfer: {
                            ...prev.receivingAccounts.bankTransfer,
                            iban: e.target.value,
                          },
                        },
                      }))
                    }
                    className="w-full rounded-xl border border-[#E5D8D0] bg-white px-3 py-2 font-mono text-xs sm:text-sm text-[#231915]"
                  />
                </div>
              </div>
            </div>

            {/* 2. JazzCash Mobile Wallet */}
            <div className="rounded-2xl bg-[#FAF6F2] border border-[#EFE4DD] p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-2 font-serif font-bold text-base text-[#231915]">
                  <Smartphone className="w-4 h-4 text-[#C86442]" />
                  JazzCash Mobile Wallet
                </span>
                <button
                  type="button"
                  role="switch"
                  aria-checked={settings.receivingAccounts.jazzCash.enabled}
                  onClick={() =>
                    setSettings((prev) => ({
                      ...prev,
                      receivingAccounts: {
                        ...prev.receivingAccounts,
                        jazzCash: {
                          ...prev.receivingAccounts.jazzCash,
                          enabled: !prev.receivingAccounts.jazzCash.enabled,
                        },
                      },
                    }))
                  }
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                    settings.receivingAccounts.jazzCash.enabled
                      ? "bg-[#4D5E46]"
                      : "bg-[#D5C2B7]"
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      settings.receivingAccounts.jazzCash.enabled
                        ? "translate-x-6"
                        : "translate-x-1"
                    }`}
                  />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div>
                  <label className="block font-semibold text-[#5E504A] mb-1">
                    Account Title
                  </label>
                  <input
                    type="text"
                    value={settings.receivingAccounts.jazzCash.accountTitle}
                    onChange={(e) =>
                      setSettings((prev) => ({
                        ...prev,
                        receivingAccounts: {
                          ...prev.receivingAccounts,
                          jazzCash: {
                            ...prev.receivingAccounts.jazzCash,
                            accountTitle: e.target.value,
                          },
                        },
                      }))
                    }
                    className="w-full rounded-xl border border-[#E5D8D0] bg-white px-3 py-2 text-sm text-[#231915]"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-[#5E504A] mb-1">
                    JazzCash Mobile Number
                  </label>
                  <input
                    type="text"
                    value={settings.receivingAccounts.jazzCash.mobileNumber}
                    onChange={(e) =>
                      setSettings((prev) => ({
                        ...prev,
                        receivingAccounts: {
                          ...prev.receivingAccounts,
                          jazzCash: {
                            ...prev.receivingAccounts.jazzCash,
                            mobileNumber: e.target.value,
                          },
                        },
                      }))
                    }
                    className="w-full rounded-xl border border-[#E5D8D0] bg-white px-3 py-2 font-mono text-sm text-[#231915]"
                  />
                </div>
              </div>
            </div>

            {/* 3. EasyPaisa Mobile Wallet */}
            <div className="rounded-2xl bg-[#FAF6F2] border border-[#EFE4DD] p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-2 font-serif font-bold text-base text-[#231915]">
                  <CreditCard className="w-4 h-4 text-[#C86442]" />
                  EasyPaisa Mobile Wallet
                </span>
                <button
                  type="button"
                  role="switch"
                  aria-checked={settings.receivingAccounts.easyPaisa.enabled}
                  onClick={() =>
                    setSettings((prev) => ({
                      ...prev,
                      receivingAccounts: {
                        ...prev.receivingAccounts,
                        easyPaisa: {
                          ...prev.receivingAccounts.easyPaisa,
                          enabled: !prev.receivingAccounts.easyPaisa.enabled,
                        },
                      },
                    }))
                  }
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                    settings.receivingAccounts.easyPaisa.enabled
                      ? "bg-[#4D5E46]"
                      : "bg-[#D5C2B7]"
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      settings.receivingAccounts.easyPaisa.enabled
                        ? "translate-x-6"
                        : "translate-x-1"
                    }`}
                  />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div>
                  <label className="block font-semibold text-[#5E504A] mb-1">
                    Account Title
                  </label>
                  <input
                    type="text"
                    value={settings.receivingAccounts.easyPaisa.accountTitle}
                    onChange={(e) =>
                      setSettings((prev) => ({
                        ...prev,
                        receivingAccounts: {
                          ...prev.receivingAccounts,
                          easyPaisa: {
                            ...prev.receivingAccounts.easyPaisa,
                            accountTitle: e.target.value,
                          },
                        },
                      }))
                    }
                    className="w-full rounded-xl border border-[#E5D8D0] bg-white px-3 py-2 text-sm text-[#231915]"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-[#5E504A] mb-1">
                    EasyPaisa Mobile Number
                  </label>
                  <input
                    type="text"
                    value={settings.receivingAccounts.easyPaisa.mobileNumber}
                    onChange={(e) =>
                      setSettings((prev) => ({
                        ...prev,
                        receivingAccounts: {
                          ...prev.receivingAccounts,
                          easyPaisa: {
                            ...prev.receivingAccounts.easyPaisa,
                            mobileNumber: e.target.value,
                          },
                        },
                      }))
                    }
                    className="w-full rounded-xl border border-[#E5D8D0] bg-white px-3 py-2 font-mono text-sm text-[#231915]"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Checkout Transfer Note */}
          <div>
            <label
              htmlFor="transfer-instructions-note"
              className="block text-xs font-semibold uppercase tracking-wide text-[#5E504A] mb-1.5"
            >
              Student Transfer Instructions
            </label>
            <textarea
              id="transfer-instructions-note"
              rows={2}
              value={settings.paymentInstructionsNote}
              onChange={(e) =>
                setSettings((prev) => ({
                  ...prev,
                  paymentInstructionsNote: e.target.value,
                }))
              }
              className="w-full rounded-xl border border-[#E5D8D0] bg-[#FAF6F2] p-3 text-sm text-[#231915] focus:border-[#C86442] focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={isSavingPayments}
            className="rounded-xl bg-[#C86442] hover:bg-[#B25333] disabled:opacity-60 text-white px-6 py-2.5 text-sm font-semibold shadow-xs transition-colors"
          >
            {isSavingPayments
              ? "Saving Accounts..."
              : "Save Payment & Currency Settings"}
          </button>
        </form>

        {/* Right 5 Columns — Studio Profile + Security */}
        <div className="xl:col-span-5 space-y-6">
          {/* Top Card — Instructor Studio Profile & China Sync */}
          <form
            onSubmit={handleSaveStudioProfile}
            className="bg-white border border-[#EFE4DD] rounded-2xl p-6 mb-6 shadow-xs space-y-4"
          >
            <h2 className="font-serif text-xl font-bold text-[#231915]">
              Instructor Studio Profile &amp; China Sync
            </h2>

            <div className="flex items-center gap-4 pb-3 border-b border-[#F4E7E0]">
              <div className="h-14 w-14 shrink-0">
                <MediaPlaceholder
                  type="portrait"
                  aspectClassName="aspect-square"
                  compact
                  label="Mimsy"
                  className="rounded-full h-full w-full"
                />
              </div>
              <div>
                <p className="font-serif font-bold text-base text-[#231915]">
                  {settings.instructorName}
                </p>
                <span className="inline-flex items-center gap-1 rounded-full bg-[#DCE3D6] px-2.5 py-0.5 text-[11px] font-semibold text-[#4D5E46]">
                  Founder • Host Admin
                </span>
              </div>
            </div>

            <div className="space-y-3">
              <div>
                <label
                  htmlFor="studio-instructor-name"
                  className="block text-xs font-semibold uppercase tracking-wide text-[#5E504A] mb-1"
                >
                  Instructor Name
                </label>
                <input
                  id="studio-instructor-name"
                  type="text"
                  value={settings.instructorName}
                  onChange={(e) =>
                    setSettings((prev) => ({
                      ...prev,
                      instructorName: e.target.value,
                    }))
                  }
                  className="w-full rounded-xl border border-[#E5D8D0] bg-white px-3.5 py-2 text-sm text-[#231915]"
                />
              </div>

              <div>
                <label
                  htmlFor="studio-admin-email"
                  className="block text-xs font-semibold uppercase tracking-wide text-[#5E504A] mb-1"
                >
                  Admin Login Email
                </label>
                <input
                  id="studio-admin-email"
                  type="email"
                  value={settings.contactEmail}
                  onChange={(e) =>
                    setSettings((prev) => ({
                      ...prev,
                      contactEmail: e.target.value,
                    }))
                  }
                  className="w-full rounded-xl border border-[#E5D8D0] bg-white px-3.5 py-2 text-sm text-[#231915]"
                />
              </div>

              <div>
                <label
                  htmlFor="studio-location-select"
                  className="block text-xs font-semibold uppercase tracking-wide text-[#5E504A] mb-1"
                >
                  Primary Studio Timezone
                </label>
                <select
                  id="studio-location-select"
                  value={settings.studioLocation}
                  onChange={(e) =>
                    setSettings((prev) => ({
                      ...prev,
                      studioLocation: e.target.value,
                    }))
                  }
                  className="w-full rounded-xl border border-[#E5D8D0] bg-white px-3.5 py-2 text-sm text-[#231915]"
                >
                  {TIMEZONE_LOCATIONS.map((loc) => (
                    <option key={loc} value={loc}>
                      {loc}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <button
              type="submit"
              disabled={isSavingProfile}
              className="rounded-xl border border-[#DFC7BA] bg-[#FAF6F2] hover:border-[#C86442] text-[#231915] font-semibold text-sm px-5 py-2.5 transition-colors"
            >
              {isSavingProfile ? "Updating..." : "Update Studio Profile"}
            </button>
          </form>

          {/* Bottom Card — Administrator Security & 2FA Access Key */}
          <form
            onSubmit={handleSaveSecurity}
            className="bg-white border border-[#EFE4DD] rounded-2xl p-6 shadow-xs space-y-4"
          >
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-serif text-xl font-bold text-[#231915]">
                Security &amp; 6-Digit Access Key
              </h2>
              <ShieldCheck className="w-5 h-5 text-[#4D5E46]" />
            </div>

            {/* 2FA Secret Key Box */}
            <div className="bg-[#F9EFEA] border border-[#EBD7CC] rounded-xl p-4 my-3 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#231915]">
                  <KeyRound className="w-3.5 h-3.5 text-[#C86442]" />
                  Secret Admin 2FA Access Key
                </span>
                <button
                  type="button"
                  onClick={() => setShowAccessKey((prev) => !prev)}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#C86442] hover:underline"
                >
                  {showAccessKey ? (
                    <>
                      <EyeOff className="w-3.5 h-3.5" /> Hide
                    </>
                  ) : (
                    <>
                      <Eye className="w-3.5 h-3.5" /> Reveal
                    </>
                  )}
                </button>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2">
                <input
                  type={showAccessKey ? "text" : "password"}
                  maxLength={6}
                  value={settings.adminAccessKey || "831740"}
                  onChange={(e) =>
                    setSettings((prev) => ({
                      ...prev,
                      adminAccessKey: e.target.value.replace(/\D/g, "").slice(0, 6),
                    }))
                  }
                  aria-label="6-digit admin access key"
                  className="w-32 rounded-lg border border-[#DFC7BA] bg-white px-3 py-2 font-mono text-base font-bold tracking-widest text-[#231915] text-center"
                />

                <button
                  type="button"
                  onClick={handleGenerateNewKey}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#C86442] bg-white hover:bg-[#FAF6F2] px-3 py-2 text-xs font-semibold text-[#C86442] transition-colors"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  Generate New 6-Digit Key
                </button>
              </div>
            </div>

            <div className="space-y-3">
              <div>
                <label
                  htmlFor="admin-current-password"
                  className="block text-xs font-semibold uppercase tracking-wide text-[#5E504A] mb-1"
                >
                  Current Admin Password
                </label>
                <div className="relative">
                  <input
                    id="admin-current-password"
                    type={showCurrentPwd ? "text" : "password"}
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    placeholder="Enter current password to rotate"
                    className="w-full rounded-xl border border-[#E5D8D0] bg-white pl-3.5 pr-10 py-2 text-sm text-[#231915]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowCurrentPwd((prev) => !prev)}
                    aria-label="Toggle current admin password visibility"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#7D6C63]"
                  >
                    {showCurrentPwd ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              <div>
                <label
                  htmlFor="admin-new-password"
                  className="block text-xs font-semibold uppercase tracking-wide text-[#5E504A] mb-1"
                >
                  New Admin Password
                </label>
                <div className="relative">
                  <input
                    id="admin-new-password"
                    type={showNewPwd ? "text" : "password"}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Minimum 6 characters (optional)"
                    className="w-full rounded-xl border border-[#E5D8D0] bg-white pl-3.5 pr-10 py-2 text-sm text-[#231915]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPwd((prev) => !prev)}
                    aria-label="Toggle new admin password visibility"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#7D6C63]"
                  >
                    {showNewPwd ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={isSavingSecurity}
              className="w-full rounded-xl bg-[#C86442] hover:bg-[#B25333] disabled:opacity-60 text-white py-2.5 text-sm font-semibold shadow-xs transition-colors"
            >
              {isSavingSecurity
                ? "Updating Security..."
                : "Update Security Credentials"}
            </button>
          </form>
        </div>
      </div>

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
