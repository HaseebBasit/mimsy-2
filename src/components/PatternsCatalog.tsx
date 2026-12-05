"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ChevronRight,
  Download,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Video,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { MediaPlaceholder } from "@/components/MediaPlaceholder";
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

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF6F2] text-[#231915]">
      <Navbar />

      <main id="main-content" tabIndex={-1} className="flex-1 focus:outline-none">
        {/* Page Header & Breadcrumbs */}
        <section className="w-full bg-[#F4E7E0]/60 border-b border-[#EBD7CC]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-10">
            <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-sm">
              <Link
                href="/"
                className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] px-1 font-medium text-[#9E4427] hover:text-[#85381F] transition-colors"
              >
                Home
              </Link>
              <ChevronRight className="w-4 h-4 text-[#6E5E57]" aria-hidden="true" />
              <span className="text-[#5E504A] font-medium">Patterns Catalog</span>
            </nav>

            <h1 className="mt-2 font-serif font-bold text-3xl sm:text-4xl text-[#231915] tracking-tight">
              Crochet Patterns Catalog
            </h1>
            <p className="mt-2 text-[#5E504A] text-base md:text-lg max-w-2xl">
              Browse free and paid crochet patterns for every skill level, from your first coaster
              to textured garments.
            </p>
          </div>
        </section>

        {/* Catalog Body */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-10">
          {/* Search & Sort Bar */}
          <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 mb-8">
            <div className="relative flex-1">
              <Search
                className="w-4 h-4 text-[#5E504A] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setCurrentPage(1);
                }}
                placeholder="Search patterns by name, yarn, or hook size..."
                aria-label="Search patterns by name, yarn, or hook size"
                className="w-full min-h-[44px] bg-white border border-[#E5D8D0] focus:border-[#9E4427] rounded-xl pl-10 pr-4 py-2.5 text-sm text-[#231915] placeholder:text-[#6E5E57] transition-colors"
              />
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {/* Mobile Filter Accordion Toggle (< md) */}
              <button
                type="button"
                onClick={() => setMobileFiltersOpen((prev) => !prev)}
                aria-expanded={mobileFiltersOpen}
                className="md:hidden min-h-[44px] inline-flex items-center gap-2 rounded-xl border border-[#E5D8D0] bg-white px-4 py-2.5 text-sm font-bold text-[#231915] hover:border-[#9E4427] transition-colors"
              >
                <SlidersHorizontal className="w-4 h-4 text-[#9E4427]" aria-hidden="true" />
                Filter Patterns
              </button>

              <div className="flex items-center gap-2 shrink-0 flex-1 md:flex-initial">
                <label
                  htmlFor="sort-patterns"
                  className="text-sm font-medium text-[#5E504A] whitespace-nowrap"
                >
                  Sort by:
                </label>
                <select
                  id="sort-patterns"
                  value={sortBy}
                  onChange={(e) => {
                    setSortBy(e.target.value as SortOption);
                    setCurrentPage(1);
                  }}
                  className="w-full md:w-auto min-h-[44px] bg-white border border-[#E5D8D0] focus:border-[#9E4427] rounded-xl px-3.5 py-2.5 text-sm font-medium text-[#231915]"
                >
                  <option value="Popular">Popular</option>
                  <option value="Newest">Newest</option>
                  <option value="Price: Low to High">Price: Low to High</option>
                  <option value="Free First">Free First</option>
                </select>
              </div>
            </div>
          </div>

          {/* 2-Column Catalog Layout (Left Sidebar 260px + Right Grid) */}
          <div className="grid grid-cols-1 md:grid-cols-[260px_1fr] gap-8 items-start">
            {/* Left Filter Sidebar */}
            <aside
              aria-label="Pattern Filters"
              className={`${
                mobileFiltersOpen ? "block animate-fade-up" : "hidden"
              } md:block bg-white border border-[#EFE4DD] rounded-2xl p-5 shadow-[0_4px_20px_rgba(35,25,21,0.04)] md:sticky md:top-28`}
            >
              <div className="flex items-center justify-between pb-4 border-b border-[#EFE4DD]">
                <h2 className="font-serif font-bold text-lg text-[#231915]">
                  Filter Patterns
                </h2>
                <button
                  type="button"
                  onClick={resetFilters}
                  disabled={!hasActiveFilters}
                  className="inline-flex items-center gap-1.5 min-h-[44px] px-2 text-xs font-bold text-[#9E4427] hover:text-[#85381F] disabled:text-[#6E5E57] disabled:cursor-not-allowed transition-colors"
                >
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                  Reset
                </button>
              </div>

              {/* Skill Level Pill Switcher */}
              <div className="py-5 border-b border-[#EFE4DD]">
                <p className="text-xs font-bold uppercase tracking-wider text-[#5E504A] mb-3">
                  Skill Level
                </p>
                <div
                  role="group"
                  aria-label="Filter by skill level"
                  className="grid grid-cols-1 gap-1.5 bg-[#FAF6F2] border border-[#EFE4DD] rounded-xl p-1"
                >
                  {SKILL_PILLS.map((pill) => {
                    const active = skillLevel === pill;
                    return (
                      <button
                        key={pill}
                        type="button"
                        onClick={() => {
                          setSkillLevel(pill);
                          setCurrentPage(1);
                        }}
                        className={`text-left min-h-[44px] px-3 py-2 rounded-lg text-xs font-bold transition-colors ${
                          active
                            ? "bg-[#9E4427] text-white shadow-sm"
                            : "text-[#5E504A] hover:text-[#231915] hover:bg-white/70"
                        }`}
                      >
                        {pill}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Category Checkboxes */}
              <div className="py-5 border-b border-[#EFE4DD]">
                <p className="text-xs font-bold uppercase tracking-wider text-[#5E504A] mb-3">
                  Category
                </p>
                <div className="space-y-2.5">
                  {PATTERN_CATEGORIES.map((category) => {
                    const checked = selectedCategories.includes(category);
                    return (
                      <label
                        key={category}
                        className="flex items-center justify-between gap-2 text-sm text-[#231915] cursor-pointer group"
                      >
                        <span className="flex items-center gap-2.5 min-w-0">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() =>
                              toggleItem(selectedCategories, category, setSelectedCategories)
                            }
                            className="w-4 h-4 rounded border-[#D5C2B7] text-[#9E4427] focus:ring-[#C86442]"
                          />
                          <span className="truncate group-hover:text-[#9E4427] transition-colors">
                            {category}
                          </span>
                        </span>
                        <span className="text-xs font-medium text-[#5E504A] shrink-0">
                          ({categoryCounts[category]})
                        </span>
                      </label>
                    );
                  })}
                </div>
              </div>

              {/* Price Filter Checkboxes */}
              <div className="py-5 border-b border-[#EFE4DD]">
                <p className="text-xs font-bold uppercase tracking-wider text-[#5E504A] mb-3">
                  Price
                </p>
                <div className="space-y-2.5">
                  {PRICE_FILTERS.map((priceBucket) => {
                    const checked = selectedPrices.includes(priceBucket);
                    return (
                      <label
                        key={priceBucket}
                        className="flex items-center gap-2.5 text-sm text-[#231915] cursor-pointer group"
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() =>
                            toggleItem(selectedPrices, priceBucket, setSelectedPrices)
                          }
                          className="w-4 h-4 rounded border-[#D5C2B7] text-[#9E4427] focus:ring-[#C86442]"
                        />
                        <span className="group-hover:text-[#9E4427] transition-colors">
                          {priceBucket}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </div>

              {/* Format Checkboxes */}
              <div className="pt-5">
                <p className="text-xs font-bold uppercase tracking-wider text-[#5E504A] mb-3">
                  Format
                </p>
                <div className="space-y-2.5">
                  {FORMAT_FILTERS.map((format) => {
                    const checked = selectedFormats.includes(format);
                    return (
                      <label
                        key={format}
                        className="flex items-center gap-2.5 text-sm text-[#231915] cursor-pointer group"
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() =>
                            toggleItem(selectedFormats, format, setSelectedFormats)
                          }
                          className="w-4 h-4 rounded border-[#D5C2B7] text-[#9E4427] focus:ring-[#C86442]"
                        />
                        <span className="group-hover:text-[#9E4427] transition-colors">
                          {format}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </div>
            </aside>

            {/* Right Column: 3-Column Pattern Cards Grid + Pagination */}
            <div>
              {isLoading ? (
                <div className="bg-white border border-[#EFE4DD] rounded-2xl p-10 text-center shadow-card text-sm text-[#5E504A]">
                  Loading Mimsy pattern collection...
                </div>
              ) : patterns.length === 0 ? (
                <div className="bg-white border border-dashed border-[#D5C2B7] rounded-2xl p-10 text-center shadow-card">
                  <h2 className="font-serif font-bold text-2xl text-[#231915]">
                    New patterns are being stitched by Mimsy — check back soon!
                  </h2>
                  <p className="mt-2 text-sm text-[#5E504A] max-w-md mx-auto">
                    As soon as Mimsy publishes Beginner-Friendly or Advanced crochet
                    patterns in the studio catalog, they will appear right here.
                  </p>
                </div>
              ) : paginatedPatterns.length === 0 ? (
                <div className="bg-white border border-[#EFE4DD] rounded-2xl p-10 text-center shadow-card">
                  <h2 className="font-serif font-bold text-2xl text-[#231915]">
                    No patterns match those filters
                  </h2>
                  <p className="mt-2 text-sm text-[#5E504A] max-w-md mx-auto">
                    Try clearing one of your selected filters or searching for another yarn weight
                    or stitch style.
                  </p>
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="mt-5 min-h-[44px] inline-flex items-center gap-2 rounded-lg bg-[#9E4427] hover:bg-[#85381F] text-white font-bold text-sm px-5 py-2.5 transition-colors"
                  >
                    <RotateCcw className="w-4 h-4" aria-hidden="true" />
                    Reset All Filters
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6 items-stretch">
                  {paginatedPatterns.map((pattern, cardIndex) => {
                    const beginnerTier = pattern.tiers.find((t) => t.id === "beginner");
                    const advancedTier = pattern.tiers.find((t) => t.id === "advanced");

                    return (
                      <article
                        key={pattern.slug}
                        className="flex flex-col h-full bg-white border border-[#EFE4DD] rounded-2xl p-4 shadow-[0_4px_20px_rgba(35,25,21,0.04)] transition-all duration-300 ease-out hover:-translate-y-1 hover:shadow-[0_10px_28px_rgba(200,100,66,0.10)]"
                      >
                        <div className="flex-1">
                          {/* Pattern Cover Image */}
                          <Link href={`/patterns/${pattern.slug}`} className="block group">
                            <MediaPlaceholder
                              type="image"
                              src={resolvePatternCoverUrl(
                                pattern.coverImage || pattern.src
                              )}
                              aspectClassName="aspect-[4/3]"
                              label={`${pattern.title} Finished Pattern`}
                              priority={cardIndex < 3}
                              sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 25vw"
                              className="rounded-xl transition-transform duration-200 group-hover:scale-[1.01]"
                            />
                          </Link>

                          {/* Tier / Skill / Video Badges */}
                          <div className="mt-4 flex flex-wrap items-center gap-1.5">
                            {pattern.isDualTier ? (
                              <>
                                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#DCE3D6] text-[#4D5E46]">
                                  Beginner-Friendly
                                </span>
                                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#F7E3DC] text-[#9E4427]">
                                  Advanced
                                </span>
                              </>
                            ) : pattern.skillBadge === "Advanced" ? (
                              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#F7E3DC] text-[#9E4427]">
                                Advanced
                              </span>
                            ) : (
                              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#DCE3D6] text-[#4D5E46]">
                                {pattern.skillBadge}
                              </span>
                            )}
                            {(pattern.hasVideoWalkthrough ||
                              pattern.beginnerVideoUrl ||
                              pattern.advancedVideoUrl ||
                              pattern.format === "Video + PDF") && (
                              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#FAF6F2] border border-[#E5D8D0] text-[#5E504A]">
                                <Video className="w-3 h-3 text-[#9E4427]" aria-hidden="true" />
                                Includes Companion Video Walkthrough
                              </span>
                            )}
                          </div>

                          {/* Title */}
                          <h2 className="mt-1 font-serif font-bold text-lg text-[#231915] leading-snug">
                            <Link
                              href={`/patterns/${pattern.slug}`}
                              className="inline-flex items-center min-h-[44px] py-1 hover:text-[#9E4427] transition-colors"
                            >
                              {pattern.title}
                            </Link>
                          </h2>

                          {/* Tier Pricing Summary */}
                          <div className="mt-2 text-xs text-[#5E504A] space-y-1">
                            {pattern.isDualTier && beginnerTier && advancedTier ? (
                              <>
                                <p>
                                  <span className="font-bold text-[#231915]">
                                    ${beginnerTier.priceUsd}
                                  </span>{" "}
                                  Beginner ({beginnerTier.summary})
                                </p>
                                <p>
                                  <span className="font-bold text-[#231915]">
                                    ${advancedTier.priceUsd}
                                  </span>{" "}
                                  Advanced ({advancedTier.summary})
                                </p>
                              </>
                            ) : (
                              <p>
                                <span className="font-bold text-[#231915]">
                                  {pattern.isFree ? "Free ($0)" : `$${pattern.priceUsd}`}
                                </span>{" "}
                                • {pattern.formatSummary}
                              </p>
                            )}
                          </div>

                          {/* Hook & Rating Row */}
                          <div className="mt-3 pt-3 border-t border-[#EFE4DD] flex items-center justify-between text-xs text-[#5E504A]">
                            <span>{pattern.hookSize}</span>
                            {pattern.makerCount > 0 && (
                              <span className="inline-flex items-center gap-1 font-medium text-[#231915]">
                                <Download
                                  className="w-3.5 h-3.5 text-[#9E4427]"
                                  aria-hidden="true"
                                />
                                {pattern.makerCount.toLocaleString()}{" "}
                                {pattern.makerCount === 1 ? "download" : "downloads"}
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Card CTA */}
                        <div className="mt-auto pt-4">
                          {pattern.isFree ||
                          (pattern.tiers[0]?.priceUsd ?? pattern.priceUsd) === 0 ? (
                            <Link
                              href={`/patterns/${pattern.slug}`}
                              className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl font-bold text-sm px-4 py-2.5 transition-all duration-200 active:scale-[0.98] bg-[#FAF6F2] border border-[#D9C5B9] hover:border-[#9E4427] text-[#231915] hover:text-[#9E4427]"
                            >
                              <Download className="w-4 h-4" aria-hidden="true" />
                              Download Free
                            </Link>
                          ) : (
                            <button
                              type="button"
                              onClick={() => {
                                const defaultTier = pattern.tiers[0];
                                startPaidAction({
                                  type: "pattern",
                                  slug: pattern.slug,
                                  title: pattern.title,
                                  priceUsd: defaultTier
                                    ? defaultTier.priceUsd
                                    : pattern.priceUsd,
                                  pricePkr: defaultTier
                                    ? defaultTier.pricePkr
                                    : pattern.pricePkr,
                                  tier: defaultTier?.id,
                                  tierLabel: defaultTier?.name,
                                });
                              }}
                              className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl font-bold text-sm px-4 py-2.5 transition-all duration-200 active:scale-[0.98] bg-[#9E4427] hover:bg-[#85381F] text-white shadow-sm"
                            >
                              Get Pattern
                            </button>
                          )}
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}

              {/* Bottom Pagination Bar */}
              <div className="mt-10 pt-6 border-t border-[#EFE4DD] flex flex-col sm:flex-row items-center justify-between gap-4">
                <p className="text-sm text-[#5E504A]">
                  Showing <span className="font-bold text-[#231915]">{showingFrom}–{showingTo}</span>{" "}
                  of <span className="font-bold text-[#231915]">{filteredPatterns.length}</span>{" "}
                  patterns
                </p>

                <nav aria-label="Catalog Pagination" className="flex flex-wrap items-center gap-1.5">
                  {Array.from({ length: totalPages }, (_, index) => index + 1).map((page) => {
                    const isActive = page === safePage;
                    return (
                      <button
                        key={page}
                        type="button"
                        onClick={() => setCurrentPage(page)}
                        aria-current={isActive ? "page" : undefined}
                        className={`min-w-[44px] min-h-[44px] px-3 rounded-lg text-sm font-bold transition-colors ${
                          isActive
                            ? "bg-[#9E4427] text-white shadow-sm"
                            : "bg-white border border-[#E5D8D0] text-[#5E504A] hover:border-[#9E4427] hover:text-[#9E4427]"
                        }`}
                      >
                        {page}
                      </button>
                    );
                  })}
                  <button
                    type="button"
                    disabled={safePage >= totalPages}
                    onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                    className="px-4 min-h-[44px] rounded-lg text-sm font-bold bg-white border border-[#E5D8D0] text-[#231915] hover:border-[#9E4427] hover:text-[#9E4427] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    Next
                  </button>
                </nav>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
