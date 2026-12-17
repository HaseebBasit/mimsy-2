"use client";
/* eslint-disable @next/next/no-img-element */

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Eye,
  EyeOff,
  KeyRound,
} from "lucide-react";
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
  const [step, setStep] = useState<"credentials" | "code">("credentials");
  const adminField = "w-full min-h-[48px] rounded border border-[#CDB8AC] bg-white px-4 text-base focus:border-[#B54E30] focus-visible:outline-none";
  const goToCode = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password) { setErrorMsg("Enter your email and password."); return; }
    setErrorMsg("");
    setStep("code");
    setTimeout(() => digitRefs.current[0]?.focus(), 50);
  };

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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanEmail = email.trim().toLowerCase();
    const accessKey = accessDigits.map((d) => d.trim()).join("");
    if (!cleanEmail || !password) {
      setErrorMsg("Please enter your administrator email and password.");
      return;
    }
    if (!/^\d{6}$/.test(accessKey)) {
      setErrorMsg("Please enter your 6-digit access key or authenticator code.");
      return;
    }

    setErrorMsg("");
    setHelperNotice("");
    setIsSubmitting(true);

    const res = await loginAdminApi({
      email: cleanEmail,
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
    <div className="min-h-screen bg-[#3A241D] text-[#261A17]">
      <main id="main-content" tabIndex={-1} className="relative overflow-hidden min-h-screen flex flex-col items-center justify-center gap-8 px-5 py-12 focus:outline-none">
        <img src="/design/doily-peach.svg" alt="" aria-hidden="true" className="m-spin absolute max-w-none pointer-events-none w-[1100px] left-1/2 top-1/2 -ml-[550px] -mt-[550px] opacity-[.16]" />
        <img src="/design/wordmark-peach.svg" alt="Mimsy" className="relative block w-[220px] h-auto" />
          <section className="m-reveal relative w-full max-w-[460px] bg-white rounded-[10px] p-[clamp(26px,4vw,38px)] flex flex-col gap-5">
            {step === "credentials" ? (
              <div>
                <h1 className="m-0 m-serif text-[clamp(28px,2.6vw,36px)] leading-[1.2]">Studio admin</h1>
                <p className="m-0 mt-2 text-base leading-[1.55] text-[#6E5B53]">Students log in on the <Link href="/login" className="text-[#B54E30] font-semibold">main site</Link>.</p>
              </div>
            ) : (
              <div>
                <h1 className="m-0 m-serif text-[clamp(28px,2.6vw,36px)] leading-[1.2]">Confirm it is you</h1>
                <p className="m-0 mt-2 text-base leading-[1.55] text-[#6E5B53]">Enter the 6-digit code from your authenticator app, or your access key.</p>
              </div>
            )}

            <form onSubmit={step === "credentials" ? goToCode : handleSubmit} className="flex flex-col gap-4">
              {step === "credentials" ? (
                <>
                  <div>
                    <label htmlFor="admin-email" className="block text-[13px] font-semibold mb-[7px]">Email</label>
                    <input id="admin-email" name="email" autoComplete="username" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" className={adminField} />
                  </div>
                  <div>
                    <div className="flex items-center justify-between mb-[7px]">
                      <label htmlFor="admin-password" className="block text-[13px] font-semibold">Password</label>
                      <button type="button" onClick={() => setHelperNotice("Forgot your password? Contact developer: Haseeb")} className="text-[14px] font-semibold text-[#B54E30] hover:underline">Forgot it?</button>
                    </div>
                    <div className="relative">
                      <input id="admin-password" name="password" autoComplete="current-password" type={showPassword ? "text" : "password"} required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Enter your password" className={`${adminField} pr-12`} />
                      <button type="button" onClick={() => setShowPassword((prev) => !prev)} aria-label={showPassword ? "Hide password" : "Show password"} className="absolute right-1 top-1/2 -translate-y-1/2 w-11 h-11 inline-flex items-center justify-center text-[#6E5B53]">{showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}</button>
                    </div>
                  </div>
                </>
              ) : (
                <div>
                  <span className="block text-[13px] font-semibold mb-[7px]">6-digit code</span>
                  <div className="flex items-center justify-between gap-2">
                    {accessDigits.map((digit, idx) => (
                      <input key={idx} ref={(el) => { digitRefs.current[idx] = el; }} type="text" inputMode="numeric" maxLength={6} value={digit} aria-label={`Digit ${idx + 1}`}
                        onChange={(e) => handleDigitChange(idx, e.target.value)} onKeyDown={(e) => handleDigitKeyDown(idx, e)} onPaste={(e) => handleDigitPaste(e, idx)}
                        className="w-full max-w-[56px] h-[60px] text-center m-serif text-[26px] rounded border border-[#CDB8AC] bg-white focus:border-[#B54E30] focus-visible:outline-none" />
                    ))}
                  </div>
                </div>
              )}

              {errorMsg && <p role="alert" className="m-0 rounded-md bg-[#FBE9E4] px-4 py-3 text-[15px] font-semibold text-[#8A2E17]">{errorMsg}</p>}
              {helperNotice && <p role="status" className="m-0 rounded-md bg-[#FBF4EE] px-4 py-3 text-[15px] font-semibold">{helperNotice}</p>}

              <button type="submit" disabled={isSubmitting} className="m-btn m-btn-clay m-btn-lg w-full disabled:opacity-60">
                {step === "credentials" ? "Continue" : isSubmitting ? "Checking..." : "Verify and log in"}
              </button>
              {step === "code" && (
                <button type="button" onClick={() => { setStep("credentials"); setErrorMsg(""); }} className="m-btn m-btn-outline w-full"><KeyRound className="w-4 h-4" aria-hidden="true" />Back to email and password</button>
              )}
              <p className="m-0 text-center text-[14px] text-[#6E5B53]">You stay logged in for 12 hours on this device.</p>
            </form>
          </section>
        <button type="button" onClick={() => setHelperNotice("Forgot your key? Contact developer: Haseeb")} className="relative min-h-[44px] text-[15px] font-semibold text-[#F8CDB5] hover:underline">Forgot your key? Contact developer: Haseeb</button>
      </main>
    </div>
  );
}
