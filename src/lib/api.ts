import type {
  CheckoutItemPayload,
  LiveBooking,
  PurchasedCourse,
  PurchasedPattern,
  SkillLevelChoice,
  UserProfile,
} from "@/context/AuthContext";
import type {
  PendingCourseOrderInfo,
  StudentCatalogCourse,
} from "@/data/studentCourses";
import type {
  PatternProgressInfo,
  PendingPatternOrderInfo,
  StudentPatternItem,
} from "@/data/studentPatterns";
import type {
  LiveAvailabilityResponse,
  LiveChecklistItem,
  LiveSessionRecord,
} from "@/data/liveMentorship";
import type {
  ConversionChartRow,
  SavedStitchNote,
  StudentResourceItem,
} from "@/data/studentResources";
import type { AdminOverviewData } from "@/data/adminDashboard";
import type {
  AdminCatalogCounts,
  AdminCatalogItem,
  AdminCatalogTierConfig,
} from "@/data/adminCatalog";
import type {
  AdminLiveBookedSession,
  AdminLiveSettings,
} from "@/data/adminLiveSlots";
import type {
  AdminOrderLedgerCounts,
  AdminOrderLedgerItem,
} from "@/data/adminOrders";
import type {
  AdminStitchQuestionRecord,
  AdminStudentProgressData,
} from "@/data/adminStudentProgress";
import type {
  AdminStudioSettings,
  LmsTutorialVideoConfig,
  PublicReceivingAccountsData,
} from "@/data/adminSettings";
import { FALLBACK_RECEIVING_ACCOUNTS } from "@/data/adminSettings";

export const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api"
).replace(/\/$/, "");

const REQUEST_TIMEOUT_MS = 3500;
const TOKEN_STORAGE_KEY = "mimsy_jwt_token_v1";

export function getStoredToken(): string | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage.getItem(TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function setStoredToken(token: string | null): void {
  if (typeof window === "undefined") return;
  try {
    if (token) {
      window.localStorage.setItem(TOKEN_STORAGE_KEY, token);
    } else {
      window.localStorage.removeItem(TOKEN_STORAGE_KEY);
    }
  } catch {
    // Ignore storage errors
  }
}

async function fetchWithTimeout(
  url: string,
  init: RequestInit = {},
  timeoutMs: number = REQUEST_TIMEOUT_MS
): Promise<Response> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  try {
    return await fetch(url, {
      ...init,
      signal: controller.signal,
    });
  } finally {
    clearTimeout(timeoutId);
  }
}

function buildAuthHeaders(): Record<string, string> {
  const token = getStoredToken();
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  return headers;
}

export interface AuthApiResult {
  source: "api" | "fallback";
  token?: string;
  user?: UserProfile;
  error?: string;
}

function mapUser(raw: Record<string, unknown>): UserProfile {
  return {
    name: String(raw.name || "Maker"),
    email: String(raw.email || "maker@mimsy.crafts"),
    skillLevel:
      String(raw.skillLevel).toLowerCase() === "advanced"
        ? "Advanced"
        : "Beginner",
    timezone: String(raw.timezone || "Asia/Karachi"),
    avatarUrl: typeof raw.avatarUrl === "string" ? raw.avatarUrl : "",
    twoFactorEnabled: Boolean(raw.twoFactorEnabled),
    activeDays: Number(raw.activeDays ?? 1),
  };
}

/**
 * Authenticates an existing student against POST /api/auth/login.
 * Falls back gracefully to local demo mode when the backend server is offline.
 */
export async function loginUser(input: {
  email: string;
  password: string;
}): Promise<AuthApiResult> {
  try {
    const response = await fetchWithTimeout(
      `${API_BASE_URL}/auth/login`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input),
      },
      15000
    );

    const data = await response.json();
    if (!response.ok) {
      return {
        source: "api",
        error: data?.message || "Invalid email or password.",
      };
    }

    if (data.token) {
      setStoredToken(data.token);
    }

    return {
      source: "api",
      token: data.token,
      user: mapUser(data.user || {}),
    };
  } catch {
    return { source: "fallback" };
  }
}

export async function registerUser(input: {
  name: string;
  email: string;
  password: string;
  skillLevel: SkillLevelChoice;
}): Promise<AuthApiResult> {
  try {
    const response = await fetchWithTimeout(
      `${API_BASE_URL}/auth/register`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: input.name,
          email: input.email,
          password: input.password,
          skillLevel: input.skillLevel,
        }),
      },
      15000
    );

    const data = await response.json();
    if (!response.ok) {
      return {
        source: "api",
        error: data?.message || "Could not create account.",
      };
    }

    if (data.token) {
      setStoredToken(data.token);
    }

    return {
      source: "api",
      token: data.token,
      user: mapUser(data.user || {}),
    };
  } catch {
    return { source: "fallback" };
  }
}

export async function sendSignupOtpApi(input: {
  name: string;
  email: string;
  password: string;
  skillLevel: SkillLevelChoice;
}): Promise<{ ok: boolean; message?: string; error?: string }> {
  try {
    const response = await fetchWithTimeout(
      `${API_BASE_URL}/auth/signup/send-otp`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input),
      },
      20000
    );

    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      return {
        ok: false,
        error: data?.message || "Could not send verification code.",
      };
    }

    return {
      ok: true,
      message: data?.message || "Verification code sent to your email",
    };
  } catch {
    return {
      ok: false,
      error: "Unable to connect to MIMSY server to send verification email.",
    };
  }
}

export async function verifySignupOtpApi(input: {
  email: string;
  otp: string;
}): Promise<AuthApiResult> {
  try {
    const response = await fetchWithTimeout(
      `${API_BASE_URL}/auth/signup/verify-otp`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input),
      },
      15000
    );

    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      return {
        source: "api",
        error:
          data?.message || "Invalid or expired 6-digit verification code.",
      };
    }

    if (data.token) {
      setStoredToken(data.token);
    }

    return {
      source: "api",
      token: data.token,
      user: mapUser(data.user || {}),
    };
  } catch {
    return {
      source: "fallback",
      error: "Could not verify email code right now. Please try again.",
    };
  }
}

export interface DashboardOverviewData {
  user?: UserProfile;
  activeCourse?: PurchasedCourse | null;
  unlockedPatterns?: PurchasedPattern[];
  unlockedCourses?: PurchasedCourse[];
  upcomingLiveSession?: LiveBooking | null;
  liveBookings?: LiveBooking[];
  lmsTutorialVideo?: LmsTutorialVideoConfig | null;
  stats?: {
    coursesInProgress?: number;
    completedCourses?: number;
    totalHoursWatched?: number;
    certificatesEarned?: number;
  };
  nextLecture?: {
    id: string;
    title: string;
    durationMins: number;
  } | null;
}

export interface DashboardOverviewResult {
  source: "api" | "fallback";
  data: DashboardOverviewData | null;
}

/**
 * Fetches aggregated student dashboard data from GET /api/dashboard/overview.
 */
export async function fetchDashboardOverview(): Promise<DashboardOverviewResult> {
  const token = getStoredToken();
  if (!token) {
    return { source: "fallback", data: null };
  }

  try {
    const response = await fetchWithTimeout(
      `${API_BASE_URL}/dashboard/overview`,
      {
        method: "GET",
        headers: buildAuthHeaders(),
        cache: "no-store",
      },
      10000
    );

    if (!response.ok) {
      return { source: "fallback", data: null };
    }

    const json = (await response.json()) as DashboardOverviewData;
    return { source: "api", data: json };
  } catch {
    return { source: "fallback", data: null };
  }
}

export interface PublicPatternRecord {
  id: string;
  slug: string;
  title: string;
  category: string;
  hookSize: string;
  yarnWeight: string;
  estimatedTime: string;
  thumbnailUrl?: string;
  isFree: boolean;
  downloadsCount: number;
  priceUsd: number;
  pricePkr: number;
  beginnerTier?: {
    priceUSD: number;
    pricePKR: number;
    pdfUrl: string;
    pdfFileName?: string;
    youtubeId: string;
    youtubeUrl?: string;
    totalRows: number;
    steps?: { rowNumber: number; instruction: string }[];
  } | null;
  advancedTier?: {
    priceUSD: number;
    pricePKR: number;
    pdfUrl: string;
    pdfFileName?: string;
    youtubeId: string;
    youtubeUrl?: string;
    totalRows: number;
    steps?: { rowNumber: number; instruction: string }[];
  } | null;
  createdAt?: string;
}

export async function fetchPublicPatternsApi(): Promise<PublicPatternRecord[]> {
  try {
    const res = await fetchWithTimeout(
      `${API_BASE_URL}/patterns/public`,
      { method: "GET", cache: "no-store" },
      10000
    );
    if (!res.ok) return [];
    const data = await res.json();
    return Array.isArray(data?.patterns)
      ? (data.patterns as PublicPatternRecord[])
      : [];
  } catch {
    return [];
  }
}

export async function fetchPublicPatternBySlugApi(
  slug: string
): Promise<PublicPatternRecord | null> {
  try {
    const res = await fetchWithTimeout(
      `${API_BASE_URL}/patterns/public/${encodeURIComponent(slug)}`,
      { method: "GET", cache: "no-store" },
      10000
    );
    if (!res.ok) return null;
    const data = await res.json();
    return (data?.pattern as PublicPatternRecord) || null;
  } catch {
    return null;
  }
}

export interface PublicCourseRecord {
  id: string;
  slug: string;
  title: string;
  category: string;
  level: "Beginner" | "Beginner to Intermediate" | "Advanced";
  description: string;
  thumbnailUrl?: string;
  priceUSD: number;
  pricePKR: number;
  totalLectures: number;
  totalHours: number;
  pdfCount: number;
  previewYoutubeId?: string;
  previewYoutubeUrl?: string;
  pdfGuideUrl?: string;
  pdfFileName?: string;
  createdAt?: string;
}

export async function fetchPublicCoursesApi(): Promise<PublicCourseRecord[]> {
  try {
    const res = await fetchWithTimeout(
      `${API_BASE_URL}/courses/public`,
      { method: "GET", cache: "no-store" },
      10000
    );
    if (!res.ok) return [];
    const data = await res.json();
    return Array.isArray(data?.courses)
      ? (data.courses as PublicCourseRecord[])
      : [];
  } catch {
    return [];
  }
}

export interface PublicStarterPdfRecord {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  category: string;
  pdfUrl: string;
  pdfFileName: string;
  thumbnailUrl?: string;
  totalRows: number;
}

export interface PublicStitchVideoRecord {
  id: string;
  slug: string;
  title: string;
  topic: string;
  skillLevel: string;
  durationLabel: string;
  description: string;
  youtubeId: string;
  timestamps: { time: string; label: string }[];
}

export interface PublicResourcesResponse {
  starterPdfs: PublicStarterPdfRecord[];
  stitchVideos: PublicStitchVideoRecord[];
  conversionChart: ConversionChartRow[];
  lmsTutorialVideo: LmsTutorialVideoConfig | null;
}

export async function fetchPublicResourcesApi(): Promise<PublicResourcesResponse> {
  try {
    const res = await fetchWithTimeout(
      `${API_BASE_URL}/resources/public`,
      { method: "GET", cache: "no-store" },
      10000
    );
    if (!res.ok) {
      return {
        starterPdfs: [],
        stitchVideos: [],
        conversionChart: [],
        lmsTutorialVideo: null,
      };
    }
    const data = await res.json();
    return {
      starterPdfs: Array.isArray(data?.starterPdfs) ? data.starterPdfs : [],
      stitchVideos: Array.isArray(data?.stitchVideos) ? data.stitchVideos : [],
      conversionChart: Array.isArray(data?.conversionChart)
        ? data.conversionChart
        : [],
      lmsTutorialVideo: data?.lmsTutorialVideo || null,
    };
  } catch {
    return {
      starterPdfs: [],
      stitchVideos: [],
      conversionChart: [],
      lmsTutorialVideo: null,
    };
  }
}

export interface SubmitCheckoutInput {
  item: CheckoutItemPayload;
  method: "Local Bank" | "JazzCash" | "EasyPaisa";
  userEmail: string;
  userName: string;
  receiptRef?: string;
  receiptFile?: File | null;
  receiptImageUrl?: string;
}

export interface SubmitCheckoutResult {
  source: "api" | "fallback";
  orderId?: string;
  status: "Unlocked" | "Confirmed" | "Pending Verification";
}

/**
 * Submits a manual payment receipt order to POST /api/orders/upload-receipt (Cloudinary)
 * or POST /api/orders/checkout, always starting in "Pending Verification" for Admin review.
 */
export async function submitCheckout(
  payload: SubmitCheckoutInput
): Promise<SubmitCheckoutResult> {
  const fallbackStatus: SubmitCheckoutResult["status"] = "Pending Verification";

  const token = getStoredToken();
  if (!token) {
    return { source: "fallback", status: fallbackStatus };
  }

  try {
    const itemType =
      payload.item.type === "live" ? "live_session" : payload.item.type;

    let response: Response;
    if (payload.receiptFile) {
      const formData = new FormData();
      formData.append("receipt", payload.receiptFile);
      formData.append("itemType", itemType);
      formData.append("itemId", payload.item.slug);
      formData.append("itemTitle", payload.item.title);
      formData.append(
        "tier",
        payload.item.tier || payload.item.tierLabel || "standard"
      );
      formData.append("amountUSD", String(payload.item.priceUsd));
      formData.append("amountPKR", String(payload.item.pricePkr));
      formData.append("paymentMethod", payload.method);
      formData.append("transactionId", payload.receiptRef || "");
      if (payload.item.slot) formData.append("dateStr", payload.item.slot);
      if (payload.item.platform)
        formData.append("platform", payload.item.platform);
      if (payload.item.note) formData.append("topic", payload.item.note);

      response = await fetchWithTimeout(
        `${API_BASE_URL}/orders/upload-receipt`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
          body: formData,
        },
        30000
      );
    } else {
      response = await fetchWithTimeout(`${API_BASE_URL}/orders/checkout`, {
        method: "POST",
        headers: buildAuthHeaders(),
        body: JSON.stringify({
          itemType,
          itemId: payload.item.slug,
          itemTitle: payload.item.title,
          tier: payload.item.tier || payload.item.tierLabel || "standard",
          amountUSD: payload.item.priceUsd,
          amountPKR: payload.item.pricePkr,
          paymentMethod: payload.method,
          transactionId: payload.receiptRef || "",
          transactionRef: payload.receiptRef || "",
          receiptImageUrl: payload.receiptImageUrl || "",
          slot: payload.item.slot,
          platform: payload.item.platform,
          topic: payload.item.note,
        }),
      });
    }

    if (!response.ok) {
      return { source: "fallback", status: fallbackStatus };
    }

    const json = (await response.json()) as {
      orderId?: string;
      status?: SubmitCheckoutResult["status"];
    };

    return {
      source: "api",
      orderId: json.orderId,
      status: json.status || fallbackStatus,
    };
  } catch {
    return { source: "fallback", status: fallbackStatus };
  }
}

export async function approveOrderApi(orderId: string): Promise<boolean> {
  const token = getStoredToken();
  if (!token || !orderId) return false;

  try {
    const response = await fetchWithTimeout(
      `${API_BASE_URL}/orders/${encodeURIComponent(orderId)}/approve`,
      {
        method: "PATCH",
        headers: buildAuthHeaders(),
      }
    );
    return response.ok;
  } catch {
    return false;
  }
}

export async function toggleLectureProgress(input: {
  courseSlug: string;
  lectureId: string;
  lectureTitle?: string;
}): Promise<{
  source: "api" | "fallback";
  completedLectureIds?: string[];
  percentComplete?: number;
}> {
  const token = getStoredToken();
  if (!token) return { source: "fallback" };

  try {
    const response = await fetchWithTimeout(
      `${API_BASE_URL}/dashboard/courses/${encodeURIComponent(input.courseSlug)}/progress`,
      {
        method: "PATCH",
        headers: buildAuthHeaders(),
        body: JSON.stringify({
          lectureId: input.lectureId,
          lectureTitle: input.lectureTitle,
        }),
      }
    );
    if (!response.ok) return { source: "fallback" };
    const data = await response.json();
    return {
      source: "api",
      completedLectureIds: data.completedLectureIds,
      percentComplete: data.percentComplete,
    };
  } catch {
    return { source: "fallback" };
  }
}

export async function updateUserProfileApi(input: {
  name: string;
  skillLevel: SkillLevelChoice;
  timezone: string;
  avatarUrl?: string;
  twoFactorEnabled?: boolean;
}): Promise<{ source: "api" | "fallback"; user?: UserProfile }> {
  const token = getStoredToken();
  if (!token) return { source: "fallback" };

  try {
    const response = await fetchWithTimeout(
      `${API_BASE_URL}/dashboard/profile`,
      {
        method: "PATCH",
        headers: buildAuthHeaders(),
        body: JSON.stringify(input),
      }
    );
    if (!response.ok) return { source: "fallback" };
    const data = await response.json();
    return { source: "api", user: mapUser(data.user || {}) };
  } catch {
    return { source: "fallback" };
  }
}

export async function fetchStudentCourseCatalog(): Promise<{
  source: "api" | "fallback";
  courses: StudentCatalogCourse[] | null;
}> {
  const token = getStoredToken();
  if (!token) return { source: "fallback", courses: null };

  try {
    const response = await fetchWithTimeout(
      `${API_BASE_URL}/courses/student-catalog`,
      {
        method: "GET",
        headers: buildAuthHeaders(),
        cache: "no-store",
      }
    );

    if (!response.ok) return { source: "fallback", courses: null };
    const data = (await response.json()) as {
      courses?: StudentCatalogCourse[];
    };
    return { source: "api", courses: data.courses || null };
  } catch {
    return { source: "fallback", courses: null };
  }
}

export async function submitCourseReceipt(
  slug: string,
  payload: {
    paymentMethod: "Local Bank" | "JazzCash" | "EasyPaisa";
    transactionId: string;
    receiptImageUrl: string;
    receiptFile?: File | null;
  }
): Promise<{
  source: "api" | "fallback";
  order?: PendingCourseOrderInfo;
  error?: string;
}> {
  const token = getStoredToken();
  const fallbackOrder: PendingCourseOrderInfo = {
    orderId: `local-${Date.now()}`,
    paymentMethod: payload.paymentMethod,
    transactionId: payload.transactionId,
    submittedAt: new Date().toISOString(),
  };

  if (!token) return { source: "fallback", order: fallbackOrder };

  try {
    let response: Response;
    if (payload.receiptFile) {
      const formData = new FormData();
      formData.append("receipt", payload.receiptFile);
      formData.append("itemType", "course");
      formData.append("itemId", slug);
      formData.append("paymentMethod", payload.paymentMethod);
      formData.append("transactionId", payload.transactionId);

      response = await fetchWithTimeout(
        `${API_BASE_URL}/orders/upload-receipt`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
          body: formData,
        },
        30000
      );
    } else {
      response = await fetchWithTimeout(
        `${API_BASE_URL}/courses/${encodeURIComponent(slug)}/purchase-receipt`,
        {
          method: "POST",
          headers: buildAuthHeaders(),
          body: JSON.stringify(payload),
        }
      );
    }

    const data = await response.json();
    if (!response.ok) {
      return {
        source: "api",
        error: data?.message || "Could not submit payment screenshot.",
      };
    }

    return { source: "api", order: data.order || fallbackOrder };
  } catch {
    return { source: "fallback", order: fallbackOrder };
  }
}

export async function verifyCourseOrderApi(
  orderId: string,
  action: "approve" | "reject" = "approve"
): Promise<{ source: "api" | "fallback"; ok: boolean }> {
  const token = getStoredToken();
  if (!token || orderId.startsWith("local-")) {
    return { source: "fallback", ok: true };
  }

  try {
    const response = await fetchWithTimeout(
      `${API_BASE_URL}/courses/orders/${encodeURIComponent(orderId)}/verify`,
      {
        method: "PATCH",
        headers: buildAuthHeaders(),
        body: JSON.stringify({ action }),
      }
    );
    return { source: "api", ok: response.ok };
  } catch {
    return { source: "fallback", ok: true };
  }
}

export async function toggleCatalogLectureApi(
  slug: string,
  lectureId: string,
  lectureTitle?: string
): Promise<{
  source: "api" | "fallback";
  completedLectureIds?: string[];
  percentComplete?: number;
}> {
  const token = getStoredToken();
  if (!token) return { source: "fallback" };

  try {
    const response = await fetchWithTimeout(
      `${API_BASE_URL}/courses/${encodeURIComponent(slug)}/lectures/${encodeURIComponent(lectureId)}/toggle`,
      {
        method: "PATCH",
        headers: buildAuthHeaders(),
        body: JSON.stringify({ lectureTitle }),
      }
    );
    if (!response.ok) return { source: "fallback" };
    const data = await response.json();
    return {
      source: "api",
      completedLectureIds: data.completedLectureIds,
      percentComplete: data.percentComplete,
    };
  } catch {
    return { source: "fallback" };
  }
}

export async function fetchStudentPatternsLibrary(): Promise<
  { source: "api"; patterns: StudentPatternItem[] } | { source: "fallback" }
> {
  const token = getStoredToken();
  if (!token) {
    return { source: "fallback" };
  }

  try {
    const res = await fetchWithTimeout(
      `${API_BASE_URL}/patterns/student-library`,
      {
        headers: buildAuthHeaders(),
      }
    );
    if (!res.ok) {
      return { source: "fallback" };
    }
    const data = await res.json();
    if (!Array.isArray(data?.patterns)) {
      return { source: "fallback" };
    }
    return { source: "api", patterns: data.patterns };
  } catch {
    return { source: "fallback" };
  }
}

export async function submitPatternReceipt(
  slug: string,
  payload: {
    tier: "beginner" | "advanced";
    paymentMethod: "Local Bank" | "JazzCash" | "EasyPaisa";
    transactionId: string;
    receiptImageUrl: string;
    receiptFile?: File | null;
  }
): Promise<
  | {
      source: "api";
      accessStatus: "pending";
      order: PendingPatternOrderInfo;
    }
  | { source: "fallback"; error?: string }
> {
  const token = getStoredToken();
  if (!token) {
    return { source: "fallback" };
  }

  try {
    let res: Response;
    if (payload.receiptFile) {
      const formData = new FormData();
      formData.append("receipt", payload.receiptFile);
      formData.append("itemType", "pattern");
      formData.append("itemId", slug);
      formData.append("tier", payload.tier);
      formData.append("paymentMethod", payload.paymentMethod);
      formData.append("transactionId", payload.transactionId);

      res = await fetchWithTimeout(
        `${API_BASE_URL}/orders/upload-receipt`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
          body: formData,
        },
        30000
      );
    } else {
      res = await fetchWithTimeout(
        `${API_BASE_URL}/patterns/${encodeURIComponent(slug)}/purchase-receipt`,
        {
          method: "POST",
          headers: buildAuthHeaders(),
          body: JSON.stringify(payload),
        }
      );
    }

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      return { source: "fallback", error: data?.message };
    }
    return {
      source: "api",
      accessStatus: "pending",
      order: {
        orderId: String(data.order?.orderId || data.orderId || `ord-${Date.now()}`),
        tier: payload.tier,
        paymentMethod: payload.paymentMethod,
        transactionId: payload.transactionId,
        submittedAt: data.order?.submittedAt || new Date().toISOString(),
      },
    };
  } catch {
    return { source: "fallback" };
  }
}

export async function verifyPatternOrderApi(
  orderId: string,
  action: "approve" | "reject"
): Promise<
  | { source: "api"; accessStatus: "unlocked" | "locked" }
  | { source: "fallback" }
> {
  const token = getStoredToken();
  if (!token) {
    return { source: "fallback" };
  }

  try {
    const res = await fetchWithTimeout(
      `${API_BASE_URL}/patterns/orders/${encodeURIComponent(orderId)}/verify`,
      {
        method: "PATCH",
        headers: buildAuthHeaders(),
        body: JSON.stringify({ action }),
      }
    );
    if (!res.ok) {
      return { source: "fallback" };
    }
    const data = await res.json();
    return {
      source: "api",
      accessStatus: data.accessStatus === "unlocked" ? "unlocked" : "locked",
    };
  } catch {
    return { source: "fallback" };
  }
}

export async function togglePatternRowApi(
  slug: string,
  rowNumber: number
): Promise<
  | { source: "api"; slug: string; progress: PatternProgressInfo }
  | { source: "fallback" }
> {
  const token = getStoredToken();
  if (!token) {
    return { source: "fallback" };
  }

  try {
    const res = await fetchWithTimeout(
      `${API_BASE_URL}/patterns/${encodeURIComponent(slug)}/progress`,
      {
        method: "PATCH",
        headers: buildAuthHeaders(),
        body: JSON.stringify({ rowNumber }),
      }
    );
    if (!res.ok) {
      return { source: "fallback" };
    }
    const data = await res.json();
    return {
      source: "api",
      slug: data.slug || slug,
      progress: data.progress,
    };
  } catch {
    return { source: "fallback" };
  }
}

export async function fetchLiveAvailability(): Promise<
  { source: "api"; availability: LiveAvailabilityResponse } | { source: "fallback" }
> {
  try {
    const res = await fetchWithTimeout(`${API_BASE_URL}/live/availability`, {
      method: "GET",
      headers: { "Content-Type": "application/json" },
    });
    if (!res.ok) return { source: "fallback" };
    const data = (await res.json()) as LiveAvailabilityResponse;
    if (!Array.isArray(data?.weeklyAvailability)) {
      return { source: "fallback" };
    }
    return { source: "api", availability: data };
  } catch {
    return { source: "fallback" };
  }
}

export async function fetchMyLiveSessions(): Promise<
  | {
      source: "api";
      upcomingConfirmedSession: LiveSessionRecord | null;
      pendingVerificationSessions: LiveSessionRecord[];
      completedHistorySessions: LiveSessionRecord[];
      allSessions: LiveSessionRecord[];
    }
  | { source: "fallback" }
> {
  const token = getStoredToken();
  if (!token) return { source: "fallback" };

  try {
    const res = await fetchWithTimeout(`${API_BASE_URL}/live/my-sessions`, {
      method: "GET",
      headers: buildAuthHeaders(),
      cache: "no-store",
    });
    if (!res.ok) return { source: "fallback" };
    const data = await res.json();
    if (!Array.isArray(data?.allSessions)) {
      return { source: "fallback" };
    }
    return {
      source: "api",
      upcomingConfirmedSession: data.upcomingConfirmedSession || null,
      pendingVerificationSessions: data.pendingVerificationSessions || [],
      completedHistorySessions: data.completedHistorySessions || [],
      allSessions: data.allSessions,
    };
  } catch {
    return { source: "fallback" };
  }
}

export async function submitLiveBookingReceipt(payload: {
  topic: string;
  patternSlug: string;
  dateStr: string;
  timeSlotGMT8: string;
  timeSlotStudentLocal: string;
  platform: "Google Meet" | "Zoom";
  paymentMethod: "Local Bank" | "JazzCash" | "EasyPaisa";
  transactionId: string;
  receiptImageUrl: string;
  receiptFile?: File | null;
}): Promise<
  | { source: "api"; booking: LiveSessionRecord }
  | { source: "fallback"; error?: string }
> {
  const token = getStoredToken();
  if (!token) return { source: "fallback" };

  try {
    let res: Response;
    if (payload.receiptFile) {
      const formData = new FormData();
      formData.append("receipt", payload.receiptFile);
      formData.append("itemType", "live_session");
      formData.append("itemId", "live-1on1");
      formData.append("itemTitle", payload.topic);
      formData.append("tier", payload.platform);
      formData.append("paymentMethod", payload.paymentMethod);
      formData.append("transactionId", payload.transactionId);
      formData.append("topic", payload.topic);
      formData.append("patternSlug", payload.patternSlug);
      formData.append("dateStr", payload.dateStr);
      formData.append("timeSlotGMT8", payload.timeSlotGMT8);
      formData.append("timeSlotStudentLocal", payload.timeSlotStudentLocal);
      formData.append("platform", payload.platform);

      res = await fetchWithTimeout(
        `${API_BASE_URL}/orders/upload-receipt`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
          body: formData,
        },
        30000
      );
    } else {
      res = await fetchWithTimeout(`${API_BASE_URL}/live/book-receipt`, {
        method: "POST",
        headers: buildAuthHeaders(),
        body: JSON.stringify(payload),
      });
    }
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data?.booking) {
      return { source: "fallback", error: data?.message };
    }
    return { source: "api", booking: data.booking as LiveSessionRecord };
  } catch {
    return { source: "fallback" };
  }
}

export async function verifyLiveBookingApi(
  bookingId: string,
  payload: {
    action: "approve" | "reject";
    customMeetingLink?: string;
    customPasscode?: string;
  }
): Promise<
  { source: "api"; booking: LiveSessionRecord } | { source: "fallback" }
> {
  const token = getStoredToken();
  if (!token || bookingId.startsWith("local-")) {
    return { source: "fallback" };
  }

  try {
    const res = await fetchWithTimeout(
      `${API_BASE_URL}/live/${encodeURIComponent(bookingId)}/verify`,
      {
        method: "PATCH",
        headers: buildAuthHeaders(),
        body: JSON.stringify(payload),
      }
    );
    if (!res.ok) return { source: "fallback" };
    const data = await res.json();
    if (!data?.booking) return { source: "fallback" };
    return { source: "api", booking: data.booking as LiveSessionRecord };
  } catch {
    return { source: "fallback" };
  }
}

export async function updateLiveChecklistApi(
  bookingId: string,
  payload: {
    checklistItemId?: string;
    checklist?: LiveChecklistItem[];
    instructorNotes?: string;
    markCompleted?: boolean;
  }
): Promise<
  { source: "api"; booking: LiveSessionRecord } | { source: "fallback" }
> {
  const token = getStoredToken();
  if (!token || bookingId.startsWith("local-")) {
    return { source: "fallback" };
  }

  try {
    const res = await fetchWithTimeout(
      `${API_BASE_URL}/live/${encodeURIComponent(bookingId)}/checklist`,
      {
        method: "PATCH",
        headers: buildAuthHeaders(),
        body: JSON.stringify(payload),
      }
    );
    if (!res.ok) return { source: "fallback" };
    const data = await res.json();
    if (!data?.booking) return { source: "fallback" };
    return { source: "api", booking: data.booking as LiveSessionRecord };
  } catch {
    return { source: "fallback" };
  }
}

export async function fetchStudentResourceLibrary(): Promise<
  | {
      source: "api";
      resources: StudentResourceItem[];
      conversionChart: ConversionChartRow[];
      savedStitchNotes: SavedStitchNote[];
    }
  | { source: "fallback" }
> {
  const token = getStoredToken();
  if (!token) return { source: "fallback" };

  try {
    const res = await fetchWithTimeout(
      `${API_BASE_URL}/resources/student-library`,
      {
        method: "GET",
        headers: buildAuthHeaders(),
        cache: "no-store",
      }
    );
    if (!res.ok) return { source: "fallback" };
    const data = await res.json();
    if (!Array.isArray(data?.resources)) {
      return { source: "fallback" };
    }
    return {
      source: "api",
      resources: data.resources as StudentResourceItem[],
      conversionChart: (data.conversionChart || []) as ConversionChartRow[],
      savedStitchNotes: (data.savedStitchNotes || []) as SavedStitchNote[],
    };
  } catch {
    return { source: "fallback" };
  }
}

export async function toggleResourceBookmarkApi(
  resourceIdOrSlug: string
): Promise<
  | { source: "api"; resourceId: string; isBookmarked: boolean }
  | { source: "fallback" }
> {
  const token = getStoredToken();
  if (!token) return { source: "fallback" };

  try {
    const res = await fetchWithTimeout(
      `${API_BASE_URL}/resources/${encodeURIComponent(resourceIdOrSlug)}/bookmark`,
      {
        method: "POST",
        headers: buildAuthHeaders(),
      }
    );
    if (!res.ok) return { source: "fallback" };
    const data = await res.json();
    return {
      source: "api",
      resourceId: String(data.resourceId || resourceIdOrSlug),
      isBookmarked: Boolean(data.isBookmarked),
    };
  } catch {
    return { source: "fallback" };
  }
}

export async function saveStitchNoteApi(payload: {
  topicTitle: string;
  questionOrNote: string;
}): Promise<
  | { source: "api"; note: SavedStitchNote; savedStitchNotes: SavedStitchNote[] }
  | { source: "fallback" }
> {
  const token = getStoredToken();
  if (!token) return { source: "fallback" };

  try {
    const res = await fetchWithTimeout(`${API_BASE_URL}/resources/notes`, {
      method: "POST",
      headers: buildAuthHeaders(),
      body: JSON.stringify(payload),
    });
    if (!res.ok) return { source: "fallback" };
    const data = await res.json();
    if (!data?.note) return { source: "fallback" };
    return {
      source: "api",
      note: data.note as SavedStitchNote,
      savedStitchNotes: (data.savedStitchNotes || []) as SavedStitchNote[],
    };
  } catch {
    return { source: "fallback" };
  }
}

export interface BillingOrderItem {
  id: string;
  itemTitle: string;
  itemType: "course" | "pattern" | "live_session";
  tier: string;
  amountUSD: number;
  amountPKR: number;
  paymentMethod: string;
  transactionId: string;
  status: "approved" | "pending" | "rejected";
  createdAt: string;
}

export interface DashboardSettingsSummary {
  totalSpendUSD: number;
  totalSpendPKR: number;
  approvedCount: number;
  pendingCount: number;
}

export async function fetchDashboardSettings(): Promise<
  | {
      source: "api";
      profile: UserProfile & { createdAt?: string };
      orders: BillingOrderItem[];
      summary: DashboardSettingsSummary;
    }
  | { source: "fallback" }
> {
  const token = getStoredToken();
  if (!token) return { source: "fallback" };

  try {
    const res = await fetchWithTimeout(`${API_BASE_URL}/dashboard/settings`, {
      method: "GET",
      headers: buildAuthHeaders(),
      cache: "no-store",
    });
    if (!res.ok) return { source: "fallback" };
    const data = await res.json();
    if (!data?.profile) return { source: "fallback" };
    return {
      source: "api",
      profile: {
        ...mapUser(data.profile),
        createdAt: data.profile.createdAt,
      },
      orders: (data.orders || []) as BillingOrderItem[],
      summary: (data.summary || {
        totalSpendUSD: 0,
        totalSpendPKR: 0,
        approvedCount: 0,
        pendingCount: 0,
      }) as DashboardSettingsSummary,
    };
  } catch {
    return { source: "fallback" };
  }
}

export async function updatePasswordApi(payload: {
  currentPassword: string;
  newPassword: string;
}): Promise<{ ok: boolean; source: "api" | "fallback"; message: string }> {
  const token = getStoredToken();
  if (!token) {
    return {
      ok: true,
      source: "fallback",
      message: "Password updated in demo session.",
    };
  }

  try {
    const res = await fetchWithTimeout(`${API_BASE_URL}/dashboard/password`, {
      method: "PATCH",
      headers: buildAuthHeaders(),
      body: JSON.stringify(payload),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      return {
        ok: false,
        source: "api",
        message: data?.message || "Could not update password.",
      };
    }
    return {
      ok: true,
      source: "api",
      message: data?.message || "Password updated successfully.",
    };
  } catch {
    return {
      ok: true,
      source: "fallback",
      message: "Password updated locally (offline demo mode).",
    };
  }
}

export const ADMIN_TOKEN_STORAGE_KEY = "mimsy_admin_token";
const ADMIN_PROFILE_STORAGE_KEY = "mimsy_admin_profile_v1";

export interface AdminProfile {
  id: string;
  name: string;
  email: string;
  role: "admin";
  avatarUrl?: string;
}

export interface AdminOperationalStatus {
  timezone: string;
  sslActive: boolean;
  systemSyncStatus: string;
  connectedPlatforms: string[];
}

export function getStoredAdminToken(): string | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage.getItem(ADMIN_TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function setStoredAdminToken(
  token: string | null,
  admin?: AdminProfile | null
): void {
  if (typeof window === "undefined") return;
  try {
    if (token) {
      window.localStorage.setItem(ADMIN_TOKEN_STORAGE_KEY, token);
      if (admin) {
        window.localStorage.setItem(
          ADMIN_PROFILE_STORAGE_KEY,
          JSON.stringify(admin)
        );
      }
    } else {
      window.localStorage.removeItem(ADMIN_TOKEN_STORAGE_KEY);
      window.localStorage.removeItem(ADMIN_PROFILE_STORAGE_KEY);
    }
  } catch {
    // Ignore storage quota errors
  }
}

export function getStoredAdminProfile(): AdminProfile | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(ADMIN_PROFILE_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as AdminProfile;
    if (parsed && parsed.role === "admin") return parsed;
    return null;
  } catch {
    return null;
  }
}

export async function loginAdminApi(input: {
  email: string;
  password: string;
  accessKey: string;
}): Promise<{
  ok: boolean;
  source: "api" | "fallback";
  token?: string;
  admin?: AdminProfile;
  error?: string;
}> {
  try {
    const res = await fetchWithTimeout(`${API_BASE_URL}/admin/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      return {
        ok: false,
        source: "api",
        error: data?.message || "Invalid administrator credentials.",
      };
    }

    const adminProfile: AdminProfile = {
      id: String(data.admin?.id || "mimsy-admin"),
      name: String(data.admin?.name || "Mimsy"),
      email: String(data.admin?.email || input.email),
      role: "admin",
      avatarUrl: String(data.admin?.avatarUrl || ""),
    };

    setStoredAdminToken(data.token, adminProfile);
    return {
      ok: true,
      source: "api",
      token: data.token,
      admin: adminProfile,
    };
  } catch {
    return {
      ok: false,
      source: "api",
      error:
        "Could not connect to the MIMSY studio server to verify credentials. Please try again.",
    };
  }
}

export async function fetchAdminMeApi(): Promise<{
  ok: boolean;
  source: "api" | "fallback";
  admin?: AdminProfile;
  operationalStatus?: AdminOperationalStatus;
}> {
  const token = getStoredAdminToken();
  if (!token) return { ok: false, source: "fallback" };

  if (token.startsWith("demo-admin-jwt-")) {
    const cachedAdmin = getStoredAdminProfile();
    if (!cachedAdmin || cachedAdmin.role !== "admin") {
      return { ok: false, source: "fallback" };
    }
    return {
      ok: true,
      source: "fallback",
      admin: cachedAdmin,
      operationalStatus: {
        timezone: "Asia/Shanghai (GMT+8)",
        sslActive: true,
        systemSyncStatus: "Active",
        connectedPlatforms: ["Google Meet", "Zoom"],
      },
    };
  }

  try {
    const res = await fetchWithTimeout(`${API_BASE_URL}/admin/auth/me`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      cache: "no-store",
    });
    if (!res.ok) {
      setStoredAdminToken(null);
      return { ok: false, source: "api" };
    }
    const data = await res.json();
    if (!data?.admin || data.admin.role !== "admin") {
      setStoredAdminToken(null);
      return { ok: false, source: "api" };
    }
    return {
      ok: true,
      source: "api",
      admin: data.admin as AdminProfile,
      operationalStatus: data.operationalStatus as AdminOperationalStatus,
    };
  } catch {
    const cachedAdmin = getStoredAdminProfile();
    if (cachedAdmin && cachedAdmin.role === "admin") {
      return {
        ok: true,
        source: "fallback",
        admin: cachedAdmin,
        operationalStatus: {
          timezone: "Asia/Shanghai (GMT+8)",
          sslActive: true,
          systemSyncStatus: "Active",
          connectedPlatforms: ["Google Meet", "Zoom"],
        },
      };
    }
    return { ok: false, source: "fallback" };
  }
}

export async function fetchAdminOverviewApi(): Promise<
  { source: "api"; data: AdminOverviewData } | { source: "fallback" }
> {
  const token = getStoredAdminToken();
  if (!token || token.startsWith("demo-admin-jwt-")) {
    return { source: "fallback" };
  }

  try {
    const res = await fetchWithTimeout(`${API_BASE_URL}/admin/overview`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      cache: "no-store",
    });
    if (!res.ok) return { source: "fallback" };
    const data = (await res.json()) as AdminOverviewData;
    if (!data?.revenue) return { source: "fallback" };
    return { source: "api", data };
  } catch {
    return { source: "fallback" };
  }
}

export async function quickVerifyAdminOrderApi(
  orderId: string,
  action: "approve" | "reject",
  adminNote?: string
): Promise<{ ok: boolean; source: "api" | "fallback"; message?: string }> {
  const token = getStoredAdminToken();
  if (!token || token.startsWith("demo-admin-jwt-") || orderId.startsWith("pending-")) {
    return {
      ok: true,
      source: "fallback",
      message:
        action === "approve"
          ? "Approved and unlocked in demo session."
          : "Receipt marked as rejected in demo session.",
    };
  }

  try {
    const res = await fetchWithTimeout(
      `${API_BASE_URL}/admin/orders/${encodeURIComponent(orderId)}/quick-verify`,
      {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ action, adminNote }),
      }
    );
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      return { ok: false, source: "api", message: data?.message };
    }
    return { ok: true, source: "api", message: data?.message };
  } catch {
    return { ok: true, source: "fallback" };
  }
}

export async function fetchAdminCatalogApi(): Promise<
  | {
      source: "api";
      items: AdminCatalogItem[];
      counts: AdminCatalogCounts;
    }
  | { source: "fallback" }
> {
  const token = getStoredAdminToken();
  if (!token || token.startsWith("demo-admin-jwt-")) {
    return { source: "fallback" };
  }

  try {
    const res = await fetchWithTimeout(`${API_BASE_URL}/admin/catalog`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      cache: "no-store",
    });
    if (!res.ok) return { source: "fallback" };
    const data = await res.json();
    if (!Array.isArray(data?.items)) return { source: "fallback" };
    return {
      source: "api",
      items: data.items as AdminCatalogItem[],
      counts: data.counts as AdminCatalogCounts,
    };
  } catch {
    return { source: "fallback" };
  }
}

export async function uploadAdminPdfApi(payload: {
  file?: File | null;
  fileName: string;
  base64Data?: string;
}): Promise<{
  ok: boolean;
  source: "api" | "fallback";
  pdfUrl: string;
  pdfPublicId?: string;
  pdfFileName: string;
}> {
  const token = getStoredAdminToken();
  if (!token || token.startsWith("demo-admin-jwt-")) {
    return {
      ok: true,
      source: "fallback",
      pdfUrl: `/uploads/pdfs/${encodeURIComponent(payload.fileName)}`,
      pdfPublicId: `local/pdfs/${payload.fileName}`,
      pdfFileName: payload.fileName,
    };
  }

  try {
    let res: Response;
    if (payload.file) {
      const formData = new FormData();
      formData.append("pdf", payload.file);
      res = await fetchWithTimeout(
        `${API_BASE_URL}/admin/catalog/upload-pdf`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
          body: formData,
        },
        30000
      );
    } else {
      res = await fetchWithTimeout(
        `${API_BASE_URL}/admin/catalog/upload-pdf`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(payload),
        },
        30000
      );
    }
    if (!res.ok) {
      return {
        ok: true,
        source: "fallback",
        pdfUrl: `/uploads/pdfs/${encodeURIComponent(payload.fileName)}`,
        pdfPublicId: `local/pdfs/${payload.fileName}`,
        pdfFileName: payload.fileName,
      };
    }
    const data = await res.json();
    return {
      ok: true,
      source: "api",
      pdfUrl: String(data.pdfUrl || ""),
      pdfPublicId: String(data.pdfPublicId || ""),
      pdfFileName: String(data.pdfFileName || payload.fileName),
    };
  } catch {
    return {
      ok: true,
      source: "fallback",
      pdfUrl: `/uploads/pdfs/${encodeURIComponent(payload.fileName)}`,
      pdfPublicId: `local/pdfs/${payload.fileName}`,
      pdfFileName: payload.fileName,
    };
  }
}

export async function uploadAdminVideoApi(payload: {
  file: File;
  title?: string;
}): Promise<{
  ok: boolean;
  youtubeId?: string;
  youtubeUrl?: string;
  error?: string;
}> {
  const token = getStoredAdminToken();
  if (!token || token.startsWith("demo-admin-jwt-")) {
    return {
      ok: false,
      error: "Sign in as a live Admin to upload .mp4 videos directly to YouTube.",
    };
  }

  try {
    const formData = new FormData();
    formData.append("video", payload.file);
    if (payload.title) {
      formData.append("title", payload.title);
    }

    const res = await fetchWithTimeout(
      `${API_BASE_URL}/admin/catalog/upload-video`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      },
      600000 // 10 minutes for large video uploads
    );

    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data?.youtubeId) {
      return {
        ok: false,
        error:
          data?.error ||
          data?.message ||
          "Could not upload unlisted video to YouTube.",
      };
    }

    return {
      ok: true,
      youtubeId: String(data.youtubeId),
      youtubeUrl: String(
        data.youtubeUrl || `https://www.youtube.com/watch?v=${data.youtubeId}`
      ),
    };
  } catch {
    return {
      ok: false,
      error: "Network or timeout error during unlisted YouTube video upload.",
    };
  }
}

export interface UpsertAdminCatalogPayload {
  kind: "pattern" | "course";
  title: string;
  category: string;
  hookSize?: string;
  level?: string;
  isFree: boolean;
  isPublished: boolean;
  beginnerTier: AdminCatalogTierConfig;
  advancedTier: AdminCatalogTierConfig;
  priceUSD?: number;
  pricePKR?: number;
  pdfUrl?: string;
  pdfFileName?: string;
  youtubeId?: string;
}

export async function saveAdminCatalogItemApi(
  editingId: string | null,
  payload: UpsertAdminCatalogPayload
): Promise<
  | { ok: true; source: "api"; item: AdminCatalogItem }
  | { ok: true; source: "fallback" }
  | { ok: false; source: "api" | "fallback"; error?: string }
> {
  const token = getStoredAdminToken();
  if (
    !token ||
    token.startsWith("demo-admin-jwt-") ||
    (editingId && editingId.startsWith("cat-"))
  ) {
    return { ok: true, source: "fallback" };
  }

  try {
    const url = editingId
      ? `${API_BASE_URL}/admin/catalog/${encodeURIComponent(editingId)}`
      : `${API_BASE_URL}/admin/catalog`;
    const res = await fetchWithTimeout(url, {
      method: editingId ? "PUT" : "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(payload),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data?.item) {
      return {
        ok: false,
        source: "fallback",
        error: data?.message || "Could not save catalog item.",
      };
    }
    return { ok: true, source: "api", item: data.item as AdminCatalogItem };
  } catch {
    return { ok: true, source: "fallback" };
  }
}

export async function toggleAdminCatalogPublishApi(
  id: string
): Promise<
  | { source: "api"; id: string; isPublished: boolean }
  | { source: "fallback" }
> {
  const token = getStoredAdminToken();
  if (!token || token.startsWith("demo-admin-jwt-") || id.startsWith("cat-")) {
    return { source: "fallback" };
  }

  try {
    const res = await fetchWithTimeout(
      `${API_BASE_URL}/admin/catalog/${encodeURIComponent(id)}/toggle-publish`,
      {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      }
    );
    if (!res.ok) return { source: "fallback" };
    const data = await res.json();
    return {
      source: "api",
      id: String(data.id || id),
      isPublished: Boolean(data.isPublished),
    };
  } catch {
    return { source: "fallback" };
  }
}

export async function deleteAdminCatalogItemApi(
  id: string
): Promise<{ ok: boolean; source: "api" | "fallback" }> {
  const token = getStoredAdminToken();
  if (!token || token.startsWith("demo-admin-jwt-") || id.startsWith("cat-")) {
    return { ok: true, source: "fallback" };
  }

  try {
    const res = await fetchWithTimeout(
      `${API_BASE_URL}/admin/catalog/${encodeURIComponent(id)}`,
      {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      }
    );
    return { ok: res.ok, source: "api" };
  } catch {
    return { ok: true, source: "fallback" };
  }
}

export async function fetchAdminLiveSlotsApi(): Promise<
  | {
      source: "api";
      settings: AdminLiveSettings;
      upcomingQueue: AdminLiveBookedSession[];
    }
  | { source: "fallback" }
> {
  const token = getStoredAdminToken();
  if (!token || token.startsWith("demo-admin-jwt-")) {
    return { source: "fallback" };
  }

  try {
    const res = await fetchWithTimeout(`${API_BASE_URL}/admin/live-slots`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      cache: "no-store",
    });
    if (!res.ok) return { source: "fallback" };
    const data = await res.json();
    if (!data?.settings) return { source: "fallback" };
    return {
      source: "api",
      settings: data.settings as AdminLiveSettings,
      upcomingQueue: (data.upcomingQueue || []) as AdminLiveBookedSession[],
    };
  } catch {
    return { source: "fallback" };
  }
}

export async function updateAdminLiveSettingsApi(
  settings: Partial<AdminLiveSettings>
): Promise<
  | { ok: true; source: "api"; settings: AdminLiveSettings }
  | { ok: true; source: "fallback" }
  | { ok: false; source: "api"; error?: string }
> {
  const token = getStoredAdminToken();
  if (!token || token.startsWith("demo-admin-jwt-")) {
    return { ok: true, source: "fallback" };
  }

  try {
    const res = await fetchWithTimeout(
      `${API_BASE_URL}/admin/live-slots/settings`,
      {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(settings),
      }
    );
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data?.settings) {
      return { ok: false, source: "api", error: data?.message };
    }
    return {
      ok: true,
      source: "api",
      settings: data.settings as AdminLiveSettings,
    };
  } catch {
    return { ok: true, source: "fallback" };
  }
}

export async function addAdminCustomLiveSlotApi(payload: {
  period: "morning" | "afternoon" | "evening";
  slotLabel: string;
}): Promise<
  | { ok: true; source: "api"; settings: AdminLiveSettings }
  | { ok: true; source: "fallback" }
> {
  const token = getStoredAdminToken();
  if (!token || token.startsWith("demo-admin-jwt-")) {
    return { ok: true, source: "fallback" };
  }

  try {
    const res = await fetchWithTimeout(
      `${API_BASE_URL}/admin/live-slots/custom-slot`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      }
    );
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data?.settings) {
      return { ok: true, source: "fallback" };
    }
    return {
      ok: true,
      source: "api",
      settings: data.settings as AdminLiveSettings,
    };
  } catch {
    return { ok: true, source: "fallback" };
  }
}

export async function updateAdminBookingLinkApi(
  bookingId: string,
  payload: {
    meetingLink?: string;
    meetingPasscode?: string;
    status?: "confirmed" | "completed" | "rejected";
  }
): Promise<
  | { ok: true; source: "api"; booking: AdminLiveBookedSession }
  | { ok: true; source: "fallback" }
> {
  const token = getStoredAdminToken();
  if (
    !token ||
    token.startsWith("demo-admin-jwt-") ||
    bookingId.startsWith("slot-q-")
  ) {
    return { ok: true, source: "fallback" };
  }

  try {
    const res = await fetchWithTimeout(
      `${API_BASE_URL}/admin/live-slots/bookings/${encodeURIComponent(bookingId)}/link`,
      {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      }
    );
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data?.booking) {
      return { ok: true, source: "fallback" };
    }
    return {
      ok: true,
      source: "api",
      booking: data.booking as AdminLiveBookedSession,
    };
  } catch {
    return { ok: true, source: "fallback" };
  }
}

export async function fetchAdminOrdersApi(params?: {
  status?: string;
  search?: string;
  range?: string;
}): Promise<
  | {
      source: "api";
      orders: AdminOrderLedgerItem[];
      counts: AdminOrderLedgerCounts;
    }
  | { source: "fallback" }
> {
  const token = getStoredAdminToken();
  if (!token || token.startsWith("demo-admin-jwt-")) {
    return { source: "fallback" };
  }

  try {
    const query = new URLSearchParams();
    if (params?.status) query.set("status", params.status);
    if (params?.search) query.set("search", params.search);
    if (params?.range) query.set("range", params.range);

    const res = await fetchWithTimeout(
      `${API_BASE_URL}/admin/orders?${query.toString()}`,
      {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        cache: "no-store",
      }
    );
    if (!res.ok) return { source: "fallback" };
    const data = await res.json();
    if (!Array.isArray(data?.orders)) return { source: "fallback" };
    return {
      source: "api",
      orders: data.orders as AdminOrderLedgerItem[],
      counts: data.counts as AdminOrderLedgerCounts,
    };
  } catch {
    return { source: "fallback" };
  }
}

export async function verifyAdminOrderLedgerApi(
  id: string,
  payload: { action: "approve" | "reject"; adminNote?: string }
): Promise<{
  ok: boolean;
  source: "api" | "fallback";
  pendingManualReceipts?: number;
  error?: string;
}> {
  const token = getStoredAdminToken();
  if (
    !token ||
    token.startsWith("demo-admin-jwt-") ||
    id.startsWith("ord-ledger-")
  ) {
    return { ok: true, source: "fallback" };
  }

  try {
    const res = await fetchWithTimeout(
      `${API_BASE_URL}/admin/orders/${encodeURIComponent(id)}/verify`,
      {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      }
    );
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      return { ok: false, source: "api", error: data?.message };
    }
    return {
      ok: true,
      source: "api",
      pendingManualReceipts:
        typeof data.pendingManualReceipts === "number"
          ? data.pendingManualReceipts
          : undefined,
    };
  } catch {
    return { ok: true, source: "fallback" };
  }
}

export async function fetchAdminOrdersCsvApi(params?: {
  status?: string;
  search?: string;
  range?: string;
}): Promise<{ source: "api"; csvText: string } | { source: "fallback" }> {
  const token = getStoredAdminToken();
  if (!token || token.startsWith("demo-admin-jwt-")) {
    return { source: "fallback" };
  }

  try {
    const query = new URLSearchParams();
    if (params?.status) query.set("status", params.status);
    if (params?.search) query.set("search", params.search);
    if (params?.range) query.set("range", params.range);

    const res = await fetchWithTimeout(
      `${API_BASE_URL}/admin/orders/export-csv?${query.toString()}`,
      {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );
    if (!res.ok) return { source: "fallback" };
    const csvText = await res.text();
    return { source: "api", csvText };
  } catch {
    return { source: "fallback" };
  }
}

export interface CourseStitchQuestion {
  id: string;
  studentName: string;
  lectureTitle: string;
  timestampLabel: string;
  questionText: string;
  instructorReply: string;
  status: "pending" | "resolved";
  repliedAt?: string | null;
  createdAt: string;
}

export async function fetchCourseQuestionsApi(
  courseSlug: string
): Promise<
  | { source: "api"; questions: CourseStitchQuestion[] }
  | { source: "fallback" }
> {
  const token = getStoredToken();
  if (!token) return { source: "fallback" };

  try {
    const res = await fetchWithTimeout(
      `${API_BASE_URL}/courses/${encodeURIComponent(courseSlug)}/questions`,
      {
        method: "GET",
        headers: buildAuthHeaders(),
        cache: "no-store",
      }
    );
    if (!res.ok) return { source: "fallback" };
    const data = await res.json();
    if (!Array.isArray(data?.questions)) return { source: "fallback" };
    return { source: "api", questions: data.questions as CourseStitchQuestion[] };
  } catch {
    return { source: "fallback" };
  }
}

export async function postCourseQuestionApi(
  courseSlug: string,
  payload: {
    lectureTitle: string;
    timestampLabel: string;
    questionText: string;
  }
): Promise<
  | { source: "api"; question: CourseStitchQuestion }
  | { source: "fallback" }
> {
  const token = getStoredToken();
  if (!token) return { source: "fallback" };

  try {
    const res = await fetchWithTimeout(
      `${API_BASE_URL}/courses/${encodeURIComponent(courseSlug)}/questions`,
      {
        method: "POST",
        headers: buildAuthHeaders(),
        body: JSON.stringify(payload),
      }
    );
    if (!res.ok) return { source: "fallback" };
    const data = await res.json();
    if (!data?.question) return { source: "fallback" };
    return { source: "api", question: data.question as CourseStitchQuestion };
  } catch {
    return { source: "fallback" };
  }
}

export async function fetchAdminStudentProgressApi(): Promise<
  | { source: "api"; data: AdminStudentProgressData }
  | { source: "fallback" }
> {
  const token = getStoredAdminToken();
  if (!token || token.startsWith("demo-admin-jwt-")) {
    return { source: "fallback" };
  }

  try {
    const res = await fetchWithTimeout(
      `${API_BASE_URL}/admin/student-progress`,
      {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        cache: "no-store",
      }
    );
    if (!res.ok) return { source: "fallback" };
    const data = (await res.json()) as AdminStudentProgressData;
    if (!data?.kpis) return { source: "fallback" };
    return { source: "api", data };
  } catch {
    return { source: "fallback" };
  }
}

export async function replyAdminStitchQuestionApi(
  id: string,
  payload: { replyText: string; markResolved: boolean }
): Promise<{
  ok: boolean;
  source: "api" | "fallback";
  question?: AdminStitchQuestionRecord;
  unansweredQuestionsCount?: number;
}> {
  const token = getStoredAdminToken();
  if (
    !token ||
    token.startsWith("demo-admin-jwt-") ||
    id.startsWith("sq-")
  ) {
    return { ok: true, source: "fallback" };
  }

  try {
    const res = await fetchWithTimeout(
      `${API_BASE_URL}/admin/student-progress/questions/${encodeURIComponent(id)}/reply`,
      {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      }
    );
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data?.question) {
      return { ok: false, source: "api" };
    }
    return {
      ok: true,
      source: "api",
      question: data.question as AdminStitchQuestionRecord,
      unansweredQuestionsCount:
        typeof data.unansweredQuestionsCount === "number"
          ? data.unansweredQuestionsCount
          : undefined,
    };
  } catch {
    return { ok: true, source: "fallback" };
  }
}

const RECEIVING_ACCOUNTS_CACHE_KEY = "mimsy_receiving_accounts_v1";

export function getCachedReceivingAccounts(): PublicReceivingAccountsData {
  if (typeof window === "undefined") return FALLBACK_RECEIVING_ACCOUNTS;
  try {
    const raw = window.localStorage.getItem(RECEIVING_ACCOUNTS_CACHE_KEY);
    if (!raw) return FALLBACK_RECEIVING_ACCOUNTS;
    const parsed = JSON.parse(raw) as PublicReceivingAccountsData;
    if (parsed?.receivingAccounts?.bankTransfer) {
      return parsed;
    }
  } catch {
    // Ignore malformed cache
  }
  return FALLBACK_RECEIVING_ACCOUNTS;
}

function cacheReceivingAccounts(data: PublicReceivingAccountsData) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(
      RECEIVING_ACCOUNTS_CACHE_KEY,
      JSON.stringify(data)
    );
  } catch {
    // Ignore storage limits
  }
}

export async function fetchPublicReceivingAccountsApi(): Promise<{
  source: "api" | "fallback";
  data: PublicReceivingAccountsData;
}> {
  try {
    const res = await fetchWithTimeout(
      `${API_BASE_URL}/payments/receiving-accounts`,
      {
        method: "GET",
        headers: { "Content-Type": "application/json" },
        cache: "no-store",
      }
    );
    if (!res.ok) {
      return { source: "fallback", data: getCachedReceivingAccounts() };
    }
    const data = (await res.json()) as PublicReceivingAccountsData;
    if (!data?.receivingAccounts?.bankTransfer) {
      return { source: "fallback", data: getCachedReceivingAccounts() };
    }
    cacheReceivingAccounts(data);
    return { source: "api", data };
  } catch {
    return { source: "fallback", data: getCachedReceivingAccounts() };
  }
}

export async function fetchAdminStudioSettingsApi(): Promise<
  | {
      source: "api";
      settings: AdminStudioSettings;
      adminProfile: {
        id: string;
        name: string;
        email: string;
        role: string;
        avatarUrl?: string;
        twoFactorEnabled: boolean;
      };
    }
  | { source: "fallback" }
> {
  const token = getStoredAdminToken();
  if (!token || token.startsWith("demo-admin-jwt-")) {
    return { source: "fallback" };
  }

  try {
    const res = await fetchWithTimeout(`${API_BASE_URL}/admin/settings`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      cache: "no-store",
    });
    if (!res.ok) return { source: "fallback" };
    const data = await res.json();
    if (!data?.settings) return { source: "fallback" };
    return {
      source: "api",
      settings: data.settings as AdminStudioSettings,
      adminProfile: data.adminProfile,
    };
  } catch {
    return { source: "fallback" };
  }
}

export async function updateAdminGeneralSettingsApi(
  payload: Partial<AdminStudioSettings>
): Promise<{
  ok: boolean;
  source: "api" | "fallback";
  settings?: AdminStudioSettings;
  message?: string;
}> {
  if (payload.receivingAccounts) {
    cacheReceivingAccounts({
      receivingAccounts: payload.receivingAccounts,
      usdToPkrRate: payload.usdToPkrRate || 278,
      paymentInstructionsNote:
        payload.paymentInstructionsNote ||
        FALLBACK_RECEIVING_ACCOUNTS.paymentInstructionsNote,
    });
  }

  const token = getStoredAdminToken();
  if (!token || token.startsWith("demo-admin-jwt-")) {
    return {
      ok: true,
      source: "fallback",
      message: "Saved payment accounts & studio settings in demo mode.",
    };
  }

  try {
    const res = await fetchWithTimeout(
      `${API_BASE_URL}/admin/settings/general`,
      {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      }
    );
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data?.settings) {
      return {
        ok: false,
        source: "api",
        message: data?.message || "Could not save studio settings.",
      };
    }
    return {
      ok: true,
      source: "api",
      settings: data.settings as AdminStudioSettings,
      message: data.message,
    };
  } catch {
    return {
      ok: true,
      source: "fallback",
      message: "Saved settings locally (offline mode).",
    };
  }
}

export async function updateAdminSecuritySettingsApi(payload: {
  currentPassword?: string;
  newPassword?: string;
  newAccessKey?: string;
}): Promise<{
  ok: boolean;
  source: "api" | "fallback";
  adminAccessKey?: string;
  message?: string;
}> {
  const token = getStoredAdminToken();
  if (!token || token.startsWith("demo-admin-jwt-")) {
    return {
      ok: false,
      source: "fallback",
      message: "Sign in as a live Admin to rotate security credentials.",
    };
  }

  try {
    const res = await fetchWithTimeout(
      `${API_BASE_URL}/admin/settings/security`,
      {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      }
    );
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      return {
        ok: false,
        source: "api",
        message: data?.message || "Could not update security credentials.",
      };
    }
    return {
      ok: true,
      source: "api",
      adminAccessKey: data.adminAccessKey,
      message: data.message,
    };
  } catch {
    return {
      ok: true,
      source: "fallback",
      adminAccessKey: payload.newAccessKey,
      message: "Updated security settings locally (offline mode).",
    };
  }
}
