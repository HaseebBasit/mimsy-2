"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Eye,
  EyeOff,
  HelpCircle,
  KeyRound,
  Lock,
  ShieldCheck,
} from "lucide-react";
import { MediaPlaceholder } from "@/components/MediaPlaceholder";
import { MimsyMark } from "@/components/MimsyLogo";
import { getStoredAdminToken, loginAdminApi } from "@/lib/api";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [accessDigits, setAccessDigits] = useState<string[]>([
    "",
    "",
    "",
    "",
    "",
    "",
  ]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [helperNotice, setHelperNotice] = useState("");

  const digitRefs = useRef<Array<HTMLInputElement | null>>([]);

  useEffect(() => {
    const token = getStoredAdminToken();
    if (token) {
      router.replace("/admin");
    }
  }, [router]);

  const handleDigitChange = (index: number, rawValue: string) => {
    const cleaned = rawValue.replace(/\D/g, "");
    if (!cleaned) {
      setAccessDigits((prev) => {
        const next = [...prev];
        next[index] = "";
        return next;
      });
      return;
    }

    // Handle multi-digit input (e.g. mobile autofill / paste)
    if (cleaned.length > 1) {
      const chars = cleaned.slice(0, 6).split("");
      setAccessDigits((prev) => {
        const next = [...prev];
        for (let i = 0; i < chars.length && index + i < 6; i++) {
          next[index + i] = chars[i];
        }
        return next;
      });
      const focusIdx = Math.min(5, index + chars.length);
      digitRefs.current[focusIdx]?.focus();
      return;
    }

    setAccessDigits((prev) => {
      const next = [...prev];
      next[index] = cleaned;
      return next;
    });
    if (index < 5) {
      digitRefs.current[index + 1]?.focus();
    }
  };

  const handleDigitKeyDown = (
    index: number,
    e: React.KeyboardEvent<HTMLInputElement>
  ) => {
    if (e.key === "Backspace" && !accessDigits[index] && index > 0) {
      digitRefs.current[index - 1]?.focus();
    } else if (e.key === "ArrowLeft" && index > 0) {
      digitRefs.current[index - 1]?.focus();
    } else if (e.key === "ArrowRight" && index < 5) {
      digitRefs.current[index + 1]?.focus();
    }
  };

  const handleDigitPaste = (
    e: React.ClipboardEvent<HTMLInputElement>,
    startIndex: number
  ) => {
    e.preventDefault();
    const pasted = e.clipboardData
      .getData("text")
      .replace(/\D/g, "")
      .slice(0, 6);
    if (!pasted) return;

    const chars = pasted.split("");
    setAccessDigits((prev) => {
      const next = [...prev];
      const base = chars.length === 6 ? 0 : startIndex;
      for (let i = 0; i < chars.length && base + i < 6; i++) {
        next[base + i] = chars[i];
      }
      return next;
    });

    const targetIdx = Math.min(
      5,
      (chars.length === 6 ? 0 : startIndex) + chars.length - 1
    );
    digitRefs.current[targetIdx]?.focus();
  };

  const handleFillDemoCredentials = () => {
    setEmail("admin@mimsy.crafts.com");
    setPassword("MimsyAdmin@2026");
    setAccessDigits(["8", "3", "1", "7", "4", "0"]);
    setErrorMsg("");
    setHelperNotice(
      "Filled demo instructor admin credentials and 6-digit access key."
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const accessKey = accessDigits.join("");
    if (!email.trim() || !password) {
      setErrorMsg("Please enter your administrator email and password.");
      return;
    }
    if (accessKey.length !== 6) {
      setErrorMsg("Please enter the complete 6-digit Secret Admin Access Key.");
      return;
    }

    setErrorMsg("");
    setHelperNotice("");
    setIsSubmitting(true);

    const res = await loginAdminApi({
      email: email.trim(),
      password,
      accessKey,
    });

    setIsSubmitting(false);

    if (!res.ok) {
      setErrorMsg(
        res.error || "Unable to verify administrator credentials."
      );
      return;
    }

    router.push("/admin");
  };

  return (
    <div className="min-h-screen bg-[#FAF6F2] text-[#231915] flex flex-col justify-between">
      {/* 1. Top Security Header */}
      <header className="w-full border-b border-[#EFE4DD] bg-[#FAF6F2]">
        <div className="max-w-6xl mx-auto py-4 px-6 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <MimsyMark color="#C86442" size={38} />
            <div>
              <p className="font-serif font-bold text-base sm:text-lg tracking-wide text-[#231915] leading-tight">
                MIMSY ADMIN PORTAL
              </p>
              <p className="text-xs font-medium text-[#5E504A]">
                Restricted Instructor Access 🔒
              </p>
            </div>
          </div>

          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-[#5E504A] hover:text-[#C86442] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            ← Back to Public Storefront &amp; Courses
          </Link>

          <div className="flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-2 rounded-full bg-[#DCE3D6] px-3.5 py-1.5 text-xs font-semibold text-[#4D5E46]">
              <span className="h-2 w-2 rounded-full bg-[#4D5E46]" />
              Server Status: Operational (Secure SSL)
            </span>
            <button
              type="button"
              onClick={() =>
                setHelperNotice(
                  "IT Helpdesk: Contact studio-support@mimsy.crafts.com or use 'Fill Demo Admin Credentials' below for local testing."
                )
              }
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#C86442] hover:underline"
            >
              <HelpCircle className="w-3.5 h-3.5" />
              Support / IT Helpdesk
            </button>
          </div>
        </div>
      </header>

      {/* 2. Main Split-Screen Admin Terminal Card */}
      <main className="px-4 sm:px-6 flex-1 flex flex-col justify-center">
        <div className="w-full max-w-5xl mx-auto my-8 bg-white border border-[#EFE4DD] rounded-2xl shadow-sm overflow-hidden grid grid-cols-1 lg:grid-cols-12">
          {/* Left Column (5 Columns) — Soft Blush Operational Terminal */}
          <aside className="lg:col-span-5 bg-[#F4E7E0] p-8 flex flex-col justify-between gap-6">
            <div className="space-y-5">
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#231915] text-center">
                Mimsy Crafts Admin Terminal
              </h2>

              <div className="flex justify-center py-2">
                <div className="h-24 w-24 rounded-full bg-white/80 border border-[#EBD7CC] shadow-xs flex items-center justify-center">
                  <MimsyMark color="#C86442" size={56} />
                </div>
              </div>

              {/* Instructor Identity Card */}
              <div className="bg-white/90 border border-[#EBD7CC] rounded-xl p-3.5 flex items-center gap-3 my-4">
                <div className="h-12 w-12 shrink-0">
                  <MediaPlaceholder
                    type="portrait"
                    aspectClassName="aspect-square"
                    compact
                    label="Mimsy"
                    className="rounded-full h-full w-full"
                  />
                </div>
                <div className="min-w-0">
                  <p className="font-serif font-bold text-sm text-[#231915] truncate">
                    Welcome, Instructor Mimsy
                  </p>
                  <p className="text-xs text-[#5E504A] truncate">
                    System Administrator • Founder
                  </p>
                </div>
              </div>

              {/* Operational Status Card */}
              <div className="bg-white/80 border border-[#EBD7CC] rounded-xl p-4 space-y-2.5 text-xs">
                <p className="font-bold uppercase tracking-wider text-[11px] text-[#9A4B30]">
                  Operational Status
                </p>
                <div className="flex items-center justify-between gap-2 text-[#231915]">
                  <span className="text-[#5E504A]">System Sync Status:</span>
                  <span className="inline-flex items-center gap-1.5 font-semibold text-[#4D5E46]">
                    <span className="h-2 w-2 rounded-full bg-[#4D5E46]" />
                    Active
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2 text-[#231915]">
                  <span className="text-[#5E504A]">Timezone Sync:</span>
                  <span className="font-medium text-right">
                    China (Asia/Shanghai GMT+8) ⇄ Global
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2 text-[#231915]">
                  <span className="text-[#5E504A]">Connected Platforms:</span>
                  <span className="font-medium text-right">
                    Google Meet • Zoom • Stripe
                  </span>
                </div>
              </div>
            </div>

            <p className="text-[11px] text-center font-medium text-[#7D6C63]">
              Authorized Personnel Only • IP &amp; Device Logging Active
            </p>
          </aside>

          {/* Right Column (7 Columns) — Login Form */}
          <section className="lg:col-span-7 bg-white p-8 md:p-10 flex flex-col justify-center">
            <div className="text-center max-w-md mx-auto">
              <h1 className="font-serif text-2xl md:text-3xl font-bold text-[#231915]">
                Instructor &amp; Admin Login
              </h1>
              <p className="text-sm text-[#5E504A] mt-2">
                Sign in with your secure administrator credentials to access the
                back-office dashboard.
              </p>
            </div>

            <form
              onSubmit={handleSubmit}
              className="space-y-4 mt-6 max-w-md w-full mx-auto"
            >
              <div>
                <label
                  htmlFor="admin-email"
                  className="block text-xs font-semibold uppercase tracking-wide text-[#5E504A] mb-1.5"
                >
                  Admin Email Address
                </label>
                <input
                  id="admin-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@mimsy.crafts.com"
                  className="w-full rounded-xl border border-[#E5D8D0] bg-white px-4 py-2.5 text-sm text-[#231915] placeholder:text-[#9C8B82] focus:border-[#C86442] focus:outline-none"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label
                    htmlFor="admin-password"
                    className="block text-xs font-semibold uppercase tracking-wide text-[#5E504A]"
                  >
                    Password
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      setHelperNotice(
                        "Password resets for instructor accounts require verifying your 6-digit Master Secret Key via /api/admin/auth/setup."
                      )
                    }
                    className="text-xs font-semibold text-[#C86442] hover:underline"
                  >
                    Forgot Password?
                  </button>
                </div>
                <div className="relative">
                  <input
                    id="admin-password"
                    type={showPassword ? "text" : "password"}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter administrator password"
                    className="w-full rounded-xl border border-[#E5D8D0] bg-white pl-4 pr-11 py-2.5 text-sm text-[#231915] placeholder:text-[#9C8B82] focus:border-[#C86442] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#7D6C63] hover:text-[#231915]"
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              {/* Two-Factor (2FA) & Secret Admin Access Key Box */}
              <div className="bg-[#F9EFEA] border border-[#EBD7CC] rounded-xl p-4 text-center space-y-3">
                <div>
                  <p className="text-xs font-bold text-[#231915]">
                    Two-Factor (2FA) &amp; Secret Admin Access Key
                  </p>
                  <p className="text-[11px] text-[#5E504A] mt-0.5">
                    Enter your 6-digit authenticator code or Secret Security Key
                  </p>
                </div>

                <div className="flex items-center justify-center gap-2">
                  {accessDigits.map((digit, idx) => (
                    <input
                      key={idx}
                      ref={(el) => {
                        digitRefs.current[idx] = el;
                      }}
                      type="text"
                      inputMode="numeric"
                      maxLength={6}
                      value={digit}
                      aria-label={`Security access digit ${idx + 1}`}
                      onChange={(e) => handleDigitChange(idx, e.target.value)}
                      onKeyDown={(e) => handleDigitKeyDown(idx, e)}
                      onPaste={(e) => handleDigitPaste(e, idx)}
                      className="w-10 h-11 sm:w-11 sm:h-12 text-center font-mono text-lg font-bold rounded-xl border border-[#DFC7BA] bg-white text-[#231915] focus:border-[#C86442] focus:outline-none shadow-2xs"
                    />
                  ))}
                </div>

                <button
                  type="button"
                  onClick={handleFillDemoCredentials}
                  className="text-xs font-semibold text-[#C86442] hover:underline"
                >
                  Fill Demo Admin Credentials
                </button>
              </div>

              {errorMsg && (
                <div className="rounded-xl bg-[#FDE8E8] border border-[#F5B5B5] px-4 py-2.5 text-xs font-medium text-[#9B1C1C]">
                  {errorMsg}
                </div>
              )}

              {helperNotice && (
                <div className="rounded-xl bg-[#DCE3D6] border border-[#BFD0B4] px-4 py-2.5 text-xs font-medium text-[#4D5E46]">
                  {helperNotice}
                </div>
              )}

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full inline-flex items-center justify-center gap-2 bg-[#C86442] hover:bg-[#B25333] disabled:opacity-60 text-white py-3 rounded-xl font-semibold text-sm shadow-xs transition-colors"
              >
                <KeyRound className="w-4 h-4" />
                {isSubmitting
                  ? "Verifying Credentials..."
                  : "🔑 Sign In to Control Portal"}
              </button>

              <p className="text-[11px] text-center text-[#7D6C63]">
                Session remains active for 12 hours on this trusted device.
              </p>
            </form>
          </section>
        </div>

        {/* 3. Bottom Security & Session Audit Footer */}
        <footer className="w-full max-w-5xl mx-auto mb-10 bg-white border border-[#EFE4DD] rounded-xl px-5 py-3 flex flex-wrap items-center justify-between gap-2 text-xs text-[#5E504A]">
          <div className="flex items-center gap-2">
            <Lock className="w-3.5 h-3.5 text-[#4D5E46]" />
            <span>
              🔒 Encrypted AES-256 Gated Session • All admin activities are
              audited.
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-[#4D5E46]" />
              Current Session: Security Gateway Ready • Device: Web Browser
            </span>
            <button
              type="button"
              onClick={() =>
                setHelperNotice(
                  "2FA Key Recovery: Use the 6-digit Master Key configured in BACKEND/.env (ADMIN_ACCESS_KEY) or contact IT Helpdesk."
                )
              }
              className="font-semibold text-[#C86442] hover:underline"
            >
              Forgot Admin Key / Reset 2FA Access?
            </button>
          </div>
        </footer>
      </main>
    </div>
  );
}
