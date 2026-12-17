"use client";
/* eslint-disable @next/next/no-img-element */

import { Suspense, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { CheckCircle2, Download, PlayCircle, ShoppingBag } from "lucide-react";
import { Scallop } from "@/components/Scallop";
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

  const steps = isFreeItem ? ["Tier", "Download", "Saved"] : ["Tier", "Payment", "Receipt", "Unlocked"];
  const current = isFreeItem ? (freeClaimed ? 3 : 2) : itemPayload ? 2 : 1;

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#261A17]">
      <Navbar />
      <main id="main-content" tabIndex={-1} className="flex-1 focus:outline-none">
        <section className="relative overflow-hidden bg-[#F8CDB5]">
          <img src="/design/doily-dark.svg" alt="" aria-hidden="true" className="m-spin absolute max-w-none pointer-events-none w-[760px] right-[-280px] top-[-320px] opacity-10" />
          <div className="m-wrap relative pt-12 pb-14 flex flex-col gap-6">
            <ol className="m-0 p-0 list-none flex flex-wrap gap-x-6 gap-y-3" aria-label="Checkout steps">
              {steps.map((label, i) => {
                const n = i + 1;
                const done = n < current;
                const on = n === current;
                return (
                  <li key={label} aria-current={on ? "step" : undefined} className="flex items-center gap-3 text-[15px] font-semibold">
                    <span className={`w-9 h-9 rounded-full flex items-center justify-center ${done ? "bg-[#4E6248] text-white" : on ? "bg-[#B54E30] text-white" : "bg-white text-[#6E5B53]"}`}>{done ? <CheckCircle2 className="w-5 h-5" aria-hidden="true" /> : n}</span>
                    {label}
                  </li>
                );
              })}
            </ol>
            <h1 className="m-h1 m-reveal">
              {loadingItem ? "Checkout" : isFreeItem ? itemPayload?.title : itemPayload ? "Checkout" : itemNotFound ? "Item not found" : "Your checkout"}
            </h1>
          </div>
        </section>
        <Scallop top="#F8CDB5" bottom="#FFFFFF" />

        <div className="m-wrap pt-12 pb-20 max-w-[1100px]">
          {loadingItem ? (
            <div className="flex flex-col gap-4 animate-pulse" aria-busy="true">
              <div className="h-28 rounded-lg bg-[#FBF4EE]" />
              <div className="h-14 w-64 rounded-lg bg-[#FBF4EE]" />
            </div>
          ) : itemPayload && isFreeItem ? (
            <div className="flex flex-wrap gap-x-12 gap-y-8 items-start">
              <div className="flex-[1_1_420px] min-w-0 flex flex-col gap-6">
                <span className="m-tag bg-[#E5EDE1] text-[#4E6248] self-start">Free, no receipt needed</span>
                <p className="m-lead text-[#6E5B53] m-0">Download it now. {user ? "A copy is saved to your library as well." : "Sign in to keep a copy in your library."}</p>
                <div className="flex flex-wrap gap-3">
                  {resolvedFreePdfUrl && (
                    <a href={resolvedFreePdfUrl} target="_blank" rel="noopener noreferrer" download={`${itemPayload.slug}.pdf`} className="m-btn m-btn-clay m-btn-lg"><Download className="w-5 h-5" aria-hidden="true" />Download now</a>
                  )}
                  {user ? (
                    <Link href={freePortalHref} className="m-btn m-btn-outline m-btn-lg"><PlayCircle className="w-5 h-5" aria-hidden="true" />{itemPayload.type === "course" ? "Start the course" : "Open my library"}</Link>
                  ) : (
                    <Link href={`/login?redirect=${encodeURIComponent(freePortalHref)}`} className="m-btn m-btn-outline m-btn-lg">Log in to save it</Link>
                  )}
                </div>
                {freeClaimed && (
                  <p className="m-0 flex items-center gap-2 text-[16px] font-semibold text-[#4E6248]" role="status"><CheckCircle2 className="w-5 h-5" aria-hidden="true" />Saved to your library</p>
                )}
              </div>
            </div>
          ) : itemPayload ? (
            <div className="flex flex-wrap gap-x-12 gap-y-8 items-start">
              <div className="flex-[1_1_420px] min-w-0 flex flex-col gap-5">
                <h2 className="m-h3">Send the payment, then upload the receipt</h2>
                <p className="m-0 text-[17px] leading-[1.6] text-[#6E5B53]">Pay by bank transfer, JazzCash or EasyPaisa. The payment window shows the account details and takes your screenshot.</p>
                <div><button type="button" onClick={() => openCheckout(itemPayload)} className="m-btn m-btn-clay m-btn-lg"><ShoppingBag className="w-5 h-5" aria-hidden="true" />Open payment details</button></div>
              </div>
              <aside className="flex-[0_1_380px] min-w-0 bg-[#FBF4EE] rounded-[10px] p-6 flex flex-col gap-4">
                <h2 className="m-serif m-0 text-[24px]">Your order</h2>
                <div className="flex justify-between gap-4 pb-4 border-b-2 border-dashed border-[#EADCD2]">
                  <div>
                    <p className="m-0 text-[17px] font-semibold">{itemPayload.title}</p>
                    {itemPayload.tierLabel && <p className="m-0 mt-1 text-[15px] text-[#6E5B53]">{itemPayload.tierLabel}</p>}
                    {itemPayload.slot && <p className="m-0 mt-1 text-[15px] text-[#6E5B53]">{itemPayload.slot}, {itemPayload.platform}</p>}
                  </div>
                </div>
                <div className="flex justify-between text-[16px]"><span className="text-[#6E5B53]">Total in PKR</span><span className="font-semibold">Rs {itemPayload.pricePkr.toLocaleString()}</span></div>
                <div className="flex justify-between text-[16px]"><span className="text-[#6E5B53]">Total in USD</span><span className="font-semibold">${itemPayload.priceUsd.toFixed(2)}</span></div>
              </aside>
            </div>
          ) : (
            <div className="flex flex-col gap-5 max-w-[620px]">
              <p className="m-lead text-[#6E5B53] m-0">{itemNotFound ? "We could not find that pattern or course. It may have been unpublished." : "Pick a pattern, course or live session to check out."}</p>
              <div className="flex flex-wrap gap-3">
                <Link href="/patterns" className="m-btn m-btn-clay m-btn-lg">Browse patterns</Link>
                <Link href="/courses" className="m-btn m-btn-outline m-btn-lg">Explore courses</Link>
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
        <div className="min-h-screen bg-white flex items-center justify-center text-base text-[#6E5B53]">
          Preparing checkout...
        </div>
      }
    >
      <CheckoutContent />
    </Suspense>
  );
}
