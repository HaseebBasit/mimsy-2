"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, Lock, MailCheck } from "lucide-react";
import { SkillLevelChoice, useAuth } from "@/context/AuthContext";
import { AuthFrame } from "@/components/AuthFrame";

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
}

const EMPTY_QUERY: Record<string, string> = {};

export function AuthShell({
  initialMode,
  query = EMPTY_QUERY,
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

  return (
    <AuthFrame panel={mode}>
            <div className="m-reveal w-full max-w-[430px] flex flex-col gap-[18px]">
              <h1 className="m-h2 !text-[clamp(32px,3.2vw,46px)]">{heading}</h1>
              <p className="m-0 text-base leading-[1.55] text-[#6B474F]">{sub}</p>
              {/* Gated Purchase Redirect Banner */}
              {isCheckoutRedirect && (
                <div className="bg-[#FDEDE2] border border-[#F2DACD] rounded-[26px] p-3.5 flex items-start gap-2.5 text-xs sm:text-sm text-[#240A12]">
                  <Lock
                    className="w-4 h-4 text-[#B5132F] shrink-0 mt-0.5"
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
                className="grid grid-cols-2 gap-1 rounded-full bg-[#FDEDE2] p-1"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === "login"}
                  onClick={() => switchMode("login")}
                  className={`min-h-[46px] rounded-full text-[16px] font-bold transition-colors ${
                    mode === "login"
                      ? "bg-[#B5132F] text-white"
                      : "text-[#240A12] hover:text-[#B5132F]"
                  }`}
                >
                  Sign In
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === "signup"}
                  onClick={() => switchMode("signup")}
                  className={`min-h-[46px] rounded-full text-[16px] font-bold transition-colors ${
                    mode === "signup"
                      ? "bg-[#B5132F] text-white"
                      : "text-[#240A12] hover:text-[#B5132F]"
                  }`}
                >
                  Create Account
                </button>
              </div>

              {sessionExpired && mode === "login" && !authError && (
                <div
                  role="status"
                  className="rounded-[20px] bg-[#D5EEDC]/60 border border-[#D5EEDC] px-4 py-2.5 text-xs sm:text-sm font-semibold text-[#1D5B3F]"
                >
                  Your session expired. Please sign in again.
                </div>
              )}

              {/* Validation / Server Error Banner */}
              {authError && (
                <div
                  role="alert"
                  className="rounded-[20px] bg-[#F8CDB5] border border-[#F2DACD] px-4 py-2.5 text-xs sm:text-sm font-bold text-[#B5132F]"
                >
                  {authError}
                </div>
              )}

              {mode === "login" ? (
                <form onSubmit={handleLoginSubmit} className="space-y-4">
                  <div>
                    <label
                      htmlFor="login-email"
                      className="block text-[14px] font-bold text-[#240A12] mb-[7px]"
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
                      className="w-full min-h-[48px] bg-white border border-[#D9B5A5] focus:border-[#B5132F] rounded-[20px] px-4 py-2.5 text-[16px] text-[#240A12] placeholder:text-[#6B474F] transition-colors"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="login-password"
                      className="block text-[14px] font-bold text-[#240A12] mb-[7px]"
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
                        className="w-full min-h-[48px] bg-white border border-[#D9B5A5] focus:border-[#B5132F] rounded-[20px] pl-4 pr-12 py-2.5 text-[16px] text-[#240A12] placeholder:text-[#6B474F] transition-colors"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        aria-label={showPassword ? "Hide password" : "Show password"}
                        className="absolute right-1 top-1/2 -translate-y-1/2 min-w-[44px] min-h-[44px] inline-flex items-center justify-center text-[#6B474F] hover:text-[#240A12] rounded-[26px]"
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
                    <label className="inline-flex items-center min-h-[44px] gap-2 text-[#6B474F] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={rememberMe}
                        onChange={(e) => setRememberMe(e.target.checked)}
                        className="w-4 h-4 rounded-[20px] border-[#D9B5A5] text-[#B5132F] focus:ring-[#B5132F]"
                      />
                      <span>Remember Me</span>
                    </label>

                    <Link
                      href={
                        loginEmail.trim()
                          ? `/forgot-password?email=${encodeURIComponent(loginEmail.trim())}`
                          : "/forgot-password"
                      }
                      className="inline-flex items-center min-h-[44px] px-1 font-semibold text-[#B5132F] hover:text-[#7C0C1F] hover:underline underline-offset-2 transition-colors"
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

                  <p className="text-center text-sm text-[#6B474F] pt-1">
                    New to Mimsy?{" "}
                    <Link
                      href="/signup"
                      onClick={(e) => {
                        e.preventDefault();
                        switchMode("signup");
                      }}
                      className="inline-flex items-center min-h-[44px] font-bold text-[#B5132F] hover:text-[#7C0C1F] hover:underline underline-offset-2"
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
                      className="block text-[14px] font-bold text-[#240A12] mb-[7px]"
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
                      className="w-full min-h-[48px] bg-white border border-[#D9B5A5] focus:border-[#B5132F] rounded-[20px] px-4 py-2.5 text-[16px] text-[#240A12] placeholder:text-[#6B474F] transition-colors"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="signup-email"
                      className="block text-[14px] font-bold text-[#240A12] mb-[7px]"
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
                      className="w-full min-h-[48px] bg-white border border-[#D9B5A5] focus:border-[#B5132F] rounded-[20px] px-4 py-2.5 text-[16px] text-[#240A12] placeholder:text-[#6B474F] transition-colors"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="signup-password"
                      className="block text-[14px] font-bold text-[#240A12] mb-[7px]"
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
                        className="w-full min-h-[48px] bg-white border border-[#D9B5A5] focus:border-[#B5132F] rounded-[20px] pl-4 pr-12 py-2.5 text-[16px] text-[#240A12] placeholder:text-[#6B474F] transition-colors"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        aria-label={showPassword ? "Hide password" : "Show password"}
                        className="absolute right-1 top-1/2 -translate-y-1/2 min-w-[44px] min-h-[44px] inline-flex items-center justify-center text-[#6B474F] hover:text-[#240A12] rounded-[26px]"
                      >
                        {showPassword ? (
                          <EyeOff className="w-4 h-4" aria-hidden="true" />
                        ) : (
                          <Eye className="w-4 h-4" aria-hidden="true" />
                        )}
                      </button>
                    </div>
                  </div>

                  {/* Interactive "Your skill level" Radio Cards */}
                  <div>
                    <p className="text-[14px] font-bold text-[#240A12] mb-[7px]">
                      Your skill level
                    </p>
                    <div
                      role="radiogroup"
                      aria-label="Your skill level"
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
                            className={`cursor-pointer rounded-[26px] p-3.5 transition-all flex items-start gap-2.5 ${
                              isSelected
                                ? "border-2 border-[#B5132F] bg-[#FDEDE2]"
                                : "border border-[#F2DACD] bg-white hover:border-[#D9B5A5]"
                            }`}
                          >
                            <input
                              type="radio"
                              name="skill-level"
                              value={option.id}
                              checked={isSelected}
                              onChange={() => setSkillLevel(option.id)}
                              className="mt-0.5 w-4 h-4 text-[#B5132F] border-[#D9B5A5] focus:ring-[#B5132F]"
                            />
                            <div className="leading-tight">
                              <span className="block text-sm font-bold text-[#240A12]">
                                {option.label}
                              </span>
                              <span className="block text-xs text-[#6B474F] mt-0.5">
                                {option.subtitle}
                              </span>
                            </div>
                          </label>
                        );
                      })}
                    </div>
                  </div>

                  <div className="flex items-center min-h-[44px] gap-2.5 text-[15px] text-[#6B474F]">
                    <input
                      id="signup-agree-terms"
                      type="checkbox"
                      required
                      checked={agreedTerms}
                      onChange={(e) => setAgreedTerms(e.target.checked)}
                      className="w-5 h-5 flex-none cursor-pointer"
                    />
                    <label htmlFor="signup-agree-terms" className="leading-relaxed">
                      I agree to the{" "}
                      <Link
                        href="/terms"
                        className="inline-flex items-center min-h-[44px] py-1 font-bold text-[#B5132F] hover:text-[#7C0C1F] underline underline-offset-2"
                      >
                        Terms of Service
                      </Link>{" "}
                      &amp;{" "}
                      <Link
                        href="/privacy"
                        className="inline-flex items-center min-h-[44px] py-1 font-bold text-[#B5132F] hover:text-[#7C0C1F] underline underline-offset-2"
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

                  <p className="text-center text-sm text-[#6B474F] pt-1">
                    Already have an account?{" "}
                    <Link
                      href="/login"
                      onClick={(e) => {
                        e.preventDefault();
                        switchMode("login");
                      }}
                      className="inline-flex items-center min-h-[44px] font-bold text-[#B5132F] hover:text-[#7C0C1F] hover:underline underline-offset-2"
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
                  <div className="bg-[#FDEDE2] border border-[#F2DACD] rounded-[26px] p-4 flex items-start gap-3">
                    <div className="w-10 h-10 rounded-full bg-[#FDEDE2] text-[#B5132F] flex items-center justify-center shrink-0">
                      <MailCheck className="w-5 h-5" aria-hidden="true" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium text-[#240A12] leading-relaxed">
                        We sent a 6-digit verification code to{" "}
                        <strong className="font-bold text-[#240A12] break-all">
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
                        className="mt-1 inline-flex items-center min-h-[44px] text-xs font-bold text-[#B5132F] hover:text-[#7C0C1F] hover:underline underline-offset-2"
                      >
                        Change email
                      </button>
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="signup-otp"
                      className="block text-[14px] font-bold text-[#240A12] mb-[7px] text-center"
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
                      className="w-full min-h-[52px] bg-[#FDEDE2] border-2 border-[#F2DACD] focus:border-[#B5132F] focus:bg-white rounded-[26px] px-4 py-3.5 text-center font-mono text-2xl sm:text-3xl font-bold tracking-[0.45em] text-[#240A12] placeholder:text-[#6B474F] transition-colors"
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

                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm text-[#6B474F] pt-1">
                    <span>Didn&apos;t receive the email? Check spam or resend:</span>
                    {resendSeconds > 0 ? (
                      <span className="font-semibold text-[#6B474F] tabular-nums">
                        Resend code in {resendSeconds}s
                      </span>
                    ) : (
                      <button
                        type="button"
                        disabled={isSubmitting}
                        onClick={handleResendOtp}
                        className="inline-flex items-center min-h-[44px] font-bold text-[#B5132F] hover:text-[#7C0C1F] hover:underline underline-offset-2 disabled:opacity-50"
                      >
                        Resend Code
                      </button>
                    )}
                  </div>
                </form>
              )}
            </div>
    </AuthFrame>
  );
}
