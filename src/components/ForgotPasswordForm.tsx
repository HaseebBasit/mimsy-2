"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, KeyRound } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { requestPasswordResetApi } from "@/lib/api";

const MIN_PASSWORD_LENGTH = 8;

const inputClass =
  "w-full min-h-[44px] bg-[#FAF6F2]/50 border border-[#E5D8D0] focus:border-[#9E4427] focus:bg-white rounded-xl px-4 py-2.5 text-sm text-[#231915] placeholder:text-[#6E5E57] transition-colors";
const labelClass =
  "block text-xs font-bold uppercase tracking-wider text-[#5E504A] mb-1.5";
const primaryButtonClass =
  "w-full min-h-[44px] bg-[#9E4427] hover:bg-[#85381F] disabled:opacity-60 text-white py-3 rounded-xl font-semibold text-sm sm:text-base shadow-sm transition-colors";

export function ForgotPasswordForm({ initialEmail = "" }: { initialEmail?: string }) {
  const router = useRouter();
  const { completePasswordReset } = useAuth();
  const codeInputRef = useRef<HTMLInputElement | null>(null);

  const [step, setStep] = useState<"email" | "reset">("email");
  const [email, setEmail] = useState(initialEmail);
  const [code, setCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [resendSeconds, setResendSeconds] = useState(0);

  useEffect(() => {
    if (resendSeconds <= 0) return;
    const timer = setInterval(() => {
      setResendSeconds((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [resendSeconds]);

  useEffect(() => {
    if (step === "reset") codeInputRef.current?.focus();
  }, [step]);

  const sendCode = async () => {
    setError("");
    setIsSubmitting(true);
    try {
      const res = await requestPasswordResetApi(email);
      if (!res.ok) {
        setError(res.error || "Could not send a reset code.");
        return false;
      }
      setNotice(
        res.message ||
          "If an account exists for that email, a 6-digit reset code has been sent."
      );
      setResendSeconds(60);
      return true;
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (await sendCode()) setStep("reset");
  };

  const handleResetSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const cleanCode = code.replace(/\D/g, "");
    if (cleanCode.length !== 6) {
      setError("Please enter the 6-digit code from your email.");
      return;
    }
    if (newPassword.length < MIN_PASSWORD_LENGTH) {
      setError(`New password must be at least ${MIN_PASSWORD_LENGTH} characters long.`);
      return;
    }
    setIsSubmitting(true);
    try {
      const res = await completePasswordReset({
        email,
        otp: cleanCode,
        newPassword,
      });
      if (!res.ok) {
        setError(res.error || "Could not reset password.");
        return;
      }
      router.push("/dashboard");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-md mx-auto my-10 bg-white border border-[#EFE4DD] rounded-2xl shadow-card p-6 sm:p-8">
      <div className="w-11 h-11 rounded-xl bg-[#F4E7E0] text-[#9E4427] flex items-center justify-center">
        <KeyRound className="w-5 h-5" aria-hidden="true" />
      </div>
      <h1 className="mt-4 font-serif font-bold text-2xl sm:text-3xl text-[#231915]">
        Reset your password
      </h1>
      <p className="mt-2 text-sm text-[#5E504A]">
        {step === "email"
          ? "Enter the email you signed up with and we'll send you a 6-digit reset code."
          : `Enter the code sent to ${email} and choose a new password.`}
      </p>

      {error && (
        <div
          role="alert"
          className="mt-5 rounded-xl bg-[#F7E3DC] border border-[#E4C7B9] px-4 py-2.5 text-xs sm:text-sm font-bold text-[#9E472A]"
        >
          {error}
        </div>
      )}
      {notice && !error && step === "reset" && (
        <div
          role="status"
          className="mt-5 rounded-xl bg-[#DCE3D6]/60 border border-[#DCE3D6] px-4 py-2.5 text-xs sm:text-sm font-semibold text-[#3F4E39]"
        >
          {notice}
        </div>
      )}

      {step === "email" ? (
        <form onSubmit={handleEmailSubmit} className="mt-5 space-y-4">
          <div>
            <label htmlFor="reset-email" className={labelClass}>
              Email Address
            </label>
            <input
              id="reset-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className={inputClass}
            />
          </div>
          <button type="submit" disabled={isSubmitting} className={primaryButtonClass}>
            {isSubmitting ? "Sending Code..." : "Send Reset Code"}
          </button>
        </form>
      ) : (
        <form onSubmit={handleResetSubmit} className="mt-5 space-y-4">
          <div>
            <label htmlFor="reset-code" className={labelClass}>
              6-Digit Code
            </label>
            <input
              id="reset-code"
              ref={codeInputRef}
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              required
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
              placeholder="123456"
              className={`${inputClass} font-mono tracking-[0.4em]`}
            />
          </div>
          <div>
            <label htmlFor="reset-new-password" className={labelClass}>
              New Password
            </label>
            <div className="relative">
              <input
                id="reset-new-password"
                type={showPassword ? "text" : "password"}
                required
                minLength={MIN_PASSWORD_LENGTH}
                autoComplete="new-password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="At least 8 characters"
                className={`${inputClass} pr-12`}
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute right-1 top-1/2 -translate-y-1/2 min-w-[44px] min-h-[44px] inline-flex items-center justify-center text-[#5E504A] hover:text-[#231915] rounded-lg"
              >
                {showPassword ? (
                  <EyeOff className="w-4 h-4" aria-hidden="true" />
                ) : (
                  <Eye className="w-4 h-4" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>
          <button type="submit" disabled={isSubmitting} className={primaryButtonClass}>
            {isSubmitting ? "Resetting Password..." : "Set New Password & Sign In"}
          </button>
          <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
            <button
              type="button"
              onClick={() => void sendCode()}
              disabled={resendSeconds > 0 || isSubmitting}
              className="min-h-[44px] px-1 font-semibold text-[#9E4427] hover:text-[#85381F] disabled:text-[#8A7B74] disabled:cursor-not-allowed"
            >
              {resendSeconds > 0 ? `Resend code in ${resendSeconds}s` : "Resend code"}
            </button>
            <button
              type="button"
              onClick={() => {
                setStep("email");
                setCode("");
                setError("");
              }}
              className="min-h-[44px] px-1 font-semibold text-[#5E504A] hover:text-[#231915]"
            >
              Use a different email
            </button>
          </div>
        </form>
      )}

      <p className="mt-6 text-center text-sm text-[#5E504A]">
        Remembered it?{" "}
        <Link
          href="/login"
          className="inline-flex items-center min-h-[44px] font-bold text-[#9E4427] hover:text-[#85381F] hover:underline underline-offset-2"
        >
          Back to Sign In
        </Link>
      </p>
    </div>
  );
}
