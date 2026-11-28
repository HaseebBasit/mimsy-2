"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { useRouter } from "next/navigation";

export type SkillLevelChoice = "Beginner" | "Advanced";

export interface UserProfile {
  name: string;
  email: string;
  skillLevel: SkillLevelChoice;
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
  title: string;
  tierLabel: string;
  status: "Unlocked" | "Pending Verification";
  purchasedAt: string;
  receiptRef?: string;
}

export interface PurchasedCourse {
  id: string;
  title: string;
  instructor: string;
  levelLabel: string;
  completedLectures: number;
  totalLectures: number;
  lastWatchedTitle: string;
  estimatedCompletion: string;
  status: "Unlocked" | "Pending Verification";
  receiptRef?: string;
}

export interface LiveBooking {
  id: string;
  title: string;
  dateLabel: string;
  gmt8Time: string;
  pktTime: string;
  platform: "Google Meet" | "Zoom";
  mentor: string;
  topic: string;
  status: "Confirmed" | "Pending Verification";
  receiptRef?: string;
}

interface AuthContextValue {
  user: UserProfile | null;
  isHydrated: boolean;
  unlockedPatterns: PurchasedPattern[];
  unlockedCourses: PurchasedCourse[];
  liveBookings: LiveBooking[];
  activeCheckout: CheckoutItemPayload | null;
  login: (
    email: string,
    name?: string,
    skillLevel?: SkillLevelChoice
  ) => void;
  signup: (name: string, email: string, skillLevel: SkillLevelChoice) => void;
  logout: () => void;
  openCheckout: (item: CheckoutItemPayload) => void;
  closeCheckout: () => void;
  startPaidAction: (item: CheckoutItemPayload) => void;
  completePurchase: (
    item: CheckoutItemPayload,
    method: "stripe" | "local",
    receiptRef?: string
  ) => void;
  simulateAdminApproval: (
    kind: "pattern" | "course" | "live",
    identifier: string
  ) => void;
}

const STORAGE_KEY = "mimsy_auth_state_v1";

const DEFAULT_PATTERNS: PurchasedPattern[] = [
  {
    slug: "amigurumi-bunny-plushie",
    title: "Amigurumi Bunny Pattern",
    tierLabel: "Beginner-Friendly",
    status: "Unlocked",
    purchasedAt: "Nov 18, 2026",
  },
  {
    slug: "crochet-pocket-wallet",
    title: "Crochet Pocket Wallet - Beginner Tier",
    tierLabel: "Beginner-Friendly Tier",
    status: "Unlocked",
    purchasedAt: "Nov 22, 2026",
  },
  {
    slug: "classic-slip-knot-coaster-set",
    title: "Classic Slip Knot Coaster Set",
    tierLabel: "Free Starter PDF",
    status: "Unlocked",
    purchasedAt: "Nov 12, 2026",
  },
];

const DEFAULT_COURSES: PurchasedCourse[] = [
  {
    id: "basic-crochet-masterclass",
    title: "Basic Crochet Masterclass",
    instructor: "Mimsy",
    levelLabel: "Beginner to Intermediate",
    completedLectures: 13,
    totalLectures: 20,
    lastWatchedTitle:
      "Lecture 14 - Mastering the Magic Ring & Amigurumi Bases",
    estimatedCompletion: "Dec 12, 2026",
    status: "Unlocked",
  },
];

const DEFAULT_BOOKINGS: LiveBooking[] = [
  {
    id: "session-1",
    title: "Live Mentorship & Stitch Review",
    dateLabel: "Thursday, Dec 17, 2026",
    gmt8Time: "02:30 PM GMT+8",
    pktTime: "11:30 AM PKT",
    platform: "Google Meet",
    mentor: "Mimsy",
    topic: "Reviewing Amigurumi Decreases",
    status: "Confirmed",
  },
];

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [user, setUser] = useState<UserProfile | null>(null);
  const [unlockedPatterns, setUnlockedPatterns] =
    useState<PurchasedPattern[]>(DEFAULT_PATTERNS);
  const [unlockedCourses, setUnlockedCourses] =
    useState<PurchasedCourse[]>(DEFAULT_COURSES);
  const [liveBookings, setLiveBookings] =
    useState<LiveBooking[]>(DEFAULT_BOOKINGS);
  const [activeCheckout, setActiveCheckout] =
    useState<CheckoutItemPayload | null>(null);
  const [isHydrated, setIsHydrated] = useState(false);

  // Hydrate auth & library state from localStorage
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed.user) setUser(parsed.user);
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
          unlockedPatterns,
          unlockedCourses,
          liveBookings,
        })
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [user, unlockedPatterns, unlockedCourses, liveBookings, isHydrated]);

  const login = useCallback(
    (email: string, name?: string, skillLevel: SkillLevelChoice = "Beginner") => {
      const cleanEmail = email.trim() || "maker@mimsy.crafts";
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
      });
    },
    []
  );

  const signup = useCallback(
    (name: string, email: string, skillLevel: SkillLevelChoice) => {
      setUser({
        name: name.trim() || "Maker",
        email: email.trim() || "maker@mimsy.crafts",
        skillLevel,
      });
    },
    []
  );

  const logout = useCallback(() => {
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

  const completePurchase = useCallback(
    (
      item: CheckoutItemPayload,
      method: "stripe" | "local",
      receiptRef?: string
    ) => {
      const isInstant = method === "stripe";
      const todayLabel = "Nov 28, 2026";

      if (item.type === "pattern") {
        const tierSuffix = item.tierLabel ? ` - ${item.tierLabel}` : "";
        setUnlockedPatterns((prev) => {
          const filtered = prev.filter((p) => p.slug !== item.slug);
          return [
            {
              slug: item.slug,
              title: `${item.title}${tierSuffix}`,
              tierLabel: item.tierLabel || "Full Pattern",
              status: isInstant ? "Unlocked" : "Pending Verification",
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
                    status: isInstant ? "Unlocked" : "Pending Verification",
                    receiptRef,
                  }
                : c
            );
          }
          return [
            {
              id: item.slug,
              title: item.title,
              instructor: "Mimsy",
              levelLabel: item.tierLabel || "All Levels",
              completedLectures: 0,
              totalLectures: 18,
              lastWatchedTitle: "Lecture 1 - Getting Started & Yarn Setup",
              estimatedCompletion: "Jan 15, 2027",
              status: isInstant ? "Unlocked" : "Pending Verification",
              receiptRef,
            },
            ...prev,
          ];
        });
      } else if (item.type === "live") {
        const slotParts = (item.slot || "Thursday, Dec 17, 2026 • 2:30 PM").split("•");
        const dateLabel = slotParts[0]?.trim() || "Thursday, Dec 17, 2026";
        const timeLabel = slotParts[1]?.trim() || "02:30 PM GMT+8";

        const newBooking: LiveBooking = {
          id: `session-${Date.now()}`,
          title: item.title || "Live Mentorship & Stitch Review",
          dateLabel,
          gmt8Time: timeLabel.includes("PKT") ? "Synced Slot" : timeLabel,
          pktTime: timeLabel.includes("PKT") ? timeLabel : "Converted to Local Time",
          platform: item.platform || "Google Meet",
          mentor: "Mimsy",
          topic: item.note?.trim() || "1-on-1 Stitch & Pattern Review",
          status: isInstant ? "Confirmed" : "Pending Verification",
          receiptRef,
        };

        setLiveBookings((prev) => [newBooking, ...prev]);
      }

      setActiveCheckout(null);
      router.push("/dashboard");
    },
    [router]
  );

  const simulateAdminApproval = useCallback(
    (kind: "pattern" | "course" | "live", identifier: string) => {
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
        unlockedPatterns,
        unlockedCourses,
        liveBookings,
        activeCheckout,
        login,
        signup,
        logout,
        openCheckout,
        closeCheckout,
        startPaidAction,
        completePurchase,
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
