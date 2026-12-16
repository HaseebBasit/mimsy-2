"use client";

import { announcePaymentSubmitted } from "@/lib/paymentSubmitted";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { useRouter } from "next/navigation";
import {
  fetchDashboardOverview,
  getStoredToken,
  loginUser,
  resetPasswordApi,
  SESSION_EXPIRED_EVENT,
  sendSignupOtpApi,
  setStoredToken,
  submitCheckout,
  toggleLectureProgress,
  updateUserProfileApi,
  verifySignupOtpApi,
} from "@/lib/api";
import type { LmsTutorialVideoConfig } from "@/data/adminSettings";

export type SkillLevelChoice = "Beginner" | "Advanced";

export interface UserProfile {
  name: string;
  email: string;
  skillLevel: SkillLevelChoice;
  timezone?: string;
  avatarUrl?: string;
  twoFactorEnabled?: boolean;
  activeDays?: number;
}

export interface CheckoutItemPayload {
  type: "pattern" | "course" | "live";
  slug: string;
  title: string;
  priceUsd: number;
  pricePkr: number;
  isFree?: boolean;
  pdfUrl?: string;
  videoUrl?: string;
  tier?: "beginner" | "advanced";
  tierLabel?: string;
  slot?: string;
  /** Live sessions: the slot time in the instructor's GMT+8 timezone. */
  slotGMT8?: string;
  /** Live sessions: the same slot time in the student's PKT timezone. */
  slotLocal?: string;
  platform?: "Google Meet" | "Zoom";
  note?: string;
}

export interface PurchasedPattern {
  slug: string;
  orderId?: string;
  title: string;
  tierLabel: string;
  hookSize?: string;
  pdfUrl?: string;
  status: "Unlocked" | "Pending Verification";
  purchasedAt: string;
  receiptRef?: string;
}

export interface PurchasedCourse {
  id: string;
  slug?: string;
  orderId?: string;
  title: string;
  instructor: string;
  levelLabel: string;
  completedLectures: number;
  totalLectures: number;
  completedLectureIds?: string[];
  lastWatchedTitle: string;
  lastWatchedLectureId?: string;
  percentComplete?: number;
  estimatedCompletion: string;
  status: "Unlocked" | "Pending Verification";
  receiptRef?: string;
}

export interface LiveBooking {
  id: string;
  orderId?: string;
  title: string;
  dateLabel: string;
  gmt8Time: string;
  pktTime: string;
  platform: "Google Meet" | "Zoom";
  mentor: string;
  topic: string;
  meetingLink?: string;
  meetingId?: string;
  passcode?: string;
  status: "Confirmed" | "Pending Verification" | "Completed";
  receiptRef?: string;
}

export interface DashboardStats {
  coursesInProgress: number;
  completedCourses: number;
  totalHoursWatched: number;
  certificatesEarned: number;
}

interface AuthContextValue {
  user: UserProfile | null;
  isHydrated: boolean;
  apiSource: "api" | "fallback";
  unlockedPatterns: PurchasedPattern[];
  unlockedCourses: PurchasedCourse[];
  liveBookings: LiveBooking[];
  lmsTutorialVideo: LmsTutorialVideoConfig | null;
  dashboardStats: DashboardStats;
  activeCheckout: CheckoutItemPayload | null;
  login: (
    email: string,
    password?: string,
    rememberMe?: boolean
  ) => Promise<{ ok: boolean; error?: string }>;
  completePasswordReset: (input: {
    email: string;
    otp: string;
    newPassword: string;
  }) => Promise<{ ok: boolean; error?: string }>;
  sendSignupOtp: (input: {
    name: string;
    email: string;
    password: string;
    skillLevel: SkillLevelChoice;
  }) => Promise<{ ok: boolean; error?: string }>;
  verifySignupOtp: (input: {
    email: string;
    otp: string;
  }) => Promise<{ ok: boolean; error?: string }>;
  logout: () => void;
  openCheckout: (item: CheckoutItemPayload) => void;
  closeCheckout: () => void;
  startPaidAction: (item: CheckoutItemPayload) => void;
  refreshDashboard: () => Promise<void>;
  completePurchase: (
    item: CheckoutItemPayload,
    method: "Local Bank" | "JazzCash" | "EasyPaisa",
    receiptRef?: string,
    receiptFile?: File | null,
    receiptImageUrl?: string
  ) => Promise<void>;
  toggleCourseLecture: (
    courseSlug: string,
    lectureId: string,
    lectureTitle?: string
  ) => Promise<void>;
  updateProfile: (input: {
    name: string;
    skillLevel: SkillLevelChoice;
    timezone: string;
    avatarUrl?: string;
    twoFactorEnabled?: boolean;
  }) => Promise<{ ok: boolean; error?: string }>;
}

const STORAGE_KEY = "mimsy_auth_state_v3";

// Per-user caches written by earlier builds. They were never read back but
// kept a signed-out user's library and notes on the device, so purge them.
const LEGACY_USER_CACHE_KEYS = [
  "mimsy_live_sessions_v2",
  "mimsy_student_patterns_library_v2",
  "mimsy_student_resources_v2",
  "mimsy_stitch_notes_v2",
  "mimsy_student_courses_catalog_v2",
];

function purgeLegacyUserCaches() {
  try {
    for (const key of LEGACY_USER_CACHE_KEYS) {
      window.localStorage.removeItem(key);
    }
  } catch {
    // Storage unavailable
  }
}

const EMPTY_STATS: DashboardStats = {
  coursesInProgress: 0,
  completedCourses: 0,
  totalHoursWatched: 0,
  certificatesEarned: 0,
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [user, setUser] = useState<UserProfile | null>(null);
  const [unlockedPatterns, setUnlockedPatterns] = useState<PurchasedPattern[]>(
    []
  );
  const [unlockedCourses, setUnlockedCourses] = useState<PurchasedCourse[]>([]);
  const [liveBookings, setLiveBookings] = useState<LiveBooking[]>([]);
  const [lmsTutorialVideo, setLmsTutorialVideo] =
    useState<LmsTutorialVideoConfig | null>(null);
  const [dashboardStats, setDashboardStats] =
    useState<DashboardStats>(EMPTY_STATS);
  const [activeCheckout, setActiveCheckout] =
    useState<CheckoutItemPayload | null>(null);
  const [apiSource, setApiSource] = useState<"api" | "fallback">("fallback");
  const [persistSession, setPersistSession] = useState(true);
  const [isHydrated, setIsHydrated] = useState(false);

  // Hydrate authenticated session cleanly
  useEffect(() => {
    try {
      const token = getStoredToken();
      const localRaw = window.localStorage.getItem(STORAGE_KEY);
      const sessionRaw = window.sessionStorage.getItem(STORAGE_KEY);
      const raw = localRaw || sessionRaw;
      if (token && raw) {
        const parsed = JSON.parse(raw);
        if (parsed.user) setUser(parsed.user);
        setPersistSession(Boolean(localRaw || !sessionRaw));
      } else if (!token && raw) {
        window.localStorage.removeItem(STORAGE_KEY);
        window.sessionStorage.removeItem(STORAGE_KEY);
      }
    } catch {
      // Ignore corrupted storage
    } finally {
      setIsHydrated(true);
    }
  }, []);

  // Persist user profile cache cleanly while authenticated
  useEffect(() => {
    if (!isHydrated) return;
    try {
      if (!user) {
        window.localStorage.removeItem(STORAGE_KEY);
        window.sessionStorage.removeItem(STORAGE_KEY);
        return;
      }
      if (persistSession) {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ user }));
        window.sessionStorage.removeItem(STORAGE_KEY);
      } else {
        window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify({ user }));
        window.localStorage.removeItem(STORAGE_KEY);
      }
    } catch {
      // Ignore storage quota errors
    }
  }, [user, isHydrated, persistSession]);

  const login = useCallback(
    async (
      email: string,
      password = "",
      rememberMe = true
    ): Promise<{ ok: boolean; error?: string }> => {
      const cleanEmail = email.trim();
      if (!cleanEmail || !password) {
        return { ok: false, error: "Email and password are required." };
      }

      const apiRes = await loginUser({
        email: cleanEmail,
        password,
        rememberMe,
      });
      if (apiRes.source === "api") {
        if (apiRes.error) {
          return { ok: false, error: apiRes.error };
        }
        if (apiRes.user) {
          setPersistSession(rememberMe);
          setApiSource("api");
          setUnlockedPatterns([]);
          setUnlockedCourses([]);
          setLiveBookings([]);
          setDashboardStats(EMPTY_STATS);
          setUser(apiRes.user);
          return { ok: true };
        }
      }

      return {
        ok: false,
        error: "Unable to connect to the MIMSY server. Please try again.",
      };
    },
    []
  );

  const completePasswordReset = useCallback(
    async (input: {
      email: string;
      otp: string;
      newPassword: string;
    }): Promise<{ ok: boolean; error?: string }> => {
      const res = await resetPasswordApi(input);
      if (res.error || !res.user) {
        return { ok: false, error: res.error || "Could not reset password." };
      }
      purgeLegacyUserCaches();
      setPersistSession(true);
      setApiSource("api");
      setUnlockedPatterns([]);
      setUnlockedCourses([]);
      setLiveBookings([]);
      setDashboardStats(EMPTY_STATS);
      setUser(res.user);
      return { ok: true };
    },
    []
  );

  const sendSignupOtp = useCallback(
    async (input: {
      name: string;
      email: string;
      password: string;
      skillLevel: SkillLevelChoice;
    }): Promise<{ ok: boolean; error?: string }> => {
      return sendSignupOtpApi({
        name: input.name.trim(),
        email: input.email.trim(),
        password: input.password,
        skillLevel: input.skillLevel,
      });
    },
    []
  );

  const verifySignupOtp = useCallback(
    async (input: {
      email: string;
      otp: string;
    }): Promise<{ ok: boolean; error?: string }> => {
      const apiRes = await verifySignupOtpApi({
        email: input.email.trim(),
        otp: input.otp.trim(),
      });
      if (apiRes.source === "api" && !apiRes.error && apiRes.user) {
        setApiSource("api");
        setUnlockedPatterns([]);
        setUnlockedCourses([]);
        setLiveBookings([]);
        setDashboardStats(EMPTY_STATS);
        setUser(apiRes.user);
        return { ok: true };
      }
      return {
        ok: false,
        error: apiRes.error || "Invalid or expired verification code.",
      };
    },
    []
  );

  const clearSessionState = useCallback(() => {
    setStoredToken(null);
    purgeLegacyUserCaches();
    setUser(null);
    setUnlockedPatterns([]);
    setUnlockedCourses([]);
    setLiveBookings([]);
    setDashboardStats(EMPTY_STATS);
    setActiveCheckout(null);
  }, []);

  const logout = useCallback(() => {
    clearSessionState();
    router.push("/");
  }, [router, clearSessionState]);

  // An API call answered 401 with our token: the session expired or was
  // revoked (e.g. password changed elsewhere). Sign out locally.
  useEffect(() => {
    const handleExpired = () => {
      clearSessionState();
      if (window.location.pathname.startsWith("/dashboard")) {
        router.replace("/login?expired=1");
      }
    };
    window.addEventListener(SESSION_EXPIRED_EVENT, handleExpired);
    return () => window.removeEventListener(SESSION_EXPIRED_EVENT, handleExpired);
  }, [clearSessionState, router]);

  const openCheckout = useCallback((item: CheckoutItemPayload) => {
    if ((item.isFree || item.priceUsd <= 0) && item.type !== "live") {
      return;
    }
    setActiveCheckout(item);
  }, []);

  const closeCheckout = useCallback(() => {
    setActiveCheckout(null);
  }, []);

  const startPaidAction = useCallback(
    (item: CheckoutItemPayload) => {
      if ((item.isFree || item.priceUsd <= 0) && item.type !== "live") {
        const params = new URLSearchParams();
        params.set("type", item.type);
        params.set("slug", item.slug);
        if (item.tier) params.set("tier", item.tier);
        router.push(`/checkout?${params.toString()}`);
        return;
      }

      if (user) {
        setActiveCheckout(item);
        return;
      }

      const params = new URLSearchParams();
      params.set("redirect", "/checkout");
      params.set("type", item.type);
      params.set("slug", item.slug);
      if (item.tier) params.set("tier", item.tier);
      if (item.slot) params.set("slot", item.slot);
      if (item.platform) params.set("platform", item.platform);

      router.push(`/login?${params.toString()}`);
    },
    [user, router]
  );

  const refreshDashboard = useCallback(async () => {
    const result = await fetchDashboardOverview();
    setApiSource(result.source);

    if (result.source === "api" && result.data) {
      if (result.data.user) {
        setUser(result.data.user);
      }
      setUnlockedPatterns(
        Array.isArray(result.data.unlockedPatterns)
          ? result.data.unlockedPatterns
          : []
      );
      setUnlockedCourses(
        Array.isArray(result.data.unlockedCourses)
          ? result.data.unlockedCourses
          : []
      );
      setLiveBookings(
        Array.isArray(result.data.liveBookings) ? result.data.liveBookings : []
      );
      setLmsTutorialVideo(result.data.lmsTutorialVideo || null);
      setDashboardStats({
        coursesInProgress: result.data.stats?.coursesInProgress ?? 0,
        completedCourses: result.data.stats?.completedCourses ?? 0,
        totalHoursWatched: result.data.stats?.totalHoursWatched ?? 0,
        certificatesEarned: result.data.stats?.certificatesEarned ?? 0,
      });
    }
  }, []);

  const completePurchase = useCallback(
    async (
      item: CheckoutItemPayload,
      method: "Local Bank" | "JazzCash" | "EasyPaisa",
      receiptRef?: string,
      receiptFile?: File | null,
      receiptImageUrl?: string
    ) => {
      const result = await submitCheckout({
        item,
        method,
        userEmail: user?.email || "",
        userName: user?.name || "Maker",
        receiptRef,
        receiptFile,
        receiptImageUrl,
      });

      if (!result.ok) {
        throw new Error(
          result.error || "Could not submit payment receipt. Please try again."
        );
      }

      setApiSource("api");
      const isPending = result.status === "Pending Verification";
      const todayLabel = new Date().toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      });

      if (item.type === "pattern") {
        const tierSuffix = item.tierLabel ? ` - ${item.tierLabel}` : "";
        setUnlockedPatterns((prev) => {
          const filtered = prev.filter((p) => p.slug !== item.slug);
          return [
            {
              slug: item.slug,
              orderId: result.orderId,
              title: `${item.title}${tierSuffix}`,
              tierLabel: item.tierLabel || "Full Pattern",
              hookSize: "3.5mm hook",
              status: isPending ? "Pending Verification" : "Unlocked",
              purchasedAt: todayLabel,
              receiptRef,
            },
            ...filtered,
          ];
        });
      } else if (item.type === "course") {
        setUnlockedCourses((prev) => {
          const exists = prev.find((c) => c.id === item.slug);
          if (exists) {
            return prev.map((c) =>
              c.id === item.slug
                ? {
                    ...c,
                    orderId: result.orderId || c.orderId,
                    status: isPending ? "Pending Verification" : "Unlocked",
                    receiptRef,
                  }
                : c
            );
          }
          return [
            {
              id: item.slug,
              slug: item.slug,
              orderId: result.orderId,
              title: item.title,
              instructor: "Mimsy",
              levelLabel: item.tierLabel || "All Levels",
              completedLectures: 0,
              totalLectures: 18,
              completedLectureIds: [],
              lastWatchedTitle: "Lecture 1 - Getting Started & Yarn Setup",
              lastWatchedLectureId: "lec-1",
              percentComplete: 0,
              estimatedCompletion: new Date(
                Date.now() + 21 * 86400000
              ).toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
                year: "numeric",
              }),
              status: isPending ? "Pending Verification" : "Unlocked",
              receiptRef,
            },
            ...prev,
          ];
        });
      } else if (item.type === "live") {
        const fallbackDateLabel = new Date(
          Date.now() + 86400000
        ).toLocaleDateString("en-US", {
          weekday: "long",
          month: "short",
          day: "numeric",
          year: "numeric",
        });
        const slotParts = (
          item.slot || `${fallbackDateLabel} • 2:30 PM`
        ).split("•");
        const dateLabel = slotParts[0]?.trim() || fallbackDateLabel;
        const timeLabel = slotParts[1]?.trim() || "02:30 PM GMT+8";

        const newBooking: LiveBooking = {
          id: result.orderId || `session-${Date.now()}`,
          orderId: result.orderId,
          title: item.title || "Amigurumi Decreases & Tension Check",
          dateLabel,
          gmt8Time: timeLabel.includes("PKT") ? "Synced Slot" : timeLabel,
          pktTime: timeLabel.includes("PKT")
            ? timeLabel
            : "Converted to Local Time",
          platform: item.platform || "Google Meet",
          mentor: "Mimsy",
          topic:
            item.note?.trim() || "Reviewing Amigurumi Decreases & Tension Control",
          // Meeting details are issued by Mimsy after the receipt is verified.
          meetingLink: "",
          meetingId: "",
          passcode: "",
          status: isPending ? "Pending Verification" : "Confirmed",
          receiptRef,
        };

        setLiveBookings((prev) => [newBooking, ...prev]);
      }

      setActiveCheckout(null);
      router.push("/dashboard");
      if (isPending) announcePaymentSubmitted({
        kind: item.type,
        title: item.title,
        detail: item.type === "live" ? item.slot : item.tierLabel,
      });
    },
    [router, user]
  );

  const toggleCourseLecture = useCallback(
    async (courseSlug: string, lectureId: string, lectureTitle?: string) => {
      const apiRes = await toggleLectureProgress({
        courseSlug,
        lectureId,
        lectureTitle,
      });

      setUnlockedCourses((prev) =>
        prev.map((course) => {
          if (course.id !== courseSlug && course.slug !== courseSlug) return course;

          if (apiRes.source === "api" && apiRes.completedLectureIds) {
            return {
              ...course,
              completedLectureIds: apiRes.completedLectureIds,
              completedLectures: apiRes.completedLectureIds.length,
              percentComplete:
                apiRes.percentComplete ?? course.percentComplete,
              lastWatchedLectureId: lectureId,
              lastWatchedTitle: lectureTitle || course.lastWatchedTitle,
            };
          }

          const currentIds =
            course.completedLectureIds ||
            Array.from(
              { length: course.completedLectures },
              (_, i) => `lec-${i + 1}`
            );
          const exists = currentIds.includes(lectureId);
          const nextIds = exists
            ? currentIds.filter((id) => id !== lectureId)
            : [...currentIds, lectureId];
          const nextPercent = Math.min(
            100,
            Math.round(
              (nextIds.length / Math.max(1, course.totalLectures)) * 100
            )
          );

          return {
            ...course,
            completedLectureIds: nextIds,
            completedLectures: nextIds.length,
            percentComplete: nextPercent,
            lastWatchedLectureId: lectureId,
            lastWatchedTitle: lectureTitle || course.lastWatchedTitle,
          };
        })
      );
    },
    []
  );

  const updateProfile = useCallback(
    async (input: {
      name: string;
      skillLevel: SkillLevelChoice;
      timezone: string;
      avatarUrl?: string;
      twoFactorEnabled?: boolean;
    }): Promise<{ ok: boolean; error?: string }> => {
      const res = await updateUserProfileApi(input);
      if (res.ok && res.user) {
        setApiSource("api");
        setUser(res.user);
        return { ok: true };
      }
      return {
        ok: false,
        error: res.error || "Could not save profile changes.",
      };
    },
    []
  );

  return (
    <AuthContext.Provider
      value={{
        user,
        isHydrated,
        apiSource,
        unlockedPatterns,
        unlockedCourses,
        liveBookings,
        lmsTutorialVideo,
        dashboardStats,
        activeCheckout,
        login,
        completePasswordReset,
        sendSignupOtp,
        verifySignupOtp,
        logout,
        openCheckout,
        closeCheckout,
        startPaidAction,
        refreshDashboard,
        completePurchase,
        toggleCourseLecture,
        updateProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used inside an AuthProvider");
  }
  return ctx;
}
