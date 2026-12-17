"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  RotateCcw,
  Search,
  SlidersHorizontal,
} from "lucide-react";
import { PageHero } from "@/components/PageHero";
import { PatternCard } from "@/components/PatternCard";
import { Footer } from "@/components/Footer";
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
import { mapPublicPatternToPatternItem } from "@/lib/publicCatalog";

type SortOption = "Popular" | "Newest" | "Price: Low to High" | "Free First";

const SKILL_PILLS: SkillLevelFilter[] = ["All", "Beginner-Friendly", "Advanced"];
const PAGE_SIZE = 8;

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

  const onFilter = (apply: () => void) => {
    apply();
    setCurrentPage(1);
  };
  const selects = [
    {
      id: "f-level", label: "Skill level", value: skillLevel as string,
      options: SKILL_PILLS.map((p) => [p, p === "All" ? "Any level" : p === "Beginner-Friendly" ? "Beginner" : p]),
      onChange: (v: string) => setSkillLevel(v as SkillLevelFilter),
    },
    {
      id: "f-category", label: "Category", value: (selectedCategories[0] as string) ?? "",
      options: [["", "All categories"], ...PATTERN_CATEGORIES.map((x) => [x, `${x} (${categoryCounts[x]})`])],
      onChange: (v: string) => setSelectedCategories(v ? [v as PatternCategory] : []),
    },
    {
      id: "f-price", label: "Price", value: (selectedPrices[0] as string) ?? "",
      options: [["", "Any price"], ...PRICE_FILTERS.map((x) => [x, x])],
      onChange: (v: string) => setSelectedPrices(v ? [v as PriceRangeFilter] : []),
    },
    {
      id: "f-format", label: "Format", value: (selectedFormats[0] as string) ?? "",
      options: [["", "Any format"], ...FORMAT_FILTERS.map((x) => [x, x])],
      onChange: (v: string) => setSelectedFormats(v ? [v as PatternFormat] : []),
    },
    {
      id: "sort-patterns", label: "Sort by", value: sortBy as string,
      options: [["Popular", "Most popular"], ["Newest", "Newest first"], ["Price: Low to High", "Price, low to high"], ["Free First", "Free first"]],
      onChange: (v: string) => setSortBy(v as SortOption),
    },
  ];
  const getPattern = (pattern: PatternItem) => {
    const first = pattern.tiers[0];
    startPaidAction({
      type: "pattern",
      slug: pattern.slug,
      title: pattern.title,
      priceUsd: first ? first.priceUsd : pattern.priceUsd,
      pricePkr: first ? first.pricePkr : pattern.pricePkr,
      tier: first?.id,
      tierLabel: first?.name,
    });
  };
  const gridStyle = { gridTemplateColumns: "repeat(auto-fill,minmax(min(100%,290px),1fr))" };

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#240A12]">
      <main id="main-content" tabIndex={-1} className="flex-1 focus:outline-none">
        <PageHero title={<>{patterns.length > 1 ? `${patterns.length} patterns.` : "Patterns."}<br />Zero gatekeeping.</>} lead="Free and paid, in two tiers. Each one was made and remade before it was published." sticker="tote">
          <form role="search" onSubmit={(e) => e.preventDefault()} className="relative max-w-[560px]">
            <label htmlFor="pattern-search" className="sr-only">Search patterns</label>
            <Search className="w-5 h-5 text-[#6B474F] absolute left-5 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
            <input id="pattern-search" type="search" value={searchQuery} onChange={(e) => onFilter(() => setSearchQuery(e.target.value))} placeholder="Try tote, shell stitch or 4 mm" className="m-field !pl-[52px]" />
          </form>
        </PageHero>

        <section className="m-wrap pt-[clamp(28px,3vw,44px)] pb-[clamp(64px,7vw,100px)]">
          <button type="button" onClick={() => setMobileFiltersOpen((v) => !v)} aria-expanded={mobileFiltersOpen} aria-controls="pattern-filters" className="md:hidden m-btn m-btn-outline w-full mb-4">
            <SlidersHorizontal className="w-4 h-4" aria-hidden="true" />Filter and sort
          </button>
          <div id="pattern-filters" role="group" aria-label="Filter and sort patterns" className={`${mobileFiltersOpen ? "grid" : "hidden"} md:grid grid-cols-2 lg:grid-cols-5 gap-3 mb-8`}>
            {selects.map((s) => (
              <div key={s.id} className="min-w-0">
                <label htmlFor={s.id} className="block mb-[7px] text-[14px] font-bold">{s.label}</label>
                <select id={s.id} value={s.value} onChange={(e) => onFilter(() => s.onChange(e.target.value))} className="w-full min-h-[48px] rounded-[20px] border border-[#D9B5A5] bg-white px-3.5 text-[16px]">
                  {s.options.map(([v, label]) => (<option key={v} value={v}>{label}</option>))}
                </select>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 mb-6 min-h-[48px]">
            <p className="m-0 text-[17px] font-bold" aria-live="polite">Showing {filteredPatterns.length} {filteredPatterns.length === 1 ? "pattern" : "patterns"}</p>
            {hasActiveFilters && <button type="button" onClick={resetFilters} className="m-btn m-btn-sm m-btn-outline"><RotateCcw className="w-4 h-4" aria-hidden="true" />Clear filters</button>}
          </div>

          {isLoading ? (
            <div className="grid gap-6" style={gridStyle} aria-busy="true">
              {[1, 2, 3, 4].map((n) => (<div key={n} className="h-[360px] rounded-[34px] bg-[#FDEDE2] animate-pulse" />))}
            </div>
          ) : patterns.length === 0 ? (
            <div className="bg-[#FDEDE2] rounded-[30px] p-12 text-center">
              <h2 className="m-h3">New patterns are on the hook</h2>
              <p className="mt-3 mb-0 text-[17px] text-[#6B474F]">Patterns Mimsy publishes will appear here automatically.</p>
            </div>
          ) : paginatedPatterns.length === 0 ? (
            <div className="bg-[#FDEDE2] rounded-[30px] p-12 text-center flex flex-col items-center gap-4">
              <h2 className="m-h3">No patterns match those filters</h2>
              <p className="m-0 text-[17px] text-[#6B474F]">Clear a filter or try another stitch or hook size.</p>
              <button type="button" onClick={resetFilters} className="m-btn m-btn-clay">Clear filters</button>
            </div>
          ) : (
            <div className="grid gap-x-6 gap-y-9 m-g2" style={gridStyle}>
              {paginatedPatterns.map((pattern, i) => (<PatternCard key={pattern.slug} pattern={pattern} index={i} onGet={getPattern} />))}
            </div>
          )}

          {totalPages > 1 && (
            <nav aria-label="Catalog pagination" className="mt-12 flex flex-wrap items-center justify-center gap-2">
              <span className="mr-3 text-[15px] text-[#6B474F]">Showing {showingFrom} to {showingTo} of {filteredPatterns.length}</span>
              {Array.from({ length: totalPages }, (_, n) => n + 1).map((page) => (
                <button key={page} type="button" onClick={() => setCurrentPage(page)} aria-current={page === safePage ? "page" : undefined}
                  className={`min-w-[46px] min-h-[46px] rounded-full text-[16px] font-bold border ${page === safePage ? "bg-[#B5132F] border-[#B5132F] text-white" : "bg-white border-[#F2DACD]"}`}>{page}</button>
              ))}
            </nav>
          )}
        </section>

        <section className="m-wrap pb-[clamp(64px,7vw,100px)]">
          <div className="rounded-[40px] bg-[#240A12] px-[clamp(24px,4vw,56px)] py-[clamp(36px,4vw,56px)] flex flex-wrap items-center justify-between gap-6">
            <h2 className="m-h2 !text-[#F8CDB5] max-w-[720px]">Can’t pick? Go by mood.</h2>
            <Link href="/#mood" className="m-btn m-btn-butter m-btn-lg">Set the mood</Link>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
