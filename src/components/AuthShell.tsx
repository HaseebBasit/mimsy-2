"use client";

import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import Script from "next/script";
import { useRouter, useSearchParams } from "next/navigation";
import { Check, Eye, EyeOff, Lock } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { MimsyMark } from "@/components/MimsyLogo";
import { MediaPlaceholder } from "@/components/MediaPlaceholder";
import { SkillLevelChoice, useAuth } from "@/context/AuthContext";

declare global {
  interface Window {
    google?: {
      accounts?: {
        id?: {
          initialize: (config: {
            client_id: string;
            callback: (response: { credential?: string }) => void;
            ux_mode?: "popup" | "redirect";
            context?: "signin" | "signup" | "use";
          }) => void;
          renderButton: (
            parent: HTMLElement,
            options: {
              theme?: "outline" | "filled_blue" | "filled_black";
              size?: "large" | "medium" | "small";
              width?: number;
              text?: "signin_with" | "signup_with" | "continue_with";
              shape?: "rectangular" | "pill";
            }
          ) => void;
          prompt: () => void;
        };
      };
    };
  }
}

const GOOGLE_CLIENT_ID =
  process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID?.trim() || "";

type AuthMode = "login" | "signup";

interface AuthShellProps {
  initialMode: AuthMode;
  founderAvatarSrc?: string;
  showcaseImageSrc?: string;
}

function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.54-.2-2.27H12v4.3h6.45a5.52 5.52 0 0 1-2.39 3.62v3.01h3.87c2.26-2.08 3.56-5.15 3.56-8.66Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.07 7.94-2.91l-3.87-3.01c-1.07.72-2.45 1.15-4.07 1.15-3.13 0-5.78-2.11-6.73-4.96H1.27v3.1A12 12 0 0 0 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.27 14.27A7.2 7.2 0 0 1 4.9 12c0-.79.14-1.56.37-2.27V6.63H1.27A12 12 0 0 0 0 12c0 1.94.46 3.77 1.27 5.37l4-3.1Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.77c1.76 0 3.34.61 4.58 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0 7.31 0 3.25 2.69 1.27 6.63l4 3.1c.95-2.85 3.6-4.96 6.73-4.96Z"
      />
    </svg>
  );
}

function AuthShellInner({
  initialMode,
  founderAvatarSrc,
  showcaseImageSrc,
}: AuthShellProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { login, signup, googleLogin } = useAuth();
  const googleButtonHostRef = useRef<HTMLDivElement | null>(null);
  const [gsiReady, setGsiReady] = useState(false);

  const [mode, setMode] = useState<AuthMode>(initialMode);
  const [showPassword, setShowPassword] = useState(false);

  // Sign In state
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(true);
  const [forgotNotice, setForgotNotice] = useState(false);

  // Create Account state
  const [fullName, setFullName] = useState("");
  const [signupEmail, setSignupEmail] = useState("");
  const [signupPassword, setSignupPassword] = useState("");
  const [skillLevel, setSkillLevel] = useState<SkillLevelChoice>("Beginner");
  const [agreedTerms, setAgreedTerms] = useState(true);
  const [authError, setAuthError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const redirectTarget = searchParams.get("redirect");
  const isCheckoutRedirect = redirectTarget === "/checkout";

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
    setForgotNotice(false);
    setAuthError("");
    setShowPassword(false);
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
      const res = await login(loginEmail, loginPassword);
      if (!res.ok) {
        setAuthError(res.error || "Could not sign in.");
        return;
      }
      router.push(buildPostAuthDestination());
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSignupSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");
    setIsSubmitting(true);
    try {
      const res = await signup(fullName, signupEmail, signupPassword, skillLevel);
      if (!res.ok) {
        setAuthError(res.error || "Could not create account.");
        return;
      }
      router.push(buildPostAuthDestination());
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleGoogleCredential = useCallback(
    async (response: { credential?: string }) => {
      const idToken = response?.credential;
      if (!idToken) {
        setAuthError("Google Sign-In did not return a valid credential.");
        return;
      }

      setAuthError("");
      setIsSubmitting(true);
      try {
        const res = await googleLogin(idToken);
        if (!res.ok) {
          setAuthError(res.error || "Could not verify Google account.");
          return;
        }
        router.push(buildPostAuthDestination());
      } finally {
        setIsSubmitting(false);
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [googleLogin, router]
  );

  const initGoogleIdentity = useCallback(() => {
    if (
      !GOOGLE_CLIENT_ID ||
      typeof window === "undefined" ||
      !window.google?.accounts?.id
    ) {
      return;
    }

    window.google.accounts.id.initialize({
      client_id: GOOGLE_CLIENT_ID,
      callback: (resp) => {
        void handleGoogleCredential(resp);
      },
      ux_mode: "popup",
      context: mode === "signup" ? "signup" : "signin",
    });

    if (googleButtonHostRef.current) {
      googleButtonHostRef.current.innerHTML = "";
      window.google.accounts.id.renderButton(googleButtonHostRef.current, {
        theme: "outline",
        size: "large",
        width: 400,
        text: "continue_with",
        shape: "rectangular",
      });
    }
    setGsiReady(true);
  }, [handleGoogleCredential, mode]);

  useEffect(() => {
    if (typeof window !== "undefined" && window.google?.accounts?.id) {
      initGoogleIdentity();
    }
  }, [initGoogleIdentity]);

  const handleGoogleContinue = () => {
    setAuthError("");
    if (!GOOGLE_CLIENT_ID) {
      setAuthError(
        "Google Sign-In is not configured yet (set NEXT_PUBLIC_GOOGLE_CLIENT_ID). Please sign in using your email and password."
      );
      return;
    }

    const gsiButton = googleButtonHostRef.current?.querySelector(
      '[role="button"], button'
    ) as HTMLElement | null;
    if (gsiButton) {
      gsiButton.click();
      return;
    }

    if (window.google?.accounts?.id) {
      window.google.accounts.id.prompt();
    } else {
      setAuthError(
        "Google Sign-In is still loading. Please try again in a moment."
      );
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF6F2] text-[#231915]">
      {GOOGLE_CLIENT_ID && (
        <Script
          src="https://accounts.google.com/gsi/client"
          strategy="afterInteractive"
          onLoad={initGoogleIdentity}
        />
      )}
      <Navbar />

      <main className="flex-1 px-4 sm:px-6 lg:px-8">
        <div className="max-w-5xl mx-auto my-8 md:my-10 bg-white border border-[#EFE4DD] rounded-2xl shadow-card overflow-hidden grid grid-cols-1 lg:grid-cols-12">
          {/* Left Column: Brand Welcome & Maker Social Proof */}
          <div className="lg:col-span-5 bg-[#F4E7E0] p-8 md:p-10 flex flex-col justify-between gap-6">
            <div>
              <div className="flex items-center gap-2.5">
                <MimsyMark color="#C86442" size={34} />
                <span className="text-xs font-bold uppercase tracking-wider text-[#C86442]">
                  Welcome to Mimsy
                </span>
              </div>

              <h1 className="mt-4 font-serif font-bold text-3xl md:text-4xl text-[#231915] leading-tight">
                Your Space to Learn &amp; Make Crochet
              </h1>

              <p className="mt-3 text-sm sm:text-base text-[#5E504A] leading-relaxed">
                Join over 15,000 makers turning yarn into handmade gifts, plushies, and cozy
                garments.
              </p>

              {/* Founder Pull-Quote Card */}
              <div className="bg-white/90 border border-[#EBD7CC] rounded-xl p-4 my-6 flex items-start gap-3">
                <div className="w-11 h-11 shrink-0">
                  <MediaPlaceholder
                    type="portrait"
                    src={founderAvatarSrc}
                    aspectClassName="aspect-square"
                    compact
                    label="Founder Avatar (44x44)"
                    className="rounded-full h-full"
                  />
                </div>
                <div>
                  <p className="text-xs sm:text-sm italic text-[#231915] leading-relaxed">
                    &ldquo;Stitch by stitch, anyone can learn crochet. Whether you’re tying your
                    first slip knot or shaping a cardigan, you belong here.&rdquo;
                  </p>
                  <p className="mt-1.5 text-xs font-bold text-[#9E472A]">
                    — Mimsy, Founder
                  </p>
                </div>
              </div>
            </div>

            <MediaPlaceholder
              type="image"
              src={showcaseImageSrc}
              aspectClassName="aspect-[16/10]"
              label="Amigurumi Bear, Bunny & Yarn Illustration (16:10)"
              className="rounded-xl"
            />
          </div>

          {/* Right Column: Interactive Sign In & Create Account Form */}
          <div className="lg:col-span-7 bg-white p-8 md:p-10 flex flex-col justify-between">
            <div>
              {/* Gated Purchase Redirect Banner */}
              {isCheckoutRedirect && (
                <div className="mb-5 bg-[#F9EFEA] border border-[#E4C7B9] rounded-xl p-3.5 flex items-start gap-2.5 text-xs sm:text-sm text-[#231915]">
                  <Lock
                    className="w-4 h-4 text-[#C86442] shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <p className="font-medium leading-snug">
                    Sign in or create a free account to complete your purchase and save it to your
                    personal library.
                  </p>
                </div>
              )}

              {/* Top Mode Switcher Tabs */}
              <div
                role="tablist"
                aria-label="Account Authentication Mode"
                className="grid grid-cols-2 border-b border-[#EFE4DD]"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === "login"}
                  onClick={() => switchMode("login")}
                  className={`pb-3.5 text-sm sm:text-base font-bold transition-colors border-b-2 -mb-px ${
                    mode === "login"
                      ? "text-[#C86442] border-[#C86442]"
                      : "text-[#5E504A] border-transparent hover:text-[#231915]"
                  }`}
                >
                  Sign In
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === "signup"}
                  onClick={() => switchMode("signup")}
                  className={`pb-3.5 text-sm sm:text-base font-bold transition-colors border-b-2 -mb-px ${
                    mode === "signup"
                      ? "text-[#C86442] border-[#C86442]"
                      : "text-[#5E504A] border-transparent hover:text-[#231915]"
                  }`}
                >
                  Create Account
                </button>
              </div>

              {/* Social OAuth Button */}
              <div className="mt-6">
                <div className="relative w-full">
                  <button
                    type="button"
                    disabled={isSubmitting}
                    onClick={handleGoogleContinue}
                    className="w-full border border-[#E5D8D0] hover:bg-[#FAF6F2] rounded-xl py-2.5 px-4 font-medium text-sm text-[#231915] flex items-center justify-center gap-2.5 transition-colors disabled:opacity-60"
                  >
                    <GoogleIcon />
                    Continue with Google
                  </button>
                  {GOOGLE_CLIENT_ID && gsiReady && (
                    <div
                      ref={googleButtonHostRef}
                      aria-hidden="true"
                      className="absolute inset-0 opacity-0 overflow-hidden flex items-center justify-center cursor-pointer"
                    />
                  )}
                </div>

                <div className="relative my-5 flex items-center justify-center">
                  <div className="absolute inset-x-0 top-1/2 border-t border-[#EFE4DD]" />
                  <span className="relative bg-white px-3 text-xs font-medium text-[#8A7B74]">
                    {mode === "login" ? "or sign in with email" : "or sign up with email"}
                  </span>
                </div>
              </div>

              {/* Form Body */}
              {authError && (
                <div className="mb-4 rounded-xl bg-[#F7E3DC] border border-[#E4C7B9] px-4 py-2.5 text-xs sm:text-sm font-bold text-[#9E472A]">
                  {authError}
                </div>
              )}

              {mode === "login" ? (
                <form onSubmit={handleLoginSubmit} className="space-y-4">
                  <div>
                    <label
                      htmlFor="login-email"
                      className="block text-xs font-bold uppercase tracking-wider text-[#5E504A] mb-1.5"
                    >
                      Email Address
                    </label>
                    <input
                      id="login-email"
                      type="email"
                      required
                      value={loginEmail}
                      onChange={(e) => setLoginEmail(e.target.value)}
                      placeholder="e.g., haseeb@example.com"
                      className="w-full bg-[#FAF6F2]/50 border border-[#E5D8D0] focus:border-[#C86442] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#C86442]/15 rounded-xl px-4 py-2.5 text-sm text-[#231915] placeholder:text-[#8A7B74] transition-colors"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="login-password"
                      className="block text-xs font-bold uppercase tracking-wider text-[#5E504A] mb-1.5"
                    >
                      Password
                    </label>
                    <div className="relative">
                      <input
                        id="login-password"
                        type={showPassword ? "text" : "password"}
                        required
                        value={loginPassword}
                        onChange={(e) => setLoginPassword(e.target.value)}
                        placeholder="Enter your password"
                        className="w-full bg-[#FAF6F2]/50 border border-[#E5D8D0] focus:border-[#C86442] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#C86442]/15 rounded-xl pl-4 pr-11 py-2.5 text-sm text-[#231915] placeholder:text-[#8A7B74] transition-colors"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        aria-label={showPassword ? "Hide password" : "Show password"}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-[#5E504A] hover:text-[#231915] p-1"
                      >
                        {showPassword ? (
                          <EyeOff className="w-4 h-4" aria-hidden="true" />
                        ) : (
                          <Eye className="w-4 h-4" aria-hidden="true" />
                        )}
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 text-xs sm:text-sm">
                    <label className="inline-flex items-center gap-2 text-[#5E504A] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={rememberMe}
                        onChange={(e) => setRememberMe(e.target.checked)}
                        className="w-4 h-4 rounded border-[#D5C2B7] text-[#C86442] focus:ring-[#C86442]"
                      />
                      <span>Remember Me</span>
                    </label>

                    <button
                      type="button"
                      onClick={() => setForgotNotice(true)}
                      className="font-semibold text-[#C86442] hover:text-[#B25333] hover:underline underline-offset-2 transition-colors"
                    >
                      Forgot Password?
                    </button>
                  </div>

                  {forgotNotice && (
                    <p className="text-xs text-[#4D5E46] bg-[#DCE3D6]/60 border border-[#DCE3D6] rounded-lg px-3 py-2">
                      If an account exists for that email, a password reset link is on its way.
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full bg-[#C86442] hover:bg-[#B25333] disabled:opacity-60 text-white py-3 rounded-xl font-semibold text-sm sm:text-base shadow-sm transition-colors"
                  >
                    {isSubmitting
                      ? "Signing In..."
                      : isCheckoutRedirect
                        ? "Sign In & Continue to Checkout"
                        : "Sign In to My Account"}
                  </button>

                  <p className="text-center text-sm text-[#5E504A] pt-1">
                    New to Mimsy?{" "}
                    <Link
                      href="/signup"
                      onClick={(e) => {
                        e.preventDefault();
                        switchMode("signup");
                      }}
                      className="font-bold text-[#C86442] hover:text-[#B25333] hover:underline underline-offset-2"
                    >
                      Create a Free Account
                    </Link>
                  </p>
                </form>
              ) : (
                <form onSubmit={handleSignupSubmit} className="space-y-4">
                  <div>
                    <label
                      htmlFor="signup-name"
                      className="block text-xs font-bold uppercase tracking-wider text-[#5E504A] mb-1.5"
                    >
                      Full Name
                    </label>
                    <input
                      id="signup-name"
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="e.g., Haseeb Basit"
                      className="w-full bg-[#FAF6F2]/50 border border-[#E5D8D0] focus:border-[#C86442] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#C86442]/15 rounded-xl px-4 py-2.5 text-sm text-[#231915] placeholder:text-[#8A7B74] transition-colors"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="signup-email"
                      className="block text-xs font-bold uppercase tracking-wider text-[#5E504A] mb-1.5"
                    >
                      Email Address
                    </label>
                    <input
                      id="signup-email"
                      type="email"
                      required
                      value={signupEmail}
                      onChange={(e) => setSignupEmail(e.target.value)}
                      placeholder="e.g., haseeb@example.com"
                      className="w-full bg-[#FAF6F2]/50 border border-[#E5D8D0] focus:border-[#C86442] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#C86442]/15 rounded-xl px-4 py-2.5 text-sm text-[#231915] placeholder:text-[#8A7B74] transition-colors"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="signup-password"
                      className="block text-xs font-bold uppercase tracking-wider text-[#5E504A] mb-1.5"
                    >
                      Password
                    </label>
                    <div className="relative">
                      <input
                        id="signup-password"
                        type={showPassword ? "text" : "password"}
                        required
                        minLength={6}
                        value={signupPassword}
                        onChange={(e) => setSignupPassword(e.target.value)}
                        placeholder="Create a password (min. 6 characters)"
                        className="w-full bg-[#FAF6F2]/50 border border-[#E5D8D0] focus:border-[#C86442] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#C86442]/15 rounded-xl pl-4 pr-11 py-2.5 text-sm text-[#231915] placeholder:text-[#8A7B74] transition-colors"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        aria-label={showPassword ? "Hide password" : "Show password"}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-[#5E504A] hover:text-[#231915] p-1"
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
                    <p className="text-xs font-bold uppercase tracking-wider text-[#5E504A] mb-2">
                      Select Your Skill Level
                    </p>
                    <div
                      role="radiogroup"
                      aria-label="Select Your Skill Level"
                      className="grid grid-cols-1 sm:grid-cols-2 gap-3"
                    >
                      {(
                        [
                          { id: "Beginner", subtitle: "Start with Basics" },
                          { id: "Advanced", subtitle: "Garments & Amigurumi" },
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
                              className="mt-0.5 w-4 h-4 text-[#C86442] border-[#D5C2B7] focus:ring-[#C86442]"
                            />
                            <div className="leading-tight">
                              <span className="block text-sm font-bold text-[#231915]">
                                {option.id}
                              </span>
                              <span className="block text-xs text-[#5E504A] mt-0.5">
                                {option.subtitle}
                              </span>
                            </div>
                          </label>
                        );
                      })}
                    </div>
                  </div>

                  <label className="flex items-start gap-2.5 text-xs text-[#5E504A] cursor-pointer pt-1">
                    <input
                      type="checkbox"
                      required
                      checked={agreedTerms}
                      onChange={(e) => setAgreedTerms(e.target.checked)}
                      className="mt-0.5 w-4 h-4 rounded border-[#D5C2B7] text-[#C86442] focus:ring-[#C86442]"
                    />
                    <span>I agree to the Terms of Service &amp; Privacy Policy</span>
                  </label>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full bg-[#C86442] hover:bg-[#B25333] disabled:opacity-60 text-white py-3 rounded-xl font-semibold text-sm sm:text-base shadow-sm transition-colors"
                  >
                    {isSubmitting
                      ? "Creating Account..."
                      : isCheckoutRedirect
                        ? "Create Account & Continue to Checkout"
                        : "Create My Account & Get Started"}
                  </button>

                  <p className="text-center text-sm text-[#5E504A] pt-1">
                    Already have an account?{" "}
                    <Link
                      href="/login"
                      onClick={(e) => {
                        e.preventDefault();
                        switchMode("login");
                      }}
                      className="font-bold text-[#C86442] hover:text-[#B25333] hover:underline underline-offset-2"
                    >
                      Sign In
                    </Link>
                  </p>
                </form>
              )}
            </div>

            {/* Bottom Member Benefits Box */}
            <div className="bg-[#F9EFEA] border border-[#EBD7CC] rounded-xl p-4 mt-6">
              <p className="text-sm font-bold text-[#231915] mb-2.5">
                Member Benefits Included:
              </p>
              <ul className="space-y-1.5 text-xs sm:text-sm text-[#5E504A]">
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-[#4D5E46] shrink-0" aria-hidden="true" />
                  <span>Track Completed &amp; Ongoing Courses</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-[#4D5E46] shrink-0" aria-hidden="true" />
                  <span>Book Live 1-on-1 Mentorship with Mimsy</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-[#C86442] shrink-0" aria-hidden="true" />
                  <span>Access Instant-Download PDF Pattern Library</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}

export function AuthShell(props: AuthShellProps) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#FAF6F2] flex items-center justify-center text-sm text-[#5E504A]">
          Loading sign in...
        </div>
      }
    >
      <AuthShellInner {...props} />
    </Suspense>
  );
}
