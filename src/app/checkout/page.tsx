"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  CheckCircle2,
  Download,
  PlayCircle,
  ShoppingBag,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { CheckoutItemPayload, useAuth } from "@/context/AuthContext";
import {
  claimFreeItemApi,
  fetchLiveAvailability,
  fetchPublicCoursesApi,
  fetchPublicPatternBySlugApi,
  fetchPublicReceivingAccountsApi,
  resolveApiAssetUrl,
} from "@/lib/api";
import { SESSION_PRICE_PKR, SESSION_PRICE_USD } from "@/data/courses";

function formatDefaultUpcomingSlot(): string {
  const nextDay = new Date();
  nextDay.setDate(nextDay.getDate() + 1);
  const label = nextDay.toLocaleDateString("en-US", {
    weekday: "long",
    month: "short",
    day: "numeric",
    year: "numeric",
  });
  return `${label} • 2:30 PM`;
}

function CheckoutContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { user, isHydrated, openCheckout, refreshDashboard } = useAuth();

  const type = searchParams.get("type") as "pattern" | "course" | "live" | null;
  const slug = searchParams.get("slug") || "";
  const tierParam = searchParams.get("tier") as "beginner" | "advanced" | null;
  const slotParam = searchParams.get("slot") || undefined;
  const platformParam =
    (searchParams.get("platform") as "Google Meet" | "Zoom" | null) ||
    "Google Meet";

  const hasValidType =
    type === "pattern" || type === "course" || type === "live";

  const [itemPayload, setItemPayload] = useState<CheckoutItemPayload | null>(
    null
  );
  const [loadingItem, setLoadingItem] = useState<boolean>(hasValidType);
  const [itemNotFound, setItemNotFound] = useState<boolean>(false);
  const [freeClaimed, setFreeClaimed] = useState<boolean>(false);
  const openedKeyRef = useRef<string | null>(null);
  const claimedKeyRef = useRef<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    if (!hasValidType) {
      setItemPayload(null);
      setItemNotFound(false);
      setLoadingItem(false);
      return;
    }

    setLoadingItem(true);
    setItemNotFound(false);

    (async () => {
      const accountsRes = await fetchPublicReceivingAccountsApi();
      const usdToPkrRate = accountsRes.data?.usdToPkrRate || 278;

      if (type === "pattern") {
        if (!slug) {
          if (!cancelled) {
            setItemPayload(null);
            setItemNotFound(true);
            setLoadingItem(false);
          }
          return;
        }
        const pattern = await fetchPublicPatternBySlugApi(slug);
        if (cancelled) return;

        if (!pattern) {
          setItemPayload(null);
          setItemNotFound(true);
          setLoadingItem(false);
          return;
        }

        const chosenTier =
          tierParam === "advanced" && pattern.advancedTier
            ? { id: "advanced" as const, label: "Advanced Tier", data: pattern.advancedTier }
            : pattern.beginnerTier
              ? { id: "beginner" as const, label: "Beginner Tier", data: pattern.beginnerTier }
              : pattern.advancedTier
                ? { id: "advanced" as const, label: "Advanced Tier", data: pattern.advancedTier }
                : null;

        const isPatternFree = Boolean(
          pattern.isFree || (chosenTier?.data.priceUSD ?? pattern.priceUsd) === 0
        );
        const priceUsd = isPatternFree
          ? 0
          : chosenTier?.data.priceUSD ?? pattern.priceUsd;
        const pricePkr = isPatternFree
          ? 0
          : chosenTier?.data.pricePKR ||
            Math.round(priceUsd * usdToPkrRate) ||
            pattern.pricePkr;
        const patternPdfUrl = String(
          chosenTier?.data.pdfUrl ||
            pattern.beginnerPdfUrl ||
            pattern.beginnerTier?.pdfUrl ||
            ""
        ).trim();
        const patternVideoUrl = String(
          (chosenTier?.id === "advanced"
            ? pattern.advancedVideoUrl || pattern.beginnerVideoUrl
            : pattern.beginnerVideoUrl || pattern.advancedVideoUrl) ||
            pattern.videoUrl ||
            ""
        ).trim();

        setItemPayload({
          type: "pattern",
          slug: pattern.slug,
          title: pattern.title,
          priceUsd,
          pricePkr,
          isFree: isPatternFree,
          pdfUrl: isPatternFree ? patternPdfUrl : "",
          videoUrl: isPatternFree ? patternVideoUrl : "",
          tier: chosenTier?.id,
          tierLabel: isPatternFree ? "Free Resource" : chosenTier?.label,
        });
        setLoadingItem(false);
        return;
      }

      if (type === "course") {
        const courses = await fetchPublicCoursesApi();
        if (cancelled) return;

        const matchedCourse = slug
          ? courses.find((c) => c.slug === slug || c.id === slug)
          : courses[0];

        if (!matchedCourse) {
          setItemPayload(null);
          setItemNotFound(true);
          setLoadingItem(false);
          return;
        }

        const isCourseFree = Boolean(
          matchedCourse.isFree || Number(matchedCourse.priceUSD) === 0
        );
        const priceUsd = isCourseFree ? 0 : matchedCourse.priceUSD;
        const pricePkr = isCourseFree
          ? 0
          : matchedCourse.pricePKR || Math.round(priceUsd * usdToPkrRate);

        setItemPayload({
          type: "course",
          slug: matchedCourse.slug || matchedCourse.id,
          title: matchedCourse.title,
          priceUsd,
          pricePkr,
          isFree: isCourseFree,
          pdfUrl: isCourseFree
            ? matchedCourse.pdfUrl || matchedCourse.pdfGuideUrl || ""
            : "",
          videoUrl: isCourseFree
            ? matchedCourse.videoUrl || matchedCourse.previewYoutubeUrl || ""
            : "",
          tierLabel: isCourseFree
            ? "Free Mini-Course"
            : `${matchedCourse.level} Course`,
        });
        setLoadingItem(false);
        return;
      }

      if (type === "live") {
        const availRes = await fetchLiveAvailability();
        if (cancelled) return;

        const priceUsd =
          availRes.source === "api"
            ? availRes.availability.sessionPriceUSD
            : SESSION_PRICE_USD;
        const pricePkr =
          availRes.source === "api"
            ? availRes.availability.sessionPricePKR ||
              Math.round(priceUsd * usdToPkrRate)
            : Math.round(priceUsd * usdToPkrRate) || SESSION_PRICE_PKR;

        setItemPayload({
          type: "live",
          slug: slug || `session-${new Date().toISOString().slice(0, 10)}`,
          title: "Live 1-on-1 Mentorship & Stitch Review",
          priceUsd,
          pricePkr,
          slot: slotParam || formatDefaultUpcomingSlot(),
          platform: platformParam,
        });
        setLoadingItem(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [hasValidType, type, slug, tierParam, slotParam, platformParam]);

  useEffect(() => {
    if (!isHydrated || loadingItem) return;

    const isItemFree = Boolean(
      itemPayload &&
        itemPayload.type !== "live" &&
        (itemPayload.isFree || itemPayload.priceUsd <= 0)
    );

    if (isItemFree && itemPayload) {
      if (user && (itemPayload.type === "pattern" || itemPayload.type === "course")) {
        const claimKey = `${itemPayload.type}:${itemPayload.slug}:${itemPayload.tier || ""}`;
        if (claimedKeyRef.current !== claimKey) {
          claimedKeyRef.current = claimKey;
          void claimFreeItemApi({
            type: itemPayload.type,
            slug: itemPayload.slug,
            tier: itemPayload.tier,
          }).then((res) => {
            if (res.ok) {
              setFreeClaimed(true);
              void refreshDashboard();
            }
          });
        }
      }
      return;
    }

    if (!user) {
      const qs = searchParams.toString();
      router.replace(
        qs ? `/login?redirect=/checkout&${qs}` : "/login?redirect=/checkout"
      );
      return;
    }

    if (itemPayload) {
      const itemKey = `${itemPayload.type}:${itemPayload.slug}:${itemPayload.tier || ""}:${itemPayload.slot || ""}`;
      if (openedKeyRef.current !== itemKey) {
        openedKeyRef.current = itemKey;
        openCheckout(itemPayload);
      }
    }
  }, [
    isHydrated,
    user,
    loadingItem,
    itemPayload,
    openCheckout,
    refreshDashboard,
    router,
    searchParams,
  ]);

  const isFreeItem = Boolean(
    itemPayload &&
      itemPayload.type !== "live" &&
      (itemPayload.isFree || itemPayload.priceUsd <= 0)
  );
  const resolvedFreePdfUrl =
    isFreeItem && itemPayload?.pdfUrl
      ? resolveApiAssetUrl(itemPayload.pdfUrl)
      : "";
  const freePortalHref =
    itemPayload?.type === "course"
      ? `/dashboard/courses/${encodeURIComponent(itemPayload.slug)}`
      : "/dashboard/patterns";

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF6F2] text-[#231915]">
      <Navbar />

      <main
        id="main-content"
        tabIndex={-1}
        className="flex-1 max-w-2xl mx-auto w-full px-4 sm:px-6 py-14"
      >
        <Link
          href="/patterns"
          className="inline-flex items-center gap-2 min-h-[44px] text-sm font-bold text-[#9E4427] hover:text-[#85381F] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          Back to Patterns Catalog
        </Link>

        <div className="mt-6 bg-white border border-[#EFE4DD] rounded-2xl p-6 sm:p-8 shadow-card min-h-[220px]">
          <h1 className="font-serif font-bold text-2xl sm:text-3xl text-[#231915]">
            {loadingItem
              ? "Loading Order Details..."
              : isFreeItem
                ? "Your Free Resource is Ready"
                : itemPayload
                  ? "Ready to Complete Your Order"
                  : itemNotFound
                    ? "Item Not Found"
                    : "Your Checkout Cart"}
          </h1>

          {loadingItem ? (
            <div className="mt-5 space-y-4 animate-pulse" aria-busy="true">
              <div className="h-20 rounded-xl bg-[#F4E7E0]/70" />
              <div className="h-12 rounded-xl bg-[#EFE4DD]" />
            </div>
          ) : itemPayload && isFreeItem ? (
            <div className="mt-5 space-y-5">
              <div className="bg-[#DCE3D6]/55 border border-[#BFD0B4] rounded-xl p-4 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="font-serif font-bold text-lg text-[#231915]">
                    {itemPayload.title}
                  </p>
                  <p className="text-xs font-bold text-[#4D5E46] mt-0.5">
                    {itemPayload.tierLabel || "Free Resource"} • Instant Access Unlocked
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-bold text-lg text-[#4D5E46]">Free ($0.00)</p>
                  <p className="text-xs text-[#5E504A]">No receipt required</p>
                </div>
              </div>

              {freeClaimed && (
                <div className="rounded-xl bg-[#FAF6F2] border border-[#DCE3D6] px-4 py-3 flex items-center gap-2 text-xs sm:text-sm font-medium text-[#4D5E46]">
                  <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                  Saved automatically to your Student Portal library!
                </div>
              )}

              <div className="flex flex-col sm:flex-row gap-3">
                {resolvedFreePdfUrl && (
                  <a
                    href={resolvedFreePdfUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    download={`${itemPayload.slug}.pdf`}
                    className="flex-1 min-h-[48px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#4D5E46] hover:bg-[#3E4C38] text-white font-bold py-3.5 px-6 shadow-sm transition-colors"
                  >
                    <Download className="w-4 h-4" aria-hidden="true" />
                    Download Free Guide
                  </a>
                )}

                {user ? (
                  <Link
                    href={freePortalHref}
                    className="flex-1 min-h-[48px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#9E4427] hover:bg-[#85381F] text-white font-bold py-3.5 px-6 shadow-sm transition-colors"
                  >
                    <PlayCircle className="w-4 h-4" aria-hidden="true" />
                    {itemPayload.type === "course"
                      ? "Start Free Lesson"
                      : "Open Interactive Pattern Reader"}
                  </Link>
                ) : (
                  <Link
                    href={`/login?redirect=${encodeURIComponent(freePortalHref)}`}
                    className="flex-1 min-h-[48px] inline-flex items-center justify-center gap-2 rounded-xl border border-[#D9C5B9] bg-[#FAF6F2] hover:border-[#9E4427] text-[#231915] hover:text-[#9E4427] font-bold py-3.5 px-6 transition-colors"
                  >
                    <PlayCircle className="w-4 h-4" aria-hidden="true" />
                    Sign In to Track Progress in Portal
                  </Link>
                )}
              </div>
            </div>
          ) : itemPayload ? (
            <div className="mt-5 space-y-5">
              <div className="bg-[#F4E7E0] border border-[#EBD7CC] rounded-xl p-4 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="font-serif font-bold text-lg text-[#231915]">
                    {itemPayload.title}
                  </p>
                  {itemPayload.tierLabel && (
                    <p className="text-xs font-bold text-[#9E4427] mt-0.5">
                      {itemPayload.tierLabel}
                    </p>
                  )}
                  {itemPayload.slot && (
                    <p className="text-xs text-[#5E504A] mt-0.5">
                      {itemPayload.slot} • {itemPayload.platform}
                    </p>
                  )}
                </div>
                <div className="text-right">
                  <p className="font-bold text-lg text-[#9E4427]">
                    ${itemPayload.priceUsd.toFixed(2)}
                  </p>
                  <p className="text-xs text-[#5E504A]">
                    PKR {itemPayload.pricePkr.toLocaleString()}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => openCheckout(itemPayload)}
                className="w-full min-h-[48px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#9E4427] hover:bg-[#85381F] text-white font-bold py-3.5 px-6 shadow-sm transition-colors"
              >
                <ShoppingBag className="w-4 h-4" aria-hidden="true" />
                Open Payment Options
              </button>
            </div>
          ) : (
            <div className="mt-4 space-y-4">
              <p className="text-sm text-[#5E504A]">
                {itemNotFound
                  ? "We could not find that pattern or course in the live studio catalog."
                  : "Pick a crochet pattern, course, or live 1-on-1 session to check out."}
              </p>
              <div className="flex flex-wrap gap-3">
                <Link
                  href="/patterns"
                  className="inline-flex items-center justify-center min-h-[44px] rounded-lg bg-[#9E4427] hover:bg-[#85381F] text-white font-bold text-sm px-5 py-2.5 transition-colors"
                >
                  Browse Patterns
                </Link>
                <Link
                  href="/courses"
                  className="inline-flex items-center justify-center min-h-[44px] rounded-lg border border-[#D9C5B9] bg-[#FAF6F2] hover:border-[#9E4427] text-[#231915] hover:text-[#9E4427] font-bold text-sm px-5 py-2.5 transition-colors"
                >
                  Explore Courses
                </Link>
              </div>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}

export default function CheckoutPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#FAF6F2] flex items-center justify-center text-sm text-[#5E504A]">
          Preparing checkout...
        </div>
      }
    >
      <CheckoutContent />
    </Suspense>
  );
}
