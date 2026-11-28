"use client";

import { Suspense, useEffect, useMemo } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, ShoppingBag } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { CheckoutItemPayload, useAuth } from "@/context/AuthContext";
import { getPatternBySlug } from "@/data/patterns";
import {
  COURSES,
  SESSION_PRICE_PKR,
  SESSION_PRICE_USD,
} from "@/data/courses";

function CheckoutContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { user, isHydrated, openCheckout } = useAuth();

  const itemPayload = useMemo<CheckoutItemPayload | null>(() => {
    const type = searchParams.get("type") as "pattern" | "course" | "live" | null;
    const slug = searchParams.get("slug") || "";
    const tierParam = searchParams.get("tier") as "beginner" | "advanced" | null;
    const slotParam = searchParams.get("slot") || undefined;
    const platformParam =
      (searchParams.get("platform") as "Google Meet" | "Zoom" | null) ||
      "Google Meet";

    if (type === "pattern") {
      const pattern = getPatternBySlug(slug);
      if (!pattern) return null;
      const tier =
        pattern.tiers.find((t) => t.id === tierParam) ?? pattern.tiers[0];
      return {
        type: "pattern",
        slug: pattern.slug,
        title: pattern.title,
        priceUsd: tier ? tier.priceUsd : pattern.priceUsd,
        pricePkr: tier ? tier.pricePkr : pattern.pricePkr,
        tier: tier?.id,
        tierLabel: tier?.name,
      };
    }

    if (type === "course") {
      const course = COURSES.find((c) => c.id === slug) ?? COURSES[0];
      return {
        type: "course",
        slug: course.id,
        title: course.title,
        priceUsd: course.priceUsd,
        pricePkr: course.priceUsd * 280,
        tierLabel: course.levelLabel,
      };
    }

    if (type === "live") {
      return {
        type: "live",
        slug: slug || "session-1",
        title: "Live 1-on-1 Mentorship & Stitch Review",
        priceUsd: SESSION_PRICE_USD,
        pricePkr: SESSION_PRICE_PKR,
        slot: slotParam || "Thursday, Dec 17, 2026 • 2:30 PM",
        platform: platformParam,
      };
    }

    return null;
  }, [searchParams]);

  useEffect(() => {
    if (!isHydrated) return;

    if (!user) {
      const qs = searchParams.toString();
      router.replace(qs ? `/login?redirect=/checkout&${qs}` : "/login?redirect=/checkout");
      return;
    }

    if (itemPayload) {
      openCheckout(itemPayload);
    }
  }, [isHydrated, user, itemPayload, openCheckout, router, searchParams]);

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF6F2] text-[#231915]">
      <Navbar />

      <main className="flex-1 max-w-2xl mx-auto w-full px-4 sm:px-6 py-14">
        <Link
          href="/patterns"
          className="inline-flex items-center gap-2 text-sm font-bold text-[#C86442] hover:text-[#B25333]"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          Back to Patterns Catalog
        </Link>

        <div className="mt-6 bg-white border border-[#EFE4DD] rounded-2xl p-6 sm:p-8 shadow-card">
          <h1 className="font-serif font-bold text-2xl sm:text-3xl text-[#231915]">
            {itemPayload ? "Ready to Complete Your Order" : "Your Checkout Cart"}
          </h1>

          {itemPayload ? (
            <div className="mt-5 space-y-5">
              <div className="bg-[#F4E7E0] border border-[#EBD7CC] rounded-xl p-4 flex items-center justify-between gap-4">
                <div>
                  <p className="font-serif font-bold text-lg text-[#231915]">
                    {itemPayload.title}
                  </p>
                  {itemPayload.tierLabel && (
                    <p className="text-xs font-bold text-[#9E472A] mt-0.5">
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
                  <p className="font-bold text-lg text-[#C86442]">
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
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#C86442] hover:bg-[#B25333] text-white font-bold py-3.5 px-6 shadow-sm transition-colors"
              >
                <ShoppingBag className="w-4 h-4" aria-hidden="true" />
                Open Payment Options
              </button>
            </div>
          ) : (
            <div className="mt-4 space-y-4">
              <p className="text-sm text-[#5E504A]">
                Pick a crochet pattern, course, or live 1-on-1 session to check out.
              </p>
              <Link
                href="/patterns"
                className="inline-flex items-center justify-center rounded-lg bg-[#C86442] hover:bg-[#B25333] text-white font-bold text-sm px-5 py-2.5"
              >
                Browse Patterns
              </Link>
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
