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
  AdminCatalogRow,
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

const DEFAULT_API_BASE_URL = "https://mimsy-2-backend.onrender.com/api";

function normalizeApiBaseUrl(raw?: string): string {
  const trimmed = String(raw || "").trim().replace(/\/+$/, "");
  if (!trimmed) return DEFAULT_API_BASE_URL;
  const normalizedApiSuffix = trimmed.replace(/(\/api)+$/i, "/api");
  return normalizedApiSuffix.endsWith("/api")
    ? normalizedApiSuffix
    : `${normalizedApiSuffix}/api`;
}

export const DIRECT_API_BASE_URL = normalizeApiBaseUrl(
  process.env.NEXT_PUBLIC_API_URL
);

const VERCEL_SAFE_UPLOAD_BYTES = 4 * 1024 * 1024;

export const API_BASE_URL =
  typeof window !== "undefined" &&
  process.env.NEXT_PUBLIC_USE_DIRECT_API !== "true"
    ? "/api"
    : DIRECT_API_BASE_URL;

function getUploadApiBaseUrl(file?: File | null): string {
  if (file && file.size > VERCEL_SAFE_UPLOAD_BYTES) {
    return DIRECT_API_BASE_URL;
  }
  return API_BASE_URL;
}

export function resolveApiAssetUrl(rawUrl: string): string {
  const clean = String(rawUrl || "").trim();
  if (!clean) return "";
  if (
    clean.startsWith("https://") ||
    clean.startsWith("http://") ||
    clean.startsWith("data:") ||
    clean.startsWith("blob:")
  ) {
    return clean;
  }
  if (clean.startsWith("/images/") || clean.startsWith("/pdfs/")) {
    return clean;
  }
  const apiOrigin = API_BASE_URL.replace(/\/api\/?$/, "");
  if (clean.startsWith("/uploads/")) {
    return `${API_BASE_URL}${clean}`;
  }
  if (clean.startsWith("/api/")) {
    return apiOrigin ? `${apiOrigin}${clean}` : clean;
  }
  return clean.startsWith("/") ? `${apiOrigin}${clean}` : clean;
}

const REQUEST_TIMEOUT_MS = 15000;
const TOKEN_STORAGE_KEY = "mimsy_jwt_token_v1";

export function getStoredToken(): string | null {
  if (typeof window === "undefined") return null;
  try {
    return (
      window.localStorage.getItem(TOKEN_STORAGE_KEY) ||
      window.sessionStorage.getItem(TOKEN_STORAGE_KEY)
    );
  } catch {
    return null;
  }
}

export function setStoredToken(
  token: string | null,
  persist: boolean = true
): void {
  if (typeof window === "undefined") return;
  try {
    if (!token) {
      window.localStorage.removeItem(TOKEN_STORAGE_KEY);
      window.sessionStorage.removeItem(TOKEN_STORAGE_KEY);
      return;
    }
    if (persist) {
      window.localStorage.setItem(TOKEN_STORAGE_KEY, token);
      window.sessionStorage.removeItem(TOKEN_STORAGE_KEY);
    } else {
      window.sessionStorage.setItem(TOKEN_STORAGE_KEY, token);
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
    const response = await fetch(url, {
      ...init,
      signal: controller.signal,
    });
    if (response.status === 401) {
      handleUnauthorizedResponse(init.headers);
    }
    return response;
  } finally {
    clearTimeout(timeoutId);
  }
}

export const SESSION_EXPIRED_EVENT = "mimsy:session-expired";
export const ADMIN_SESSION_EXPIRED_EVENT = "mimsy:admin-session-expired";

/**
 * A 401 on a request that carried a bearer token means that token is expired
 * or revoked. Clear it and notify the app so the UI stops showing a signed-in
 * state that every request will reject.
 */
function handleUnauthorizedResponse(headers: HeadersInit | undefined) {
  if (typeof window === "undefined" || !headers) return;
  const authHeader = new Headers(headers).get("Authorization") || "";
  const sentToken = authHeader.startsWith("Bearer ")
    ? authHeader.slice("Bearer ".length)
    : "";
  if (!sentToken) return;

  try {
    if (sentToken === window.localStorage.getItem(ADMIN_TOKEN_STORAGE_KEY)) {
      window.dispatchEvent(new Event(ADMIN_SESSION_EXPIRED_EVENT));
      return;
    }
  } catch {
    // Storage unavailable
  }
  if (sentToken === getStoredToken()) {
    setStoredToken(null);
    window.dispatchEvent(new Event(SESSION_EXPIRED_EVENT));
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
    email: String(raw.email || ""),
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
  rememberMe?: boolean;
}): Promise<AuthApiResult> {
  try {
    const response = await fetchWithTimeout(
      `${API_BASE_URL}/auth/login`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: input.email, password: input.password }),
      },
      15000
    );

    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      return {
        source: "api",
        error:
          data?.message ||
          `Could not sign in (HTTP ${response.status}).`,
      };
    }

    if (data.token) {
      setStoredToken(data.token, input.rememberMe ?? true);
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

/**
 * Emails a 6-digit password reset code (POST /api/auth/password/forgot).
 * The API answers identically whether or not the email has an account.
 */
export async function requestPasswordResetApi(
  email: string
): Promise<{ ok: boolean; message?: string; error?: string }> {
  try {
    const response = await fetchWithTimeout(
      `${API_BASE_URL}/auth/password/forgot`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim() }),
      },
      20000
    );
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      return { ok: false, error: data?.message || "Could not send a reset code." };
    }
    return { ok: true, message: data?.message };
  } catch {
    return {
      ok: false,
      error: "Unable to reach the MIMSY server. Please check your connection and try again.",
    };
  }
}

/**
 * Verifies the emailed code and sets a new password (POST /api/auth/password/reset).
 * On success the new session token is stored and the user is returned.
 */
export async function resetPasswordApi(input: {
  email: string;
  otp: string;
  newPassword: string;
}): Promise<AuthApiResult> {
  try {
    const response = await fetchWithTimeout(
      `${API_BASE_URL}/auth/password/reset`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: input.email.trim(),
          otp: input.otp.trim(),
          newPassword: input.newPassword,
        }),
      },
      20000
    );
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      return { source: "api", error: data?.message || "Could not reset password." };
    }
    if (data.token) setStoredToken(data.token, true);
    return { source: "api", token: data.token, user: mapUser(data.user || {}) };
  } catch {
    return {
      source: "api",
      error: "Unable to reach the MIMSY server. Please check your connection and try again.",
    };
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
  coverImage?: string;
  galleryImages?: string[];
  beginnerVideoUrl?: string;
  advancedVideoUrl?: string;
  videoUrl?: string;
  hasVideo?: boolean;
  totalRows?: number;
  beginnerPdfUrl?: string;
  advancedPdfUrl?: string;
  beginnerRows?: {
    rowNumber: number;
    title?: string;
    instruction: string;
    stitchCount?: string;
  }[];
  advancedRows?: {
    rowNumber: number;
    title?: string;
    instruction: string;
    stitchCount?: string;
  }[];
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
    hasVideo?: boolean;
    hasPdf?: boolean;
    totalRows: number;
    steps?: {
      rowNumber: number;
      title?: string;
      instruction: string;
      stitchCount?: string;
    }[];
  } | null;
  advancedTier?: {
    priceUSD: number;
    pricePKR: number;
    pdfUrl: string;
    pdfFileName?: string;
    youtubeId: string;
    youtubeUrl?: string;
    hasVideo?: boolean;
    hasPdf?: boolean;
    totalRows: number;
    steps?: {
      rowNumber: number;
      title?: string;
      instruction: string;
      stitchCount?: string;
    }[];
  } | null;
  createdAt?: string;
}

/**
 * Public catalog reads: cached for 5 minutes when rendered on the server (so
 * pattern pages and the sitemap don't wait on a cold API every request), and
 * always fresh in the browser.
 */
function publicCatalogFetchInit(): RequestInit {
  return typeof window === "undefined"
    ? { method: "GET", next: { revalidate: 300 } }
    : { method: "GET", cache: "no-store" };
}

export async function fetchPublicPatternsApi(): Promise<PublicPatternRecord[]> {
  try {
    const res = await fetchWithTimeout(
      `${API_BASE_URL}/patterns/public`,
      publicCatalogFetchInit(),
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
      publicCatalogFetchInit(),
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
  isFree?: boolean;
  priceUSD: number;
  pricePKR: number;
  totalLectures: number;
  totalHours: number;
  pdfCount: number;
  previewYoutubeId?: string;
  previewYoutubeUrl?: string;
  videoUrl?: string;
  pdfGuideUrl?: string;
  pdfUrl?: string;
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
  kind?: "pattern" | "course" | "resource";
  isFree?: boolean;
  priceUsd?: number;
  title: string;
  subtitle: string;
  category: string;
  pdfUrl: string;
  videoUrl?: string;
  pdfFileName: string;
  coverImage?: string;
  thumbnailUrl?: string;
  totalRows: number;
}

/**
 * Where a free starter item's detail lives. Only patterns have a
 * /patterns/[slug] page; courses live on /courses and standalone resources
 * only on /free-resources.
 */
export function getStarterPdfDetailHref(item: PublicStarterPdfRecord): string {
  if (item.kind === "pattern") return `/patterns/${encodeURIComponent(item.slug)}`;
  if (item.kind === "course") return "/courses";
  return "/free-resources";
}

/** Badge text for a free starter item: rows for patterns, lessons for courses. */
export function getStarterPdfSizeLabel(item: PublicStarterPdfRecord): string {
  const count = Number(item.totalRows) || 0;
  if (item.kind === "pattern" && count > 0) {
    return `${count} ${count === 1 ? "Row" : "Rows"}`;
  }
  if (item.kind === "course" && count > 0) {
    return `${count} ${count === 1 ? "Lesson" : "Lessons"}`;
  }
  return "Free PDF";
}

export interface PublicStitchVideoRecord {
  id: string;
  slug: string;
  isFree?: boolean;
  title: string;
  topic: string;
  skillLevel: string;
  durationLabel: string;
  description: string;
  youtubeId: string;
  videoUrl?: string;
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
  ok: boolean;
  source: "api";
  orderId?: string;
  status: "Unlocked" | "Confirmed" | "Pending Verification";
  error?: string;
}

/**
 * Submits a manual payment receipt order to POST /api/orders/upload-receipt (Cloudinary)
 * or POST /api/orders/checkout, always starting in "Pending Verification" for Admin review.
 */
export async function submitCheckout(
  payload: SubmitCheckoutInput
): Promise<SubmitCheckoutResult> {
  const pendingStatus: SubmitCheckoutResult["status"] = "Pending Verification";

  const token = getStoredToken();
  if (!token) {
    return {
      ok: false,
      source: "api",
      status: pendingStatus,
      error: "Please sign in to submit your payment receipt.",
    };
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
      formData.append("paymentMethod", payload.method);
      formData.append("transactionId", payload.receiptRef || "");
      if (payload.item.slot) formData.append("dateStr", payload.item.slot);
      if (payload.item.slotGMT8)
        formData.append("timeSlotGMT8", payload.item.slotGMT8);
      if (payload.item.slotLocal)
        formData.append("timeSlotStudentLocal", payload.item.slotLocal);
      if (payload.item.platform)
        formData.append("platform", payload.item.platform);
      if (payload.item.note) formData.append("topic", payload.item.note);

      response = await fetchWithTimeout(
        `${getUploadApiBaseUrl(payload.receiptFile)}/orders/upload-receipt`,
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

    const json = (await response.json().catch(() => ({}))) as {
      orderId?: string;
      status?: SubmitCheckoutResult["status"];
      message?: string;
    };

    if (!response.ok) {
      return {
        ok: false,
        source: "api",
        status: pendingStatus,
        error:
          json?.message ||
          "Could not submit payment receipt. Please verify your details and try again.",
      };
    }

    return {
      ok: true,
      source: "api",
      orderId: json.orderId,
      status: json.status || pendingStatus,
    };
  } catch {
    return {
      ok: false,
      source: "api",
      status: pendingStatus,
      error: "Unable to connect to the MIMSY server. Please try again.",
    };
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
}): Promise<{ ok: boolean; source: "api"; user?: UserProfile; error?: string }> {
  const token = getStoredToken();
  if (!token) {
    return {
      ok: false,
      source: "api",
      error: "Please sign in again to update your profile.",
    };
  }

  try {
    const response = await fetchWithTimeout(
      `${API_BASE_URL}/dashboard/profile`,
      {
        method: "PATCH",
        headers: buildAuthHeaders(),
        body: JSON.stringify(input),
      }
    );
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      return {
        ok: false,
        source: "api",
        error: data?.message || "Could not update profile.",
      };
    }
    return { ok: true, source: "api", user: mapUser(data.user || {}) };
  } catch {
    return {
      ok: false,
      source: "api",
      error: "Unable to connect to the MIMSY server. Profile was not saved.",
    };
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
  if (!token) {
    return {
      source: "fallback",
      error: "Please sign in to submit your payment receipt.",
    };
  }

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
        `${getUploadApiBaseUrl(payload.receiptFile)}/orders/upload-receipt`,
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

    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      return {
        source: "api",
        error: data?.message || "Could not submit payment screenshot.",
      };
    }

    return { source: "api", order: data.order };
  } catch {
    return {
      source: "fallback",
      error: "Unable to connect to the MIMSY server. Please try again.",
    };
  }
}

/**
 * Tells the backend the student opened a course. Returns firstOpen: true the
 * very first time, which the portal uses to show the welcome screen.
 */
export async function openStudentCourseApi(slug: string): Promise<{
  firstOpen: boolean;
  verifiedPurchase: boolean;
} | null> {
  if (!getStoredToken()) return null;
  try {
    const response = await fetchWithTimeout(
      `${API_BASE_URL}/courses/${encodeURIComponent(slug)}/open`,
      { method: "POST", headers: buildAuthHeaders() }
    );
    if (!response.ok) return null;
    const data = await response.json();
    return {
      firstOpen: Boolean(data.firstOpen),
      verifiedPurchase: Boolean(data.verifiedPurchase),
    };
  } catch {
    return null;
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

export function trackPatternDownloadApi(slug: string): void {
  if (!slug || typeof window === "undefined") return;
  try {
    void fetch(
      `${API_BASE_URL}/patterns/public/${encodeURIComponent(slug)}/track-download`,
      {
        method: "POST",
        keepalive: true,
      }
    ).catch(() => undefined);
  } catch {
    // Non-blocking analytics call
  }
}

export function trackResourceDownloadApi(id: string): void {
  if (!id || typeof window === "undefined") return;
  try {
    void fetch(
      `${API_BASE_URL}/resources/public/${encodeURIComponent(id)}/track-download`,
      {
        method: "POST",
        keepalive: true,
      }
    ).catch(() => undefined);
  } catch {
    // Non-blocking analytics call
  }
}

export async function submitContactInquiryApi(payload: {
  name: string;
  email: string;
  topic: string;
  receiptRef?: string;
  message: string;
}): Promise<{ ok: boolean; message?: string; error?: string }> {
  try {
    const res = await fetchWithTimeout(`${API_BASE_URL}/contact`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      return {
        ok: false,
        error: data?.message || "Could not send message. Please try again.",
      };
    }
    return { ok: true, message: data?.message };
  } catch {
    return {
      ok: false,
      error: "Network error reaching studio support. Please check your connection and try again.",
    };
  }
}

export async function claimFreeItemApi(payload: {
  type: "pattern" | "course";
  slug: string;
  tier?: "beginner" | "advanced";
}): Promise<{
  ok: boolean;
  accessStatus?: string;
  pdfUrl?: string;
  videoUrl?: string;
  error?: string;
}> {
  const token = getStoredToken();
  if (!token) {
    return { ok: false, error: "Sign in to save this free item to your portal library." };
  }

  const endpoint =
    payload.type === "course"
      ? `${API_BASE_URL}/courses/${encodeURIComponent(payload.slug)}/claim-free`
      : `${API_BASE_URL}/patterns/${encodeURIComponent(payload.slug)}/claim-free`;

  try {
    const res = await fetchWithTimeout(endpoint, {
      method: "POST",
      headers: buildAuthHeaders(),
      body: JSON.stringify({ tier: payload.tier || "beginner" }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      return {
        ok: false,
        error: data?.message || "Could not unlock free item.",
      };
    }
    return {
      ok: true,
      accessStatus: data.accessStatus || data.enrollmentStatus || "unlocked",
      pdfUrl: String(data.pdfUrl || ""),
      videoUrl: String(data.videoUrl || ""),
    };
  } catch {
    return { ok: false, error: "Network error while unlocking free item." };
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
        `${getUploadApiBaseUrl(payload.receiptFile)}/orders/upload-receipt`,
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
        `${getUploadApiBaseUrl(payload.receiptFile)}/orders/upload-receipt`,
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
}): Promise<{ ok: boolean; source: "api"; message: string }> {
  const token = getStoredToken();
  if (!token) {
    return {
      ok: false,
      source: "api",
      message: "Please sign in again to update your password.",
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
    // The API revokes older sessions on password change and returns a new token.
    if (typeof data?.token === "string" && data.token) {
      let persist = true;
      try {
        persist = Boolean(window.localStorage.getItem(TOKEN_STORAGE_KEY));
      } catch {
        // Storage unavailable
      }
      setStoredToken(data.token, persist);
    }
    return {
      ok: true,
      source: "api",
      message: data?.message || "Password updated successfully.",
    };
  } catch {
    return {
      ok: false,
      source: "api",
      message: "Unable to connect to the MIMSY server. Password was not updated.",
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
    const res = await fetchWithTimeout(
      `${API_BASE_URL}/admin/auth/login`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input),
      },
      30000
    );

    const rawText = await res.text();
    let data: {
      message?: string;
      error?: string;
      token?: string;
      admin?: {
        id?: string;
        name?: string;
        email?: string;
        avatarUrl?: string;
      };
    } = {};
    try {
      data = rawText ? JSON.parse(rawText) : {};
    } catch {
      data = {};
    }

    if (!res.ok) {
      return {
        ok: false,
        source: "api",
        error:
          data?.message ||
          data?.error ||
          `Administrator login failed (HTTP ${res.status}).`,
      };
    }

    if (!data.token) {
      return {
        ok: false,
        source: "api",
        error: "Administrator login response did not include a session token.",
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
  source: "api";
  admin?: AdminProfile;
  operationalStatus?: AdminOperationalStatus;
}> {
  const token = getStoredAdminToken();
  if (!token) return { ok: false, source: "api" };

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
    return { ok: false, source: "api" };
  }
}

export async function fetchAdminOverviewApi(): Promise<
  { source: "api"; data: AdminOverviewData } | { source: "fallback" }
> {
  const token = getStoredAdminToken();
  if (!token) {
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
): Promise<{ ok: boolean; source: "api"; message?: string }> {
  const token = getStoredAdminToken();
  if (!token) {
    return { ok: false, source: "api", message: "Administrator session required." };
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
    return {
      ok: false,
      source: "api",
      message: "Unable to reach MIMSY server to verify order.",
    };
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
  if (!token) {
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
  source: "api";
  pdfUrl: string;
  pdfPublicId?: string;
  pdfFileName: string;
}> {
  const token = getStoredAdminToken();
  if (!token) {
    return {
      ok: false,
      source: "api",
      pdfUrl: "",
      pdfFileName: payload.fileName,
    };
  }

  try {
    let res: Response;
    if (payload.file) {
      const formData = new FormData();
      formData.append("pdf", payload.file);
      res = await fetchWithTimeout(
        `${getUploadApiBaseUrl(payload.file)}/admin/catalog/upload-pdf`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
          body: formData,
        },
        60000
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
        ok: false,
        source: "api",
        pdfUrl: "",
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
      ok: false,
      source: "api",
      pdfUrl: "",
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
  if (!token) {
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
      `${getUploadApiBaseUrl(payload.file)}/admin/catalog/upload-video`,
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

export async function uploadAdminImageApi(file: File): Promise<{
  ok: boolean;
  url: string;
  publicId?: string;
  fileName: string;
  error?: string;
}> {
  const token = getStoredAdminToken();
  if (!token) {
    return {
      ok: false,
      url: "",
      fileName: file.name,
      error: "Sign in as a live Admin to upload pattern images.",
    };
  }

  try {
    const formData = new FormData();
    formData.append("image", file);
    const res = await fetchWithTimeout(
      `${getUploadApiBaseUrl(file)}/admin/catalog/upload-image`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      },
      45000
    );
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !(data?.url || data?.imageUrl)) {
      return {
        ok: false,
        url: "",
        fileName: file.name,
        error: data?.message || "Could not upload cover image.",
      };
    }
    return {
      ok: true,
      url: String(data.url || data.imageUrl || ""),
      publicId: String(data.publicId || ""),
      fileName: String(data.fileName || file.name),
    };
  } catch {
    return {
      ok: false,
      url: "",
      fileName: file.name,
      error: "Network error while uploading cover image.",
    };
  }
}

export interface UpsertAdminCatalogPayload {
  kind: "pattern" | "course";
  title: string;
  category: string;
  hookSize?: string;
  yarnWeight?: string;
  estimatedTime?: string;
  level?: string;
  thumbnailUrl?: string;
  coverImage?: string;
  galleryImages?: string[];
  beginnerVideoUrl?: string;
  advancedVideoUrl?: string;
  videoUrl?: string;
  beginnerPdfUrl?: string;
  advancedPdfUrl?: string;
  beginnerRows?: AdminCatalogRow[];
  advancedRows?: AdminCatalogRow[];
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
  | { ok: false; source: "api"; error?: string }
> {
  const token = getStoredAdminToken();
  if (!token) {
    return { ok: false, source: "api", error: "Administrator session required." };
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
        source: "api",
        error: data?.message || "Could not save catalog item.",
      };
    }
    return { ok: true, source: "api", item: data.item as AdminCatalogItem };
  } catch {
    return {
      ok: false,
      source: "api",
      error: "Unable to connect to the MIMSY server.",
    };
  }
}

export async function toggleAdminCatalogPublishApi(
  id: string
): Promise<
  | { source: "api"; id: string; isPublished: boolean }
  | { source: "fallback" }
> {
  const token = getStoredAdminToken();
  if (!token) {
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
): Promise<{ ok: boolean; source: "api" }> {
  const token = getStoredAdminToken();
  if (!token) {
    return { ok: false, source: "api" };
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
    return { ok: false, source: "api" };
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
  if (!token) {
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
  | { ok: false; source: "api"; error?: string }
> {
  const token = getStoredAdminToken();
  if (!token) {
    return { ok: false, source: "api", error: "Administrator session required." };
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
    return {
      ok: false,
      source: "api",
      error: "Unable to save live slot settings.",
    };
  }
}

export async function addAdminCustomLiveSlotApi(payload: {
  period: "morning" | "afternoon" | "evening";
  slotLabel: string;
}): Promise<
  | { ok: true; source: "api"; settings: AdminLiveSettings }
  | { ok: false; source: "api" }
> {
  const token = getStoredAdminToken();
  if (!token) {
    return { ok: false, source: "api" };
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
      return { ok: false, source: "api" };
    }
    return {
      ok: true,
      source: "api",
      settings: data.settings as AdminLiveSettings,
    };
  } catch {
    return { ok: false, source: "api" };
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
  | { ok: false; source: "api" }
> {
  const token = getStoredAdminToken();
  if (!token) {
    return { ok: false, source: "api" };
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
      return { ok: false, source: "api" };
    }
    return {
      ok: true,
      source: "api",
      booking: data.booking as AdminLiveBookedSession,
    };
  } catch {
    return { ok: false, source: "api" };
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
  if (!token) {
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
  source: "api";
  pendingManualReceipts?: number;
  error?: string;
}> {
  const token = getStoredAdminToken();
  if (!token) {
    return {
      ok: false,
      source: "api",
      error: "Administrator session required.",
    };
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
    return {
      ok: false,
      source: "api",
      error: "Unable to verify order right now.",
    };
  }
}

export async function fetchAdminOrdersCsvApi(params?: {
  status?: string;
  search?: string;
  range?: string;
}): Promise<{ source: "api"; csvText: string } | { source: "fallback" }> {
  const token = getStoredAdminToken();
  if (!token) {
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
  if (!token) {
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
  source: "api";
  question?: AdminStitchQuestionRecord;
  unansweredQuestionsCount?: number;
}> {
  const token = getStoredAdminToken();
  if (!token) {
    return { ok: false, source: "api" };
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
    return { ok: false, source: "api" };
  }
}

/**
 * Initial value before the live payment details load. Deliberately empty:
 * buyers must only ever see account details the studio has configured.
 * (Earlier builds cached details in localStorage; that cache is removed.)
 */
export function getCachedReceivingAccounts(): PublicReceivingAccountsData {
  if (typeof window !== "undefined") {
    try {
      window.localStorage.removeItem("mimsy_receiving_accounts_v1");
    } catch {
      // Storage unavailable
    }
  }
  return FALLBACK_RECEIVING_ACCOUNTS;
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
      return { source: "fallback", data: FALLBACK_RECEIVING_ACCOUNTS };
    }
    const data = (await res.json()) as PublicReceivingAccountsData;
    if (!data?.receivingAccounts?.bankTransfer) {
      return { source: "fallback", data: FALLBACK_RECEIVING_ACCOUNTS };
    }
    return { source: "api", data };
  } catch {
    return { source: "fallback", data: FALLBACK_RECEIVING_ACCOUNTS };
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
  if (!token) {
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
  const token = getStoredAdminToken();
  if (!token) {
    return {
      ok: false,
      source: "api",
      message: "Administrator session required.",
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
      ok: false,
      source: "api",
      message: "Unable to connect to the MIMSY server. Settings were not saved.",
    };
  }
}

async function postAdminTotp<T>(
  path: "setup" | "confirm" | "disable",
  body: Record<string, string> = {}
): Promise<({ ok: true } & T) | { ok: false; message: string }> {
  const token = getStoredAdminToken();
  if (!token) return { ok: false, message: "Please sign in as an admin again." };
  try {
    const res = await fetchWithTimeout(
      `${API_BASE_URL}/admin/settings/security/totp/${path}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(body),
      }
    );
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      return { ok: false, message: data?.message || "Request failed. Please try again." };
    }
    return { ok: true, ...(data as T) };
  } catch {
    return { ok: false, message: "Unable to connect to the MIMSY server." };
  }
}

export const startAdminTotpSetupApi = () =>
  postAdminTotp<{ secret: string; otpauthUrl: string }>("setup");

export const confirmAdminTotpSetupApi = (code: string) =>
  postAdminTotp<{ message?: string }>("confirm", { code });

export const disableAdminTotpApi = (currentPassword: string, code: string) =>
  postAdminTotp<{ message?: string; adminAccessKey?: string }>("disable", {
    currentPassword,
    code,
  });

export async function updateAdminSecuritySettingsApi(payload: {
  currentPassword?: string;
  newPassword?: string;
  newAccessKey?: string;
}): Promise<{
  ok: boolean;
  source: "api";
  adminAccessKey?: string;
  message?: string;
}> {
  const token = getStoredAdminToken();
  if (!token) {
    return {
      ok: false,
      source: "api",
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
    // Changing the password revokes older admin sessions; keep this one.
    if (typeof data?.token === "string" && data.token) {
      setStoredAdminToken(data.token);
    }
    return {
      ok: true,
      source: "api",
      adminAccessKey: data.adminAccessKey,
      message: data.message,
    };
  } catch {
    return {
      ok: false,
      source: "api",
      message: "Unable to connect to the MIMSY server. Security settings were not updated.",
    };
  }
}
