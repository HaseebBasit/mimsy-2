"use client";
/* eslint-disable @next/next/no-img-element */

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Download,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Video,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { Scallop } from "@/components/Scallop";
import { useAuth } from "@/context/AuthContext";
import {
  FORMAT_FILTERS,
  matchesPriceFilter,
  matchesSkillLevel,
  PATTERN_CATEGORIES,
  PatternCategory,
  PatternFormat,
  type PatternItem,
  PRICE_FILTERS,
  PriceRangeFilter,
  SkillLevelFilter,
} from "@/data/patterns";
import { fetchPublicPatternsApi, type PublicPatternRecord } from "@/lib/api";
import { resolvePatternCoverUrl } from "@/lib/patternMedia";
import { mapPublicPatternToPatternItem } from "@/lib/publicCatalog";

type SortOption = "Popular" | "Newest" | "Price: Low to High" | "Free First";

const SKILL_PILLS: SkillLevelFilter[] = ["All", "Beginner-Friendly", "Advanced"];
const PAGE_SIZE = 6;

interface PatternsCatalogProps {
  /** Catalog rendered on the server so the page has real content for crawlers and first paint. */
  initialPatterns: PublicPatternRecord[] | null;
  initialQuery: string;
}

export function PatternsCatalog({ initialPatterns, initialQuery }: PatternsCatalogProps) {
  const { startPaidAction } = useAuth();

  const [patterns, setPatterns] = useState<PatternItem[]>(() =>
    (initialPatterns ?? []).map((p, idx) => mapPublicPatternToPatternItem(p, idx))
  );
  const [isLoading, setIsLoading] = useState(initialPatterns === null);
  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const [sortBy, setSortBy] = useState<SortOption>("Popular");
  const [skillLevel, setSkillLevel] = useState<SkillLevelFilter>("All");
  const [selectedCategories, setSelectedCategories] = useState<PatternCategory[]>([]);
  const [selectedPrices, setSelectedPrices] = useState<PriceRangeFilter[]>([]);
  const [selectedFormats, setSelectedFormats] = useState<PatternFormat[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  useEffect(() => {
    setSearchQuery(initialQuery);
    setCurrentPage(1);
  }, [initialQuery]);

  useEffect(() => {
    // The server already rendered a fresh-enough catalog; only fetch here if it couldn't.
    if (initialPatterns !== null) return;
    let active = true;
    fetchPublicPatternsApi().then((records) => {
      if (!active) return;
      setPatterns(records.map((p, idx) => mapPublicPatternToPatternItem(p, idx)));
      setIsLoading(false);
    });
    return () => {
      active = false;
    };
  }, [initialPatterns]);

  const toggleItem = <T,>(list: T[], value: T, setter: (next: T[]) => void) => {
    setter(list.includes(value) ? list.filter((item) => item !== value) : [...list, value]);
    setCurrentPage(1);
  };

  const resetFilters = () => {
    setSearchQuery("");
    setSortBy("Popular");
    setSkillLevel("All");
    setSelectedCategories([]);
    setSelectedPrices([]);
    setSelectedFormats([]);
    setCurrentPage(1);
  };

  // Live category counts computed against current search/skill/price/format filters
  const categoryCounts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return PATTERN_CATEGORIES.reduce(
      (acc, category) => {
        acc[category] = patterns.filter((pattern) => {
          if (pattern.category !== category) return false;
          if (!matchesSkillLevel(pattern, skillLevel)) return false;
          if (!matchesPriceFilter(pattern, selectedPrices)) return false;
          if (selectedFormats.length > 0 && !selectedFormats.includes(pattern.format)) {
            return false;
          }
          if (query) {
            const haystack = `${pattern.title} ${pattern.yarnInfo} ${pattern.hookSize} ${pattern.category}`.toLowerCase();
            if (!haystack.includes(query)) return false;
          }
          return true;
        }).length;
        return acc;
      },
      {} as Record<PatternCategory, number>
    );
  }, [patterns, searchQuery, skillLevel, selectedPrices, selectedFormats]);

  const filteredPatterns = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    const filtered = patterns.filter((pattern) => {
      if (!matchesSkillLevel(pattern, skillLevel)) return false;
      if (selectedCategories.length > 0 && !selectedCategories.includes(pattern.category)) {
        return false;
      }
      if (!matchesPriceFilter(pattern, selectedPrices)) return false;
      if (selectedFormats.length > 0 && !selectedFormats.includes(pattern.format)) {
        return false;
      }
      if (query) {
        const haystack = `${pattern.title} ${pattern.shortDescription} ${pattern.yarnInfo} ${pattern.hookSize} ${pattern.category}`.toLowerCase();
        if (!haystack.includes(query)) return false;
      }
      return true;
    });

    return [...filtered].sort((a, b) => {
      switch (sortBy) {
        case "Newest":
          return a.newestRank - b.newestRank;
        case "Price: Low to High":
          return a.priceUsd - b.priceUsd;
        case "Free First":
          if (a.isFree !== b.isFree) return a.isFree ? -1 : 1;
          return a.priceUsd - b.priceUsd;
        case "Popular":
        default:
          return a.popularRank - b.popularRank;
      }
    });
  }, [patterns, searchQuery, skillLevel, selectedCategories, selectedPrices, selectedFormats, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filteredPatterns.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * PAGE_SIZE;
  const paginatedPatterns = filteredPatterns.slice(startIndex, startIndex + PAGE_SIZE);

  const showingFrom = filteredPatterns.length === 0 ? 0 : startIndex + 1;
  const showingTo = startIndex + paginatedPatterns.length;

  const hasActiveFilters =
    searchQuery.trim() !== "" ||
    skillLevel !== "All" ||
    selectedCategories.length > 0 ||
    selectedPrices.length > 0 ||
    selectedFormats.length > 0;

  const CAT_IMG: Record<string, string> = { Amigurumi: "/design/rabbit.jpg", Bags: "/design/tote.jpg", Wearables: "/design/cardigan.jpg", Home: "/design/doily.jpg" };
  const money = (usd: number, pkr: number) => (pkr > 0 ? `Rs ${pkr.toLocaleString()}` : `$${usd}`);
  const check = "w-5 h-5 accent-[#B54E30]";
  const legend = "m-0 mb-3 text-[17px] font-semibold";

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#261A17]">
      <Navbar />
      <main id="main-content" tabIndex={-1} className="flex-1 focus:outline-none">
        <section className="relative overflow-hidden bg-[#F8CDB5]">
          <img src="/design/doily-dark.svg" alt="" aria-hidden="true" className="m-spin absolute max-w-none pointer-events-none w-[900px] right-[-380px] top-[-320px] opacity-10" />
          <div className="m-wrap relative pt-16 pb-20 flex flex-col gap-6">
            <h1 className="m-h1 m-reveal max-w-[820px]">Something for tonight, or for all winter</h1>
            <p className="m-lead max-w-[600px]">Free and paid patterns in two tiers. Each one was made and remade before it was published.</p>
            <form role="search" onSubmit={(e) => e.preventDefault()} className="flex flex-wrap gap-3 max-w-[640px]">
              <label htmlFor="pattern-search" className="sr-only">Search patterns</label>
              <div className="relative flex-[1_1_320px]">
                <Search className="w-5 h-5 text-[#6E5B53] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
                <input id="pattern-search" type="search" value={searchQuery} onChange={(e) => { setSearchQuery(e.target.value); setCurrentPage(1); }} placeholder="Try tote, shell stitch or 4 mm" className="w-full min-h-[56px] rounded border border-[#CDB8AC] bg-white pl-12 pr-4 text-base focus:border-[#B54E30] focus-visible:outline-none" />
              </div>
              <button type="submit" className="m-btn m-btn-clay m-btn-lg">Search</button>
            </form>
          </div>
        </section>
        <Scallop top="#F8CDB5" bottom="#FFFFFF" />

        <section className="m-wrap pt-14 pb-20">
          <div className="grid gap-4 mb-12" style={{ gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,220px),1fr))" }}>
            {PATTERN_CATEGORIES.map((category) => {
              const on = selectedCategories.includes(category);
              return (
                <button key={category} type="button" aria-pressed={on} onClick={() => toggleItem(selectedCategories, category, setSelectedCategories)}
                  className={`m-lift flex items-center gap-4 p-3 rounded-lg border-2 text-left text-[18px] font-semibold ${on ? "border-[#B54E30] bg-[#FBF4EE]" : "border-[#EADCD2] bg-white"}`}>
                  <img src={CAT_IMG[category] || "/design/shell.jpg"} alt="" className="w-16 h-16 rounded object-cover" />
                  {category}, {categoryCounts[category]}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap gap-x-10 gap-y-8 items-start">
            <button type="button" onClick={() => setMobileFiltersOpen((v) => !v)} aria-expanded={mobileFiltersOpen} className="md:hidden m-btn m-btn-outline">
              <SlidersHorizontal className="w-4 h-4" aria-hidden="true" />Filters
            </button>
            <aside aria-label="Pattern filters" className={`${mobileFiltersOpen ? "flex" : "hidden"} md:flex flex-col gap-7 flex-[0_1_260px] md:sticky md:top-28`}>
              <fieldset className="border-0 p-0 m-0">
                <legend className={legend}>Skill level</legend>
                <div className="flex flex-col gap-3">
                  {SKILL_PILLS.map((pill) => (
                    <label key={pill} className="flex items-center gap-3 text-base cursor-pointer">
                      <input type="radio" name="skill" className={check} checked={skillLevel === pill} onChange={() => { setSkillLevel(pill); setCurrentPage(1); }} />
                      {pill === "All" ? "Any level" : pill === "Beginner-Friendly" ? "Beginner" : pill}
                    </label>
                  ))}
                </div>
              </fieldset>
              <fieldset className="border-0 p-0 m-0">
                <legend className={legend}>Price</legend>
                <div className="flex flex-col gap-3">
                  {PRICE_FILTERS.map((b) => (
                    <label key={b} className="flex items-center gap-3 text-base cursor-pointer">
                      <input type="checkbox" className={check} checked={selectedPrices.includes(b)} onChange={() => toggleItem(selectedPrices, b, setSelectedPrices)} />{b}
                    </label>
                  ))}
                </div>
              </fieldset>
              <fieldset className="border-0 p-0 m-0">
                <legend className={legend}>Format</legend>
                <div className="flex flex-col gap-3">
                  {FORMAT_FILTERS.map((f) => (
                    <label key={f} className="flex items-center gap-3 text-base cursor-pointer">
                      <input type="checkbox" className={check} checked={selectedFormats.includes(f)} onChange={() => toggleItem(selectedFormats, f, setSelectedFormats)} />{f}
                    </label>
                  ))}
                </div>
              </fieldset>
              <button type="button" onClick={resetFilters} disabled={!hasActiveFilters} className="m-btn m-btn-outline self-start disabled:opacity-50">
                <RotateCcw className="w-4 h-4" aria-hidden="true" />Clear filters
              </button>
            </aside>

            <div className="flex-[1_1_600px] min-w-0">
              <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
                <p className="m-0 text-[17px] font-semibold">{filteredPatterns.length} {filteredPatterns.length === 1 ? "pattern" : "patterns"}</p>
                <label htmlFor="sort-patterns" className="flex items-center gap-3 text-[15px] font-semibold">
                  Sort by
                  <select id="sort-patterns" value={sortBy} onChange={(e) => { setSortBy(e.target.value as SortOption); setCurrentPage(1); }} className="min-h-[44px] rounded border border-[#CDB8AC] bg-white px-3 text-[15px]">
                    <option value="Popular">Most popular</option>
                    <option value="Newest">Newest first</option>
                    <option value="Price: Low to High">Price, low to high</option>
                    <option value="Free First">Free first</option>
                  </select>
                </label>
              </div>

              {isLoading ? (
                <div className="grid gap-6" style={{ gridTemplateColumns: "repeat(auto-fill,minmax(min(100%,260px),1fr))" }} aria-busy="true">
                  {[1, 2, 3].map((n) => (<div key={n} className="h-[420px] rounded-lg bg-[#FBF4EE] animate-pulse" />))}
                </div>
              ) : patterns.length === 0 ? (
                <div className="bg-[#FBF4EE] rounded-[10px] p-12 text-center">
                  <h2 className="m-h3">New patterns are on the hook</h2>
                  <p className="mt-3 mb-0 text-[17px] text-[#6E5B53]">Patterns Mimsy publishes will appear here automatically.</p>
                </div>
              ) : paginatedPatterns.length === 0 ? (
                <div className="bg-[#FBF4EE] rounded-[10px] p-12 text-center flex flex-col items-center gap-4">
                  <h2 className="m-h3">No patterns match those filters</h2>
                  <p className="m-0 text-[17px] text-[#6E5B53]">Clear a filter or try another stitch or hook size.</p>
                  <button type="button" onClick={resetFilters} className="m-btn m-btn-clay">Clear filters</button>
                </div>
              ) : (
                <div className="grid gap-6 m-g2" style={{ gridTemplateColumns: "repeat(auto-fill,minmax(min(100%,260px),1fr))" }}>
                  {paginatedPatterns.map((pattern) => {
                    const first = pattern.tiers[0];
                    const free = pattern.isFree || (first?.priceUsd ?? pattern.priceUsd) === 0;
                    const hasVideo = pattern.hasVideoWalkthrough || pattern.beginnerVideoUrl || pattern.advancedVideoUrl || pattern.format === "Video + PDF";
                    return (
                      <article key={pattern.slug} className="m-lift flex flex-col bg-white rounded-lg overflow-hidden border border-[#EADCD2]">
                        <Link href={`/patterns/${pattern.slug}`} className="relative block">
                          <img src={resolvePatternCoverUrl(pattern.coverImage || pattern.src) || "/design/shell.jpg"} alt={pattern.title} className="block w-full aspect-[4/5] object-cover" />
                          {hasVideo && (<span className="m-tag bg-white absolute left-3 top-3"><Video className="w-4 h-4 text-[#B54E30]" aria-hidden="true" />Companion video</span>)}
                        </Link>
                        <div className="flex flex-col gap-2 p-5 flex-1">
                          <span className="text-[14px] text-[#6E5B53]">{pattern.category}, {pattern.isDualTier ? "two tiers" : pattern.format}</span>
                          <h3 className="m-serif m-0 text-[24px] leading-[1.25]"><Link href={`/patterns/${pattern.slug}`} className="text-[#261A17] no-underline hover:text-[#B54E30]">{pattern.title}</Link></h3>
                          <div className="mt-auto pt-3 flex items-center justify-between gap-3 border-t-2 border-dashed border-[#EADCD2]">
                            <span className={`text-[17px] font-semibold ${free ? "text-[#4E6248]" : ""}`}>{free ? "Free" : money(first?.priceUsd ?? pattern.priceUsd, first?.pricePkr ?? pattern.pricePkr)}</span>
                            {free ? (
                              <Link href={`/patterns/${pattern.slug}`} className="m-btn m-btn-peach m-btn-sm"><Download className="w-4 h-4" aria-hidden="true" />Download free</Link>
                            ) : (
                              <button type="button" className="m-btn m-btn-clay m-btn-sm" onClick={() => startPaidAction({ type: "pattern", slug: pattern.slug, title: pattern.title, priceUsd: first ? first.priceUsd : pattern.priceUsd, pricePkr: first ? first.pricePkr : pattern.pricePkr, tier: first?.id, tierLabel: first?.name })}>Get pattern</button>
                            )}
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}

              {totalPages > 1 && (
                <nav aria-label="Catalog pagination" className="mt-10 flex flex-wrap items-center justify-center gap-2">
                  <span className="mr-3 text-[15px] text-[#6E5B53]">Showing {showingFrom} to {showingTo} of {filteredPatterns.length}</span>
                  {Array.from({ length: totalPages }, (_, n) => n + 1).map((page) => (
                    <button key={page} type="button" onClick={() => setCurrentPage(page)} aria-current={page === safePage ? "page" : undefined}
                      className={`min-w-[44px] min-h-[44px] rounded-full text-[15px] font-semibold border ${page === safePage ? "bg-[#B54E30] border-[#B54E30] text-white" : "bg-white border-[#CDB8AC]"}`}>{page}</button>
                  ))}
                </nav>
              )}
            </div>
          </div>
        </section>

        <Scallop top="#FFFFFF" bottom="#B54E30" />
        <section className="relative overflow-hidden bg-[#B54E30]">
          <img src="/design/doily-peach.svg" alt="" aria-hidden="true" className="m-spin absolute max-w-none pointer-events-none w-[800px] right-[-300px] top-[-260px] opacity-25" />
          <div className="m-wrap relative pt-14 pb-16 flex flex-col gap-5 max-w-[1440px]">
            <h2 className="m-h2 !text-white">Not sure about the level?</h2>
            <p className="m-lead text-white max-w-[560px]">Start with a free pattern. If you enjoy it, you are ready for any Beginner tier.</p>
            <div><Link href="/free-resources" className="m-btn m-btn-peach m-btn-lg">Get a free pattern</Link></div>
          </div>
        </section>
      </main>
      <Footer above="#B54E30" />
    </div>
  );
}
