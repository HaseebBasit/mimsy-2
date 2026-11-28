"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { useRouter } from "next/navigation";
import {
  approveOrderApi,
  fetchDashboardOverview,
  loginUser,
  registerUser,
  setStoredToken,
  submitCheckout,
  toggleLectureProgress,
  updateUserProfileApi,
} from "@/lib/api";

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
  tier?: "beginner" | "advanced";
  tierLabel?: string;
  slot?: string;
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
  demoPreview: boolean;
  setDemoPreview: (next: boolean) => void;
  unlockedPatterns: PurchasedPattern[];
  unlockedCourses: PurchasedCourse[];
  liveBookings: LiveBooking[];
  dashboardStats: DashboardStats;
  activeCheckout: CheckoutItemPayload | null;
  login: (
    email: string,
    password?: string,
    name?: string,
    skillLevel?: SkillLevelChoice
  ) => Promise<{ ok: boolean; error?: string }>;
  signup: (
    name: string,
    email: string,
    password?: string,
    skillLevel?: SkillLevelChoice
  ) => Promise<{ ok: boolean; error?: string }>;
  logout: () => void;
  openCheckout: (item: CheckoutItemPayload) => void;
  closeCheckout: () => void;
  startPaidAction: (item: CheckoutItemPayload) => void;
  refreshDashboard: () => Promise<void>;
  completePurchase: (
    item: CheckoutItemPayload,
    method: "stripe" | "local",
    receiptRef?: string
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
  }) => Promise<void>;
  simulateAdminApproval: (
    kind: "pattern" | "course" | "live",
    identifier: string,
    orderId?: string
  ) => Promise<void>;
}

const STORAGE_KEY = "mimsy_auth_state_v2";

const DEFAULT_PATTERNS: PurchasedPattern[] = [
  {
    slug: "amigurumi-bunny-plushie",
    title: "Amigurumi Bunny Pattern (PDF)",
    tierLabel: "Beginner-Friendly Tier",
    hookSize: "3.5mm hook",
    status: "Unlocked",
    purchasedAt: "Nov 18, 2026",
  },
  {
    slug: "easy-floral-coaster",
    title: "Floral Coaster Pattern (PDF)",
    tierLabel: "Free Starter PDF",
    hookSize: "3.5mm hook",
    status: "Unlocked",
    purchasedAt: "Nov 12, 2026",
  },
  {
    slug: "crochet-pocket-wallet",
    title: "Crochet Pocket Wallet - Beginner Tier",
    tierLabel: "Beginner-Friendly Tier",
    hookSize: "3.5mm hook",
    status: "Unlocked",
    purchasedAt: "Nov 22, 2026",
  },
];

const DEFAULT_COURSES: PurchasedCourse[] = [
  {
    id: "basic-crochet-masterclass",
    slug: "basic-crochet-masterclass",
    title: "Basic Crochet Masterclass",
    instructor: "Mimsy",
    levelLabel: "Beginner to Intermediate",
    completedLectures: 13,
    totalLectures: 20,
    completedLectureIds: Array.from({ length: 13 }, (_, i) => `lec-${i + 1}`),
    lastWatchedTitle:
      "Lecture 14 - Mastering the Magic Ring & Amigurumi Bases",
    lastWatchedLectureId: "lec-14",
    percentComplete: 65,
    estimatedCompletion: "Dec 12, 2026",
    status: "Unlocked",
  },
];

const DEFAULT_BOOKINGS: LiveBooking[] = [
  {
    id: "session-1",
    title: "Amigurumi Decreases & Tension Check",
    dateLabel: "Thursday, Dec 17, 2026",
    gmt8Time: "02:30 PM GMT+8",
    pktTime: "11:30 AM PKT",
    platform: "Google Meet",
    mentor: "Mimsy",
    topic: "Reviewing Amigurumi Decreases & Tension Control",
    meetingLink: "https://meet.google.com/mimsy-stitch-1on1",
    meetingId: "mimsy-stitch-1on1",
    passcode: "CROCHET26",
    status: "Confirmed",
  },
];

const DEFAULT_STATS: DashboardStats = {
  coursesInProgress: 1,
  completedCourses: 3,
  totalHoursWatched: 18.5,
  certificatesEarned: 2,
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [user, setUser] = useState<UserProfile | null>(null);
  const [demoPreview, setDemoPreview] = useState(true);
  const [unlockedPatterns, setUnlockedPatterns] =
    useState<PurchasedPattern[]>(DEFAULT_PATTERNS);
  const [unlockedCourses, setUnlockedCourses] =
    useState<PurchasedCourse[]>(DEFAULT_COURSES);
  const [liveBookings, setLiveBookings] =
    useState<LiveBooking[]>(DEFAULT_BOOKINGS);
  const [dashboardStats, setDashboardStats] =
    useState<DashboardStats>(DEFAULT_STATS);
  const [activeCheckout, setActiveCheckout] =
    useState<CheckoutItemPayload | null>(null);
  const [apiSource, setApiSource] = useState<"api" | "fallback">("fallback");
  const [isHydrated, setIsHydrated] = useState(false);

  // Hydrate auth & library state from localStorage
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed.user) setUser(parsed.user);
        if (typeof parsed.demoPreview === "boolean") {
          setDemoPreview(parsed.demoPreview);
        }
        if (Array.isArray(parsed.unlockedPatterns)) {
          setUnlockedPatterns(parsed.unlockedPatterns);
        }
        if (Array.isArray(parsed.unlockedCourses)) {
          setUnlockedCourses(parsed.unlockedCourses);
        }
        if (Array.isArray(parsed.liveBookings)) {
          setLiveBookings(parsed.liveBookings);
        }
      }
    } catch {
      // Ignore corrupted localStorage
    } finally {
      setIsHydrated(true);
    }
  }, []);

  // Persist changes to localStorage
  useEffect(() => {
    if (!isHydrated) return;
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          user,
          demoPreview,
          unlockedPatterns,
          unlockedCourses,
          liveBookings,
        })
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [
    user,
    demoPreview,
    unlockedPatterns,
    unlockedCourses,
    liveBookings,
    isHydrated,
  ]);

  const login = useCallback(
    async (
      email: string,
      password = "demo-password",
      name?: string,
      skillLevel: SkillLevelChoice = "Beginner"
    ): Promise<{ ok: boolean; error?: string }> => {
      const cleanEmail = email.trim() || "maker@mimsy.crafts";
      const apiRes = await loginUser({ email: cleanEmail, password });

      if (apiRes.source === "api") {
        if (apiRes.error) {
          return { ok: false, error: apiRes.error };
        }
        if (apiRes.user) {
          setApiSource("api");
          setUser(apiRes.user);
          return { ok: true };
        }
      }

      setApiSource("fallback");
      const derivedName =
        name?.trim() ||
        cleanEmail
          .split("@")[0]
          .replace(/[._-]+/g, " ")
          .replace(/\b\w/g, (c) => c.toUpperCase());

      setUser({
        name: derivedName,
        email: cleanEmail,
        skillLevel,
        timezone: "Asia/Karachi",
        activeDays: 12,
      });
      return { ok: true };
    },
    []
  );

  const signup = useCallback(
    async (
      name: string,
      email: string,
      password = "demo-password",
      skillLevel: SkillLevelChoice = "Beginner"
    ): Promise<{ ok: boolean; error?: string }> => {
      const cleanEmail = email.trim() || "maker@mimsy.crafts";
      const cleanName = name.trim() || "Maker";

      const apiRes = await registerUser({
        name: cleanName,
        email: cleanEmail,
        password,
        skillLevel,
      });

      if (apiRes.source === "api") {
        if (apiRes.error) {
          return { ok: false, error: apiRes.error };
        }
        if (apiRes.user) {
          setApiSource("api");
          setUser(apiRes.user);
          return { ok: true };
        }
      }

      setApiSource("fallback");
      setUser({
        name: cleanName,
        email: cleanEmail,
        skillLevel,
        timezone: "Asia/Karachi",
        activeDays: 12,
      });
      return { ok: true };
    },
    []
  );

  const logout = useCallback(() => {
    setStoredToken(null);
    setUser(null);
    setActiveCheckout(null);
    router.push("/");
  }, [router]);

  const openCheckout = useCallback((item: CheckoutItemPayload) => {
    setActiveCheckout(item);
  }, []);

  const closeCheckout = useCallback(() => {
    setActiveCheckout(null);
  }, []);

  const startPaidAction = useCallback(
    (item: CheckoutItemPayload) => {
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
    const result = await fetchDashboardOverview(demoPreview);
    setApiSource(result.source);

    if (result.source === "api" && result.data) {
      if (result.data.user) {
        setUser(result.data.user);
      }
      if (Array.isArray(result.data.unlockedPatterns)) {
        setUnlockedPatterns(result.data.unlockedPatterns);
      }
      if (Array.isArray(result.data.unlockedCourses)) {
        setUnlockedCourses(result.data.unlockedCourses);
      }
      if (Array.isArray(result.data.liveBookings)) {
        setLiveBookings(result.data.liveBookings);
      }
      if (result.data.stats) {
        setDashboardStats({
          coursesInProgress: result.data.stats.coursesInProgress ?? 1,
          completedCourses: result.data.stats.completedCourses ?? 3,
          totalHoursWatched: result.data.stats.totalHoursWatched ?? 18.5,
          certificatesEarned: result.data.stats.certificatesEarned ?? 2,
        });
      }
    }
  }, [demoPreview]);

  const completePurchase = useCallback(
    async (
      item: CheckoutItemPayload,
      method: "stripe" | "local",
      receiptRef?: string
    ) => {
      const result = await submitCheckout({
        item,
        method,
        userEmail: user?.email || "maker@mimsy.crafts",
        userName: user?.name || "Maker",
        receiptRef,
      });

      setApiSource(result.source);
      const isPending = result.status === "Pending Verification";
      const todayLabel = "Nov 28, 2026";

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
              estimatedCompletion: "Jan 15, 2027",
              status: isPending ? "Pending Verification" : "Unlocked",
              receiptRef,
            },
            ...prev,
          ];
        });
      } else if (item.type === "live") {
        const slotParts = (
          item.slot || "Thursday, Dec 17, 2026 • 2:30 PM"
        ).split("•");
        const dateLabel = slotParts[0]?.trim() || "Thursday, Dec 17, 2026";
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
          meetingLink:
            item.platform === "Zoom"
              ? "https://zoom.us/j/894-2109-4412"
              : "https://meet.google.com/mimsy-stitch-1on1",
          meetingId:
            item.platform === "Zoom" ? "894-2109-4412" : "mimsy-stitch-1on1",
          passcode: "CROCHET26",
          status: isPending ? "Pending Verification" : "Confirmed",
          receiptRef,
        };

        setLiveBookings((prev) => [newBooking, ...prev]);
      }

      setActiveCheckout(null);
      router.push("/dashboard");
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
    }) => {
      const res = await updateUserProfileApi(input);
      if (res.source === "api" && res.user) {
        setApiSource("api");
        setUser(res.user);
        return;
      }
      setUser((prev) =>
        prev
          ? {
              ...prev,
              name: input.name.trim() || prev.name,
              skillLevel: input.skillLevel,
              timezone: input.timezone,
              ...(typeof input.avatarUrl === "string"
                ? { avatarUrl: input.avatarUrl }
                : {}),
              ...(typeof input.twoFactorEnabled === "boolean"
                ? { twoFactorEnabled: input.twoFactorEnabled }
                : {}),
            }
          : prev
      );
    },
    []
  );

  const simulateAdminApproval = useCallback(
    async (
      kind: "pattern" | "course" | "live",
      identifier: string,
      orderId?: string
    ) => {
      if (orderId) {
        await approveOrderApi(orderId);
      }

      if (kind === "pattern") {
        setUnlockedPatterns((prev) =>
          prev.map((p) =>
            p.slug === identifier ? { ...p, status: "Unlocked" } : p
          )
        );
      } else if (kind === "course") {
        setUnlockedCourses((prev) =>
          prev.map((c) =>
            c.id === identifier ? { ...c, status: "Unlocked" } : c
          )
        );
      } else {
        setLiveBookings((prev) =>
          prev.map((b) =>
            b.id === identifier ? { ...b, status: "Confirmed" } : b
          )
        );
      }
    },
    []
  );

  return (
    <AuthContext.Provider
      value={{
        user,
        isHydrated,
        apiSource,
        demoPreview,
        setDemoPreview,
        unlockedPatterns,
        unlockedCourses,
        liveBookings,
        dashboardStats,
        activeCheckout,
        login,
        signup,
        logout,
        openCheckout,
        closeCheckout,
        startPaidAction,
        refreshDashboard,
        completePurchase,
        toggleCourseLecture,
        updateProfile,
        simulateAdminApproval,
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
