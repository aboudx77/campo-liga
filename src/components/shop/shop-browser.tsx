"use client";

import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { ClubCrest } from "@/components/club-crest";
import { ProductCard } from "@/components/product-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Input, Select } from "@/components/ui/field";
import {
  ADULT_SIZES,
  CATEGORIES,
  KIDS_SIZES,
  VERSIONS,
  sizesForCategory,
  type Category,
  type Product,
  type Size,
  type Version,
} from "@/lib/catalog/types";
import { CLUBS, getClub } from "@/lib/catalog/clubs";
import { categoryLabel, versionLabel } from "@/lib/catalog/labels";
import { getDictionary } from "@/lib/i18n/dictionaries";
import type { Locale } from "@/lib/i18n/config";
import { cn } from "@/lib/utils/cn";

type ShopBrowserProps = {
  locale: Locale;
  products: Product[];
  initialStock: Record<string, number>;
};

type PriceFilter = "all" | "under1000" | "over1000";
type SortKey = "featured" | "newest" | "priceAsc" | "priceDesc" | "name";

const PRICE_THRESHOLD = 100_000;

export function ShopBrowser({ locale, products, initialStock }: ShopBrowserProps) {
  const dictionary = getDictionary(locale);
  const searchParams = useSearchParams();

  const [query, setQuery] = useState(searchParams.get("q") ?? "");
  const [club, setClub] = useState(searchParams.get("club") ?? "all");
  const [category, setCategory] = useState<Category | "all">(
    isCategory(searchParams.get("category")) ? (searchParams.get("category") as Category) : "all",
  );
  const [version, setVersion] = useState<Version | "all">(
    isVersion(searchParams.get("version")) ? (searchParams.get("version") as Version) : "all",
  );
  const [size, setSize] = useState<Size | "all">(
    isSize(searchParams.get("size")) ? (searchParams.get("size") as Size) : "all",
  );
  const [price, setPrice] = useState<PriceFilter>(
    isPrice(searchParams.get("price")) ? (searchParams.get("price") as PriceFilter) : "all",
  );
  const [inStockOnly, setInStockOnly] = useState(searchParams.get("stock") === "1");
  const [sort, setSort] = useState<SortKey>(
    isSort(searchParams.get("sort")) ? (searchParams.get("sort") as SortKey) : "featured",
  );
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [stock, setStock] = useState<Record<string, number>>(initialStock);

  useEffect(() => {
    const skus = products.flatMap((product) => product.variants.map((variant) => variant.sku));
    let active = true;
    fetch("/api/stock", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ skus }),
    })
      .then((response) => (response.ok ? response.json() : null))
      .then((data: { stock?: Record<string, number> } | null) => {
        if (active && data?.stock) setStock((current) => ({ ...current, ...data.stock }));
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, [products]);

  useEffect(() => {
    const params = new URLSearchParams();
    if (query.trim()) params.set("q", query.trim());
    if (club !== "all") params.set("club", club);
    if (category !== "all") params.set("category", category);
    if (version !== "all") params.set("version", version);
    if (size !== "all") params.set("size", size);
    if (price !== "all") params.set("price", price);
    if (inStockOnly) params.set("stock", "1");
    if (sort !== "featured") params.set("sort", sort);
    const queryString = params.toString();
    const url = `${window.location.pathname}${queryString ? `?${queryString}` : ""}`;
    window.history.replaceState(null, "", url);
  }, [query, club, category, version, size, price, inStockOnly, sort]);

  const availableSizes = category === "all" ? [...ADULT_SIZES, ...KIDS_SIZES] : sizesForCategory(category);

  const filtered = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase(locale === "ar" ? "ar" : "tr");

    const matches = products.filter((product) => {
      const clubData = getClub(product.clubSlug);
      if (club !== "all" && product.clubSlug !== club) return false;

      if (normalizedQuery) {
        const haystack = [
          product.name[locale],
          product.name.ar,
          product.name.tr,
          clubData?.name[locale] ?? "",
          clubData?.city[locale] ?? "",
        ]
          .join(" ")
          .toLocaleLowerCase(locale === "ar" ? "ar" : "tr");
        if (!haystack.includes(normalizedQuery)) return false;
      }

      const candidates = product.variants.filter((variant) => {
        if (category !== "all" && variant.category !== category) return false;
        if (version !== "all" && variant.version !== version) return false;
        if (size !== "all" && variant.size !== size) return false;
        const available = stock[variant.sku] ?? variant.stock;
        if (inStockOnly && available <= 0) return false;
        if (price === "under1000" && variant.priceKurus >= PRICE_THRESHOLD) return false;
        if (price === "over1000" && variant.priceKurus < PRICE_THRESHOLD) return false;
        return true;
      });

      return candidates.length > 0;
    });

    const effectivePrice = (product: Product) => {
      const candidates = product.variants.filter((variant) => {
        if (category !== "all" && variant.category !== category) return false;
        if (version !== "all" && variant.version !== version) return false;
        if (size !== "all" && variant.size !== size) return false;
        if (price === "under1000" && variant.priceKurus >= PRICE_THRESHOLD) return false;
        if (price === "over1000" && variant.priceKurus < PRICE_THRESHOLD) return false;
        return true;
      });
      return candidates.reduce(
        (min, variant) => Math.min(min, variant.priceKurus),
        Number.POSITIVE_INFINITY,
      );
    };

    return [...matches].sort((a, b) => {
      switch (sort) {
        case "priceAsc":
          return effectivePrice(a) - effectivePrice(b);
        case "priceDesc":
          return effectivePrice(b) - effectivePrice(a);
        case "name":
          return a.name[locale].localeCompare(b.name[locale], locale === "ar" ? "ar" : "tr");
        case "newest":
          return b.slug.localeCompare(a.slug);
        case "featured":
        default:
          return Number(b.featured) - Number(a.featured) || a.slug.localeCompare(b.slug);
      }
    });
  }, [products, query, locale, club, category, version, size, price, inStockOnly, sort, stock]);

  const clearFilters = () => {
    setQuery("");
    setClub("all");
    setCategory("all");
    setVersion("all");
    setSize("all");
    setPrice("all");
    setInStockOnly(false);
    setSort("featured");
  };

  const activeCount =
    (query.trim() ? 1 : 0) +
    (club !== "all" ? 1 : 0) +
    (category !== "all" ? 1 : 0) +
    (version !== "all" ? 1 : 0) +
    (size !== "all" ? 1 : 0) +
    (price !== "all" ? 1 : 0) +
    (inStockOnly ? 1 : 0);

  const filterControls = (
    <div className="space-y-6">
      <div>
        <label htmlFor="shop-search" className="sr-only">
          {dictionary.shop.searchPlaceholder}
        </label>
        <div className="relative">
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute start-3.5 top-1/2 size-4 -translate-y-1/2 text-muted"
          />
          <Input
            id="shop-search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={dictionary.shop.searchPlaceholder}
            className="ps-10"
            autoComplete="off"
          />
        </div>
      </div>

      <FilterGroup label={dictionary.shop.club}>
        <Select
          aria-label={dictionary.shop.club}
          value={club}
          onChange={(event) => setClub(event.target.value)}
        >
          <option value="all">{dictionary.shop.allClubs}</option>
          {CLUBS.map((item) => (
            <option key={item.slug} value={item.slug}>
              {item.name[locale]}
            </option>
          ))}
        </Select>
      </FilterGroup>

      <FilterGroup label={dictionary.shop.category}>
        <div className="grid grid-cols-2 gap-2">
          <SegmentButton active={category === "all"} onClick={() => setCategory("all")}>
            {dictionary.shop.all}
          </SegmentButton>
          {CATEGORIES.map((item) => (
            <SegmentButton
              key={item}
              active={category === item}
              onClick={() => {
                setCategory(item);
                setSize("all");
              }}
            >
              {categoryLabel(dictionary, item)}
            </SegmentButton>
          ))}
        </div>
      </FilterGroup>

      <FilterGroup label={dictionary.shop.version}>
        <div className="grid grid-cols-2 gap-2">
          <SegmentButton active={version === "all"} onClick={() => setVersion("all")}>
            {dictionary.shop.all}
          </SegmentButton>
          {VERSIONS.map((item) => (
            <SegmentButton key={item} active={version === item} onClick={() => setVersion(item)}>
              {versionLabel(dictionary, item)}
            </SegmentButton>
          ))}
        </div>
      </FilterGroup>

      <FilterGroup label={dictionary.shop.size}>
        <div className="flex flex-wrap gap-1.5">
          <SizeChip active={size === "all"} onClick={() => setSize("all")}>
            {dictionary.shop.all}
          </SizeChip>
          {availableSizes.map((item) => (
            <SizeChip key={item} active={size === item} onClick={() => setSize(item)}>
              {item}
            </SizeChip>
          ))}
        </div>
      </FilterGroup>

      <FilterGroup label={dictionary.shop.price}>
        <div className="space-y-2">
          {(
            [
              { value: "all", label: dictionary.shop.allPrices },
              { value: "under1000", label: dictionary.shop.under1000 },
              { value: "over1000", label: dictionary.shop.over1000 },
            ] as const
          ).map((option) => (
            <label
              key={option.value}
              className="flex cursor-pointer items-center gap-2.5 text-sm text-ink"
            >
              <input
                type="radio"
                name="price"
                value={option.value}
                checked={price === option.value}
                onChange={() => setPrice(option.value)}
                className="size-4 accent-[var(--accent-primary)]"
              />
              {option.label}
            </label>
          ))}
        </div>
      </FilterGroup>

      <FilterGroup label={dictionary.shop.availability}>
        <label className="flex cursor-pointer items-center gap-2.5 text-sm text-ink">
          <input
            type="checkbox"
            checked={inStockOnly}
            onChange={(event) => setInStockOnly(event.target.checked)}
            className="size-4 accent-[var(--accent-primary)]"
          />
          {dictionary.shop.inStockOnly}
        </label>
      </FilterGroup>

      <Button variant="secondary" size="sm" className="w-full" onClick={clearFilters}>
        {dictionary.shop.clearFilters}
        {activeCount > 0 ? <span className="tabular">({activeCount})</span> : null}
      </Button>
    </div>
  );

  return (
    <div className="grid gap-8 lg:grid-cols-[260px_minmax(0,1fr)] lg:gap-12">
      <aside className="hidden lg:block">
        <div className="sticky top-32 rounded-2xl border border-line bg-surface p-5">
          <h2 className="mb-5 text-sm font-semibold text-ink">{dictionary.shop.filters}</h2>
          {filterControls}
        </div>
      </aside>

      <div>
        <div
          id="clubs"
          className="mb-6 flex flex-wrap items-center gap-2 border-b border-line pb-5"
        >
          <button
            type="button"
            onClick={() => setClub("all")}
            aria-pressed={club === "all"}
            className={cn(
              "inline-flex h-10 items-center rounded-full border px-3.5 text-xs font-semibold transition-colors duration-150",
              club === "all"
                ? "border-ink bg-ink text-white"
                : "border-line bg-surface text-ink hover:border-ink/40",
            )}
          >
            {dictionary.shop.allClubs}
          </button>
          {CLUBS.map((item) => {
            const active = club === item.slug;
            return (
              <button
                key={item.slug}
                type="button"
                onClick={() => setClub(active ? "all" : item.slug)}
                aria-pressed={active}
                className={cn(
                  "inline-flex h-10 items-center gap-2 rounded-full border px-3 text-xs font-medium transition-colors duration-150",
                  active
                    ? "border-ink bg-ink text-white"
                    : "border-line bg-surface text-ink hover:border-ink/40",
                )}
              >
                <ClubCrest club={item} size={20} decorative />
                <span>{item.name[locale]}</span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
          <p className="text-sm font-medium text-muted">
            {dictionary.shop.results.replace("{count}", String(filtered.length))}
          </p>
          <div className="flex items-center gap-2">
            <Button
              variant="secondary"
              size="sm"
              className="lg:hidden"
              onClick={() => setFiltersOpen(true)}
              aria-expanded={filtersOpen}
            >
              <SlidersHorizontal aria-hidden="true" className="size-4" />
              {dictionary.shop.filterPanel}
              {activeCount > 0 ? <span className="tabular">({activeCount})</span> : null}
            </Button>
            <label htmlFor="shop-sort" className="text-xs font-medium text-muted">
              {dictionary.shop.sortBy}
            </label>
            <Select
              id="shop-sort"
              value={sort}
              onChange={(event) => setSort(event.target.value as SortKey)}
              className="h-10 w-auto py-0 text-xs"
            >
              <option value="featured">{dictionary.shop.sortFeatured}</option>
              <option value="newest">{dictionary.shop.sortNewest}</option>
              <option value="priceAsc">{dictionary.shop.sortPriceAsc}</option>
              <option value="priceDesc">{dictionary.shop.sortPriceDesc}</option>
              <option value="name">{dictionary.shop.sortName}</option>
            </Select>
          </div>
        </div>

        {activeCount > 0 ? (
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium text-muted">
              {dictionary.shop.activeFilters}
            </span>
            {query.trim() ? (
              <ActiveChip
                label={query.trim()}
                onRemove={() => setQuery("")}
                removeLabel={dictionary.cart.remove}
              />
            ) : null}
            {club !== "all" ? (
              <ActiveChip
                label={getClub(club)?.name[locale] ?? club}
                onRemove={() => setClub("all")}
                removeLabel={dictionary.cart.remove}
              />
            ) : null}
            {category !== "all" ? (
              <ActiveChip
                label={categoryLabel(dictionary, category)}
                onRemove={() => setCategory("all")}
                removeLabel={dictionary.cart.remove}
              />
            ) : null}
            {version !== "all" ? (
              <ActiveChip
                label={versionLabel(dictionary, version)}
                onRemove={() => setVersion("all")}
                removeLabel={dictionary.cart.remove}
              />
            ) : null}
            {size !== "all" ? (
              <ActiveChip
                label={size}
                onRemove={() => setSize("all")}
                removeLabel={dictionary.cart.remove}
              />
            ) : null}
            {price !== "all" ? (
              <ActiveChip
                label={price === "under1000" ? dictionary.shop.under1000 : dictionary.shop.over1000}
                onRemove={() => setPrice("all")}
                removeLabel={dictionary.cart.remove}
              />
            ) : null}
            {inStockOnly ? (
              <ActiveChip
                label={dictionary.shop.inStockOnly}
                onRemove={() => setInStockOnly(false)}
                removeLabel={dictionary.cart.remove}
              />
            ) : null}
          </div>
        ) : null}

        {filtered.length === 0 ? (
          <EmptyState
            className="mt-10"
            icon={<Search aria-hidden="true" className="size-5" />}
            title={dictionary.shop.noResults}
            description={dictionary.shop.noResultsBody}
            action={
              <Button variant="secondary" size="sm" onClick={clearFilters}>
                {dictionary.shop.clearFilters}
              </Button>
            }
          />
        ) : (
          <div className="mt-8 grid gap-x-5 gap-y-10 sm:grid-cols-2 xl:grid-cols-3">
            {filtered.map((product, index) => (
              <ProductCard
                key={product.slug}
                product={product}
                locale={locale}
                dictionary={dictionary}
                stockBySku={stock}
                priority={index < 3}
              />
            ))}
          </div>
        )}
      </div>

      {filtersOpen ? (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-ink/40"
            aria-hidden="true"
            onClick={() => setFiltersOpen(false)}
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-label={dictionary.shop.filterPanel}
            className="absolute inset-x-0 bottom-0 max-h-[85dvh] overflow-y-auto rounded-t-3xl border-t border-line bg-canvas p-5 pb-8"
          >
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-ink">{dictionary.shop.filters}</h2>
              <button
                type="button"
                onClick={() => setFiltersOpen(false)}
                aria-label={dictionary.shop.closeFilters}
                className="grid size-10 place-items-center rounded-full hover:bg-stage"
              >
                <X aria-hidden="true" className="size-5" />
              </button>
            </div>
            {filterControls}
            <Button className="mt-6 w-full" onClick={() => setFiltersOpen(false)}>
              {dictionary.shop.results.replace("{count}", String(filtered.length))}
            </Button>
          </div>
        </div>
      ) : null}
    </div>
  );
}

function isCategory(value: string | null): value is Category {
  return value === "men" || value === "women" || value === "kids";
}

function isVersion(value: string | null): value is Version {
  return value === "fan" || value === "player";
}

function isSize(value: string | null): value is Size {
  return Boolean(value && [...ADULT_SIZES, ...KIDS_SIZES].includes(value as Size));
}

function isPrice(value: string | null): value is PriceFilter {
  return value === "under1000" || value === "over1000";
}

function isSort(value: string | null): value is SortKey {
  return (
    value === "featured" ||
    value === "newest" ||
    value === "priceAsc" ||
    value === "priceDesc" ||
    value === "name"
  );
}

function FilterGroup({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <fieldset>
      <legend className="mb-2.5 text-xs font-semibold text-ink">
        {label}
      </legend>
      {children}
    </fieldset>
  );
}

function SegmentButton({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "min-h-10 rounded-lg border px-2 py-2 text-xs font-semibold transition-colors",
        active
          ? "border-ink bg-ink text-white"
          : "border-line bg-surface text-ink hover:border-ink/40",
      )}
    >
      {children}
    </button>
  );
}

function SizeChip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "min-h-10 min-w-10 rounded-lg border px-2.5 py-1.5 text-[11px] font-semibold transition-colors",
        active
          ? "border-ink bg-ink text-white"
          : "border-line bg-surface text-ink hover:border-ink/40",
      )}
    >
      {children}
    </button>
  );
}

function ActiveChip({
  label,
  onRemove,
  removeLabel,
}: {
  label: string;
  onRemove: () => void;
  removeLabel: string;
}) {
  return (
    <Badge variant="outline" className="gap-1.5 py-1.5">
      {label}
      <button
        type="button"
        onClick={onRemove}
        aria-label={`${removeLabel}: ${label}`}
        className="rounded-full p-0.5 text-muted hover:text-ink"
      >
        <X aria-hidden="true" className="size-3" />
      </button>
    </Badge>
  );
}
