"use client";
/* eslint-disable @next/next/no-img-element */

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, Lock, MailCheck } from "lucide-react";
import { SkillLevelChoice, useAuth } from "@/context/AuthContext";

type AuthMode = "login" | "signup";

const MIN_PASSWORD_LENGTH = 8;

/**
 * Only same-site paths are allowed as post-login destinations; anything else
 * (absolute URLs, protocol-relative "//host", backslash tricks) would make the
 * login page an open redirect usable for phishing.
 */
function toSafeInternalPath(raw: string | null): string | null {
  if (!raw) return null;
  const value = raw.trim();
  if (!value.startsWith("/") || value.startsWith("//") || value.includes("\\")) {
    return null;
  }
  try {
    const url = new URL(value, "https://internal.invalid");
    if (url.origin !== "https://internal.invalid") return null;
    return `${url.pathname}${url.search}${url.hash}`;
  } catch {
    return null;
  }
}
type SignupStep = "details" | "otp";

interface AuthShellProps {
  initialMode: AuthMode;
  /** URL query (redirect, checkout intent, expired flag) read by the server page. */
  query?: Record<string, string>;
  founderAvatarSrc?: string;
  showcaseImageSrc?: string;
}

const EMPTY_QUERY: Record<string, string> = {};

export function AuthShell({
  initialMode,
  query = EMPTY_QUERY,
  showcaseImageSrc,
}: AuthShellProps) {
  const router = useRouter();
  // Query is read on the server and passed in, so the page renders fully in HTML.
  const searchParams = useMemo(() => new URLSearchParams(query), [query]);
  const { login, sendSignupOtp, verifySignupOtp } = useAuth();
  const otpInputRef = useRef<HTMLInputElement | null>(null);

  const [mode, setMode] = useState<AuthMode>(initialMode);
  const [showPassword, setShowPassword] = useState(false);

  // Sign In state
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(true);

  // Create Account + 2-Step Email OTP state
  const [signupStep, setSignupStep] = useState<SignupStep>("details");
  const [fullName, setFullName] = useState("");
  const [signupEmail, setSignupEmail] = useState("");
  const [signupPassword, setSignupPassword] = useState("");
  const [skillLevel, setSkillLevel] = useState<SkillLevelChoice>("Beginner");
  const [agreedTerms, setAgreedTerms] = useState(false);
  const [otpCode, setOtpCode] = useState("");
  const [resendSeconds, setResendSeconds] = useState(0);

  const [authError, setAuthError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const redirectTarget = toSafeInternalPath(searchParams.get("redirect"));
  const sessionExpired = searchParams.get("expired") === "1";
  const isCheckoutRedirect = redirectTarget === "/checkout";

  useEffect(() => {
    if (resendSeconds <= 0) return;
    const timer = setInterval(() => {
      setResendSeconds((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [resendSeconds]);

  useEffect(() => {
    if (mode === "signup" && signupStep === "otp") {
      setTimeout(() => otpInputRef.current?.focus(), 60);
    }
  }, [mode, signupStep]);

  const buildPostAuthDestination = () => {
    if (isCheckoutRedirect) {
      const nextParams = new URLSearchParams();
      const type = searchParams.get("type");
      const slug = searchParams.get("slug");
      const tier = searchParams.get("tier");
      const slot = searchParams.get("slot");
      const platform = searchParams.get("platform");
      if (type) nextParams.set("type", type);
      if (slug) nextParams.set("slug", slug);
      if (tier) nextParams.set("tier", tier);
      if (slot) nextParams.set("slot", slot);
      if (platform) nextParams.set("platform", platform);
      const qs = nextParams.toString();
      return qs ? `/checkout?${qs}` : "/checkout";
    }
    return redirectTarget || "/dashboard";
  };

  const switchMode = (nextMode: AuthMode) => {
    setMode(nextMode);
    setAuthError("");
    setShowPassword(false);
    if (nextMode === "login") {
      setSignupStep("details");
      setOtpCode("");
    }
    const basePath = nextMode === "login" ? "/login" : "/signup";
    const qs = searchParams.toString();
    const targetUrl = qs ? `${basePath}?${qs}` : basePath;
    if (typeof window !== "undefined") {
      window.history.replaceState(null, "", targetUrl);
    }
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");
    setIsSubmitting(true);
    try {
      const res = await login(loginEmail, loginPassword, rememberMe);
      if (!res.ok) {
        setAuthError(res.error || "Could not sign in.");
        return;
      }
      router.push(buildPostAuthDestination());
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSendOtpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");
    if (signupPassword.length < MIN_PASSWORD_LENGTH) {
      setAuthError(`Password must be at least ${MIN_PASSWORD_LENGTH} characters long.`);
      return;
    }
    if (!agreedTerms) {
      setAuthError("Please agree to the Terms of Service and Privacy Policy to continue.");
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await sendSignupOtp({
        name: fullName,
        email: signupEmail,
        password: signupPassword,
        skillLevel,
      });
      if (!res.ok) {
        setAuthError(res.error || "Could not send verification code.");
        return;
      }
      setOtpCode("");
      setResendSeconds(60);
      setSignupStep("otp");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResendOtp = async () => {
    if (resendSeconds > 0 || isSubmitting) return;
    setAuthError("");
    setIsSubmitting(true);
    try {
      const res = await sendSignupOtp({
        name: fullName,
        email: signupEmail,
        password: signupPassword,
        skillLevel,
      });
      if (!res.ok) {
        setAuthError(res.error || "Could not resend verification code.");
        return;
      }
      setOtpCode("");
      setResendSeconds(60);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleVerifyOtpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");
    const cleanOtp = otpCode.replace(/\D/g, "");
    if (cleanOtp.length !== 6) {
      setAuthError("Please enter the 6-digit verification code sent to your email.");
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await verifySignupOtp({
        email: signupEmail,
        otp: cleanOtp,
      });
      if (!res.ok) {
        setAuthError(res.error || "Invalid or expired verification code.");
        return;
      }
      router.push(buildPostAuthDestination());
    } finally {
      setIsSubmitting(false);
    }
  };

  const heading = mode === "login" ? "Welcome back" : signupStep === "details" ? "Create your account" : "Check your email";
  const sub = mode === "login" ? "Your patterns, courses and place in the row are waiting." : signupStep === "details" ? "Free to join. Your patterns, bookmarks and notes live here." : "Enter the 6-digit code we sent you.";
  const sideImg = mode === "login" ? "/design/cardigan.jpg" : "/design/badge.png";

  return (
    <div className="min-h-screen bg-white text-[#261A17]">
      <main id="main-content" tabIndex={-1} className="flex flex-wrap min-h-screen focus:outline-none">
          <div className="box-border flex-[1_1_440px] min-w-0 flex flex-col justify-between gap-10 py-10 px-[clamp(20px,6vw,100px)]">
            <Link href="/" aria-label="Mimsy home" className="self-start"><img src="/design/logo.png" alt="Mimsy" className="block w-[176px] h-auto" /></Link>
            <div className="m-reveal w-full max-w-[430px] flex flex-col gap-[22px]">
              <h1 className="m-0 m-serif text-[clamp(34px,3.6vw,50px)] leading-[1.14] tracking-[-0.015em]">{heading}</h1>
              <p className="m-0 text-base leading-[1.55] text-[#6E5B53]">{sub}</p>
              {/* Gated Purchase Redirect Banner */}
              {isCheckoutRedirect && (
                <div className="mb-5 bg-[#F9EFEA] border border-[#E4C7B9] rounded-xl p-3.5 flex items-start gap-2.5 text-xs sm:text-sm text-[#261A17]">
                  <Lock
                    className="w-4 h-4 text-[#B54E30] shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <p className="font-medium leading-snug">
                    Sign in or create a verified account to complete your purchase and save it to
                    your personal library.
                  </p>
                </div>
              )}

              {/* Top Mode Switcher Tabs */}
              <div
                role="tablist"
                aria-label="Account Authentication Mode"
                className="grid grid-cols-2 border-b border-[#EFE4DD] mb-6"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === "login"}
                  onClick={() => switchMode("login")}
                  className={`min-h-[44px] pb-3.5 pt-2 text-sm sm:text-base font-bold transition-colors border-b-2 -mb-px ${
                    mode === "login"
                      ? "text-[#B54E30] border-[#B54E30]"
                      : "text-[#6E5B53] border-transparent hover:text-[#261A17]"
                  }`}
                >
                  Sign In
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === "signup"}
                  onClick={() => switchMode("signup")}
                  className={`min-h-[44px] pb-3.5 pt-2 text-sm sm:text-base font-bold transition-colors border-b-2 -mb-px ${
                    mode === "signup"
                      ? "text-[#B54E30] border-[#B54E30]"
                      : "text-[#6E5B53] border-transparent hover:text-[#261A17]"
                  }`}
                >
                  Create Account
                </button>
              </div>

              {sessionExpired && mode === "login" && !authError && (
                <div
                  role="status"
                  className="mb-4 rounded-xl bg-[#DCE3D6]/60 border border-[#DCE3D6] px-4 py-2.5 text-xs sm:text-sm font-semibold text-[#3F4E39]"
                >
                  Your session expired. Please sign in again.
                </div>
              )}

              {/* Validation / Server Error Banner */}
              {authError && (
                <div
                  role="alert"
                  className="mb-4 rounded-xl bg-[#F7E3DC] border border-[#E4C7B9] px-4 py-2.5 text-xs sm:text-sm font-bold text-[#9E472A]"
                >
                  {authError}
                </div>
              )}

              {mode === "login" ? (
                <form onSubmit={handleLoginSubmit} className="space-y-4">
                  <div>
                    <label
                      htmlFor="login-email"
                      className="block text-[13px] font-semibold text-[#261A17] mb-[7px]"
                    >
                      Email Address
                    </label>
                    <input
                      id="login-email"
                      name="email" autoComplete="email"
                      type="email"
                      required
                      value={loginEmail}
                      onChange={(e) => setLoginEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full min-h-[48px] bg-white border border-[#CDB9AD] focus:border-[#B54E30] rounded px-4 py-2.5 text-sm text-[#261A17] placeholder:text-[#6E5E57] transition-colors"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="login-password"
                      className="block text-[13px] font-semibold text-[#261A17] mb-[7px]"
                    >
                      Password
                    </label>
                    <div className="relative">
                      <input
                        id="login-password"
                        name="password" autoComplete="current-password"
                        type={showPassword ? "text" : "password"}
                        required
                        value={loginPassword}
                        onChange={(e) => setLoginPassword(e.target.value)}
                        placeholder="Enter your password"
                        className="w-full min-h-[48px] bg-white border border-[#CDB9AD] focus:border-[#B54E30] rounded pl-4 pr-12 py-2.5 text-sm text-[#261A17] placeholder:text-[#6E5E57] transition-colors"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        aria-label={showPassword ? "Hide password" : "Show password"}
                        className="absolute right-1 top-1/2 -translate-y-1/2 min-w-[44px] min-h-[44px] inline-flex items-center justify-center text-[#6E5B53] hover:text-[#261A17] rounded-lg"
                      >
                        {showPassword ? (
                          <EyeOff className="w-4 h-4" aria-hidden="true" />
                        ) : (
                          <Eye className="w-4 h-4" aria-hidden="true" />
                        )}
                      </button>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
                    <label className="inline-flex items-center min-h-[44px] gap-2 text-[#6E5B53] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={rememberMe}
                        onChange={(e) => setRememberMe(e.target.checked)}
                        className="w-4 h-4 rounded border-[#D5C2B7] text-[#B54E30] focus:ring-[#9E4427]"
                      />
                      <span>Remember Me</span>
                    </label>

                    <Link
                      href={
                        loginEmail.trim()
                          ? `/forgot-password?email=${encodeURIComponent(loginEmail.trim())}`
                          : "/forgot-password"
                      }
                      className="inline-flex items-center min-h-[44px] px-1 font-semibold text-[#B54E30] hover:text-[#7E3118] hover:underline underline-offset-2 transition-colors"
                    >
                      Forgot Password?
                    </Link>
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="m-btn m-btn-clay w-full disabled:opacity-60"
                  >
                    {isSubmitting
                      ? "Signing In..."
                      : isCheckoutRedirect
                        ? "Sign In & Continue to Checkout"
                        : "Sign In to My Account"}
                  </button>

                  <p className="text-center text-sm text-[#6E5B53] pt-1">
                    New to Mimsy?{" "}
                    <Link
                      href="/signup"
                      onClick={(e) => {
                        e.preventDefault();
                        switchMode("signup");
                      }}
                      className="inline-flex items-center min-h-[44px] font-bold text-[#B54E30] hover:text-[#7E3118] hover:underline underline-offset-2"
                    >
                      Create a Free Account
                    </Link>
                  </p>
                </form>
              ) : signupStep === "details" ? (
                <form onSubmit={handleSendOtpSubmit} className="space-y-4">
                  <div>
                    <label
                      htmlFor="signup-name"
                      className="block text-[13px] font-semibold text-[#261A17] mb-[7px]"
                    >
                      Full Name
                    </label>
                    <input
                      id="signup-name"
                      name="name" autoComplete="name"
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="e.g., Ayesha Khan"
                      className="w-full min-h-[48px] bg-white border border-[#CDB9AD] focus:border-[#B54E30] rounded px-4 py-2.5 text-sm text-[#261A17] placeholder:text-[#6E5E57] transition-colors"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="signup-email"
                      className="block text-[13px] font-semibold text-[#261A17] mb-[7px]"
                    >
                      Email Address
                    </label>
                    <input
                      id="signup-email"
                      name="email" autoComplete="email"
                      type="email"
                      required
                      value={signupEmail}
                      onChange={(e) => setSignupEmail(e.target.value)}
                      placeholder="e.g., ayesha@example.com"
                      className="w-full min-h-[48px] bg-white border border-[#CDB9AD] focus:border-[#B54E30] rounded px-4 py-2.5 text-sm text-[#261A17] placeholder:text-[#6E5E57] transition-colors"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="signup-password"
                      className="block text-[13px] font-semibold text-[#261A17] mb-[7px]"
                    >
                      Password
                    </label>
                    <div className="relative">
                      <input
                        id="signup-password"
                        name="new-password" autoComplete="new-password"
                        type={showPassword ? "text" : "password"}
                        required
                        minLength={MIN_PASSWORD_LENGTH}
                        value={signupPassword}
                        onChange={(e) => setSignupPassword(e.target.value)}
                        placeholder="Create a password (min. 8 characters)"
                        className="w-full min-h-[48px] bg-white border border-[#CDB9AD] focus:border-[#B54E30] rounded pl-4 pr-12 py-2.5 text-sm text-[#261A17] placeholder:text-[#6E5E57] transition-colors"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        aria-label={showPassword ? "Hide password" : "Show password"}
                        className="absolute right-1 top-1/2 -translate-y-1/2 min-w-[44px] min-h-[44px] inline-flex items-center justify-center text-[#6E5B53] hover:text-[#261A17] rounded-lg"
                      >
                        {showPassword ? (
                          <EyeOff className="w-4 h-4" aria-hidden="true" />
                        ) : (
                          <Eye className="w-4 h-4" aria-hidden="true" />
                        )}
                      </button>
                    </div>
                  </div>

                  {/* Interactive "Select Your Skill Level" Radio Cards */}
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-[#6E5B53] mb-2">
                      Select Your Skill Level
                    </p>
                    <div
                      role="radiogroup"
                      aria-label="Select Your Skill Level"
                      className="grid grid-cols-1 sm:grid-cols-2 gap-3"
                    >
                      {(
                        [
                          {
                            id: "Beginner",
                            label: "Absolute Beginner",
                            subtitle: "Start with Basics",
                          },
                          {
                            id: "Advanced",
                            label: "Intermediate",
                            subtitle: "Garments & Amigurumi",
                          },
                        ] as const
                      ).map((option) => {
                        const isSelected = skillLevel === option.id;
                        return (
                          <label
                            key={option.id}
                            className={`cursor-pointer rounded-xl p-3.5 transition-all flex items-start gap-2.5 ${
                              isSelected
                                ? "border-2 border-[#C86442] bg-[#FDF7F4]"
                                : "border border-[#E5D8D0] bg-white hover:border-[#D9C5B9]"
                            }`}
                          >
                            <input
                              type="radio"
                              name="skill-level"
                              value={option.id}
                              checked={isSelected}
                              onChange={() => setSkillLevel(option.id)}
                              className="mt-0.5 w-4 h-4 text-[#B54E30] border-[#D5C2B7] focus:ring-[#C86442]"
                            />
                            <div className="leading-tight">
                              <span className="block text-sm font-bold text-[#261A17]">
                                {option.label}
                              </span>
                              <span className="block text-xs text-[#6E5B53] mt-0.5">
                                {option.subtitle}
                              </span>
                            </div>
                          </label>
                        );
                      })}
                    </div>
                  </div>

                  <div className="flex items-start min-h-[44px] gap-2.5 text-xs text-[#6E5B53] pt-1">
                    <input
                      id="signup-agree-terms"
                      type="checkbox"
                      required
                      checked={agreedTerms}
                      onChange={(e) => setAgreedTerms(e.target.checked)}
                      className="mt-0.5 w-4 h-4 rounded border-[#D5C2B7] text-[#B54E30] focus:ring-[#9E4427] cursor-pointer"
                    />
                    <label htmlFor="signup-agree-terms" className="leading-relaxed">
                      I agree to the{" "}
                      <Link
                        href="/terms"
                        className="inline-flex items-center min-h-[44px] py-1 font-bold text-[#B54E30] hover:text-[#7E3118] underline underline-offset-2"
                      >
                        Terms of Service
                      </Link>{" "}
                      &amp;{" "}
                      <Link
                        href="/privacy"
                        className="inline-flex items-center min-h-[44px] py-1 font-bold text-[#B54E30] hover:text-[#7E3118] underline underline-offset-2"
                      >
                        Privacy Policy
                      </Link>
                    </label>
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="m-btn m-btn-clay w-full disabled:opacity-60"
                  >
                    {isSubmitting
                      ? "Sending Verification Code..."
                      : "Send Verification Code →"}
                  </button>

                  <p className="text-center text-sm text-[#6E5B53] pt-1">
                    Already have an account?{" "}
                    <Link
                      href="/login"
                      onClick={(e) => {
                        e.preventDefault();
                        switchMode("login");
                      }}
                      className="inline-flex items-center min-h-[44px] font-bold text-[#B54E30] hover:text-[#7E3118] hover:underline underline-offset-2"
                    >
                      Sign In
                    </Link>
                  </p>
                </form>
              ) : (
                <form
                  onSubmit={handleVerifyOtpSubmit}
                  className="space-y-5 animate-fade-up"
                >
                  <div className="bg-[#FAF6F2] border border-[#EBD7CC] rounded-xl p-4 flex items-start gap-3">
                    <div className="w-10 h-10 rounded-full bg-[#F4E7E0] text-[#B54E30] flex items-center justify-center shrink-0">
                      <MailCheck className="w-5 h-5" aria-hidden="true" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium text-[#261A17] leading-relaxed">
                        We sent a 6-digit verification code to{" "}
                        <strong className="font-bold text-[#261A17] break-all">
                          {signupEmail}
                        </strong>
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setAuthError("");
                          setOtpCode("");
                          setSignupStep("details");
                        }}
                        className="mt-1 inline-flex items-center min-h-[44px] text-xs font-bold text-[#B54E30] hover:text-[#7E3118] hover:underline underline-offset-2"
                      >
                        Change email
                      </button>
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="signup-otp"
                      className="block text-xs font-bold uppercase tracking-wider text-[#6E5B53] mb-2 text-center"
                    >
                      Enter 6-Digit Verification Code
                    </label>
                    <input
                      ref={otpInputRef}
                      id="signup-otp"
                      type="text"
                      inputMode="numeric"
                      autoComplete="one-time-code"
                      maxLength={6}
                      required
                      value={otpCode}
                      onChange={(e) =>
                        setOtpCode(e.target.value.replace(/\D/g, "").slice(0, 6))
                      }
                      placeholder="••••••"
                      className="w-full min-h-[52px] bg-[#FAF6F2] border-2 border-[#E5D8D0] focus:border-[#B54E30] focus:bg-white rounded-xl px-4 py-3.5 text-center font-mono text-2xl sm:text-3xl font-bold tracking-[0.45em] text-[#261A17] placeholder:text-[#7A6B64] transition-colors"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting || otpCode.length !== 6}
                    className="m-btn m-btn-clay w-full disabled:opacity-60"
                  >
                    {isSubmitting
                      ? "Verifying & Creating Account..."
                      : "Verify & Create Account"}
                  </button>

                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm text-[#6E5B53] pt-1">
                    <span>Didn&apos;t receive the email? Check spam or resend:</span>
                    {resendSeconds > 0 ? (
                      <span className="font-semibold text-[#6E5B53] tabular-nums">
                        Resend code in {resendSeconds}s
                      </span>
                    ) : (
                      <button
                        type="button"
                        disabled={isSubmitting}
                        onClick={handleResendOtp}
                        className="inline-flex items-center min-h-[44px] font-bold text-[#B54E30] hover:text-[#7E3118] hover:underline underline-offset-2 disabled:opacity-50"
                      >
                        Resend Code
                      </button>
                    )}
                  </div>
                </form>
              )}
            </div>

            <p className="m-0 text-sm text-[#6E5B53]">© 2026 Mimsy</p>
          </div>
          <div className={`relative overflow-hidden flex-[1_1_440px] min-h-[420px] ${mode === "login" ? "" : "bg-[#F8CDB5] flex items-center justify-center"}`}>
            {mode === "login" ? (
              <img src={showcaseImageSrc || sideImg} alt="" className="absolute inset-0 w-full h-full object-cover" />
            ) : (
              <>
                <img src="/design/doily-dark.svg" alt="" aria-hidden="true" className="m-spin absolute max-w-none w-[900px] opacity-10" />
                <img src={sideImg} alt="Mimsy, crochet learning ecosystem" className="m-spin relative w-[min(70%,440px)] rounded-full bg-[#FBF4EE]" style={{ animationDuration: "60s" }} />
              </>
            )}
          </div>
      </main>
    </div>
  );
}
