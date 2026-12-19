"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState, useTransition } from "react";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { AGE_GROUPS, COMMON_SIZES } from "@/lib/constants";
import type { Category } from "@/lib/types";
import { cn } from "@/lib/utils";

interface CatalogueFiltersProps {
  categories: Category[];
  initialQuery?: string;
  initialCategory?: string;
  initialAgeGroup?: string;
  initialSize?: string;
  initialSort?: string;
}

export function CatalogueFilters({
  categories,
  initialQuery = "",
  initialCategory = "",
  initialAgeGroup = "",
  initialSize = "",
  initialSort = "newest",
}: CatalogueFiltersProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();
  const [searchValue, setSearchValue] = useState(initialQuery);
  const [showMobileFilters, setShowMobileFilters] = useState(false);

  const hasActiveFilters = Boolean(
    initialQuery || initialCategory || initialAgeGroup || initialSize
  );

  function updateParams(updates: Record<string, string | null>) {
    const params = new URLSearchParams(searchParams.toString());

    for (const [key, value] of Object.entries(updates)) {
      if (value && value.trim().length > 0) {
        params.set(key, value);
      } else {
        params.delete(key);
      }
    }

    const queryString = params.toString();
    startTransition(() => {
      router.push(queryString ? `/collection?${queryString}` : "/collection");
    });
  }

  function handleSearchSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    updateParams({ q: searchValue.trim() || null });
  }

  function handleClearAll() {
    setSearchValue("");
    startTransition(() => {
      router.push("/collection");
    });
  }

  return (
    <div className="space-y-5">
      {/* Search + Sort + Mobile Toggle */}
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <form
          onSubmit={handleSearchSubmit}
          className="relative flex w-full max-w-md items-center"
        >
          <Search className="pointer-events-none absolute left-3.5 h-4 w-4 text-muted" />
          <input
            type="search"
            value={searchValue}
            onChange={(e) => setSearchValue(e.target.value)}
            placeholder="Search dresses, frocks, sets..."
            aria-label="Search products by name"
            className="w-full rounded-full border border-stone bg-white py-2.5 pr-20 pl-10 text-sm text-ink placeholder:text-muted focus:border-champagne focus:outline-none"
          />
          <button
            type="submit"
            disabled={isPending}
            className="absolute right-1.5 rounded-full bg-[#2B2623] px-4 py-1.5 text-xs font-medium text-cream transition-colors hover:bg-[#3F3732]"
          >
            Search
          </button>
        </form>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => setShowMobileFilters((prev) => !prev)}
            className="inline-flex items-center gap-2 rounded-full border border-stone bg-white px-4 py-2 text-xs font-medium text-ink transition-colors hover:bg-sand md:hidden"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            <span>{showMobileFilters ? "Hide Filters" : "Filters"}</span>
          </button>

          <div className="flex items-center gap-2">
            <label
              htmlFor="sort-select"
              className="text-xs font-medium text-taupe"
            >
              Sort by:
            </label>
            <select
              id="sort-select"
              value={initialSort}
              onChange={(e) => updateParams({ sort: e.target.value })}
              className="rounded-full border border-stone bg-white px-4 py-2 text-xs font-medium text-ink focus:border-champagne focus:outline-none"
            >
              <option value="newest">Newest First</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
            </select>
          </div>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={handleClearAll}
              className="inline-flex items-center gap-1 rounded-full border border-stone bg-sand/70 px-3.5 py-2 text-xs font-medium text-ink transition-colors hover:bg-sand"
            >
              <X className="h-3.5 w-3.5" />
              <span>Clear</span>
            </button>
          )}
        </div>
      </div>

      {/* Category pills */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        <button
          type="button"
          onClick={() => updateParams({ category: null })}
          className={cn(
            "shrink-0 rounded-full border px-4 py-1.5 text-xs font-medium transition-colors",
            !initialCategory
              ? "border-[#2B2623] bg-[#2B2623] text-cream"
              : "border-stone bg-white text-taupe hover:border-champagne hover:text-ink"
          )}
        >
          All Styles
        </button>
        {categories.map((category) => {
          const active = initialCategory === category.slug;
          return (
            <button
              key={category.slug}
              type="button"
              onClick={() => updateParams({ category: category.slug })}
              className={cn(
                "shrink-0 rounded-full border px-4 py-1.5 text-xs font-medium transition-colors",
                active
                  ? "border-[#2B2623] bg-[#2B2623] text-cream"
                  : "border-stone bg-white text-taupe hover:border-champagne hover:text-ink"
              )}
            >
              {category.name}
            </button>
          );
        })}
      </div>

      {/* Age group & Size dropdowns */}
      <div
        className={cn(
          "flex-wrap items-center gap-3 rounded-2xl border border-stone/80 bg-white/70 p-4",
          showMobileFilters ? "flex" : "hidden md:flex"
        )}
      >
        <div className="flex items-center gap-2">
          <label htmlFor="age-filter" className="text-xs font-medium text-taupe">
            Age Group
          </label>
          <select
            id="age-filter"
            value={initialAgeGroup}
            onChange={(e) => updateParams({ age: e.target.value || null })}
            className="rounded-full border border-stone bg-cream px-3.5 py-1.5 text-xs text-ink focus:border-champagne focus:outline-none"
          >
            <option value="">All Ages (NB – 17Y)</option>
            {AGE_GROUPS.map((group) => (
              <option key={group} value={group}>
                {group}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-2">
          <label htmlFor="size-filter" className="text-xs font-medium text-taupe">
            Size
          </label>
          <select
            id="size-filter"
            value={initialSize}
            onChange={(e) => updateParams({ size: e.target.value || null })}
            className="rounded-full border border-stone bg-cream px-3.5 py-1.5 text-xs text-ink focus:border-champagne focus:outline-none"
          >
            <option value="">All Sizes</option>
            {COMMON_SIZES.map((size) => (
              <option key={size} value={size}>
                {size}
              </option>
            ))}
          </select>
        </div>

        {isPending && (
          <span className="ml-auto text-xs text-muted">Updating results...</span>
        )}
      </div>
    </div>
  );
}
