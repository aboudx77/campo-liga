"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Check, Search, SlidersHorizontal, X } from "lucide-react";
import { ClubCrest } from "@/components/club-crest";
import { ProductCard } from "@/components/product-card";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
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

function buildQueryString(state: {
  query: string;
  club: string;
  category: Category | "all";
  version: Version | "all";
  size: Size | "all";
  price: PriceFilter;
  inStockOnly: boolean;
  sort: SortKey;
}): string {
  const params = new URLSearchParams();
  if (state.query.trim()) params.set("q", state.query.trim());
  if (state.club !== "all") params.set("club", state.club);
  if (state.category !== "all") params.set("category", state.category);
  if (state.version !== "all") params.set("version", state.version);
  if (state.size !== "all") params.set("size", state.size);
  if (state.price !== "all") params.set("price", state.price);
  if (state.inStockOnly) params.set("stock", "1");
  if (state.sort !== "featured") params.set("sort", state.sort);
  return params.toString();
}

export function ShopBrowser({ locale, products, initialStock }: ShopBrowserProps) {
  const dictionary = getDictionary(locale);
  const searchParams = useSearchParams();

  const initialCategoryParam = searchParams.get("category");
  const initialVersionParam = searchParams.get("version");
  const initialSizeParam = searchParams.get("size");
  const initialPriceParam = searchParams.get("price");
  const initialSortParam = searchParams.get("sort");

  const [query, setQuery] = useState(searchParams.get("q") ?? "");
  const [club, setClub] = useState(searchParams.get("club") ?? "all");
  const [category, setCategory] = useState<Category | "all">(
    isCategory(initialCategoryParam) ? initialCategoryParam : "all",
  );
  const [version, setVersion] = useState<Version | "all">(
    isVersion(initialVersionParam) ? initialVersionParam : "all",
  );
  const [size, setSize] = useState<Size | "all">(isSize(initialSizeParam) ? initialSizeParam : "all");
  const [price, setPrice] = useState<PriceFilter>(
    isPrice(initialPriceParam) ? initialPriceParam : "all",
  );
  const [inStockOnly, setInStockOnly] = useState(searchParams.get("stock") === "1");
  const [sort, setSort] = useState<SortKey>(isSort(initialSortParam) ? initialSortParam : "featured");
  const [railOpen, setRailOpen] = useState(true);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [stock, setStock] = useState<Record<string, number>>(initialStock);

  const lastIncomingRef = useRef(searchParams.toString());
  const lastSyncedRef = useRef(
    buildQueryString({
      query,
      club,
      category,
      version,
      size,
      price,
      inStockOnly,
      sort,
    }),
  );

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
    const incoming = searchParams.toString();
    if (incoming === lastIncomingRef.current) return;
    lastIncomingRef.current = incoming;

    const nextQuery = searchParams.get("q") ?? "";
    const nextClub = searchParams.get("club") ?? "all";
    const categoryParam = searchParams.get("category");
    const versionParam = searchParams.get("version");
    const sizeParam = searchParams.get("size");
    const priceParam = searchParams.get("price");
    const sortParam = searchParams.get("sort");

    const nextCategory: Category | "all" = isCategory(categoryParam) ? categoryParam : "all";
    const nextVersion: Version | "all" = isVersion(versionParam) ? versionParam : "all";
    const nextSize: Size | "all" = isSize(sizeParam) ? sizeParam : "all";
    const nextPrice: PriceFilter = isPrice(priceParam) ? priceParam : "all";
    const nextInStockOnly = searchParams.get("stock") === "1";
    const nextSort: SortKey = isSort(sortParam) ? sortParam : "featured";

    lastSyncedRef.current = buildQueryString({
      query: nextQuery,
      club: nextClub,
      category: nextCategory,
      version: nextVersion,
      size: nextSize,
      price: nextPrice,
      inStockOnly: nextInStockOnly,
      sort: nextSort,
    });

    setQuery(nextQuery);
    setClub(nextClub);
    setCategory(nextCategory);
    setVersion(nextVersion);
    setSize(nextSize);
    setPrice(nextPrice);
    setInStockOnly(nextInStockOnly);
    setSort(nextSort);
  }, [searchParams]);

  useEffect(() => {
    const queryString = buildQueryString({
      query,
      club,
      category,
      version,
      size,
      price,
      inStockOnly,
      sort,
    });
    if (queryString === lastSyncedRef.current) return;
    lastSyncedRef.current = queryString;
    lastIncomingRef.current = queryString;
    const url = `${window.location.pathname}${queryString ? `?${queryString}` : ""}`;
    window.history.replaceState(null, "", url);
  }, [query, club, category, version, size, price, inStockOnly, sort]);

  useEffect(() => {
    if (!filtersOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setFiltersOpen(false);
    };
    document.addEventListener("keydown", onKeyDown);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = "";
    };
  }, [filtersOpen]);

  const availableSizes =
    category === "all" ? [...ADULT_SIZES, ...KIDS_SIZES] : sizesForCategory(category);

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

  const renderFilterControls = (isMobile: boolean) => {
    const searchId = isMobile ? "shop-search-mobile" : "shop-search";
    const priceName = isMobile ? "price-mobile" : "price";

    return (
      <div>
        <div className="pb-4">
          <label htmlFor={searchId} className="sr-only">
            {dictionary.shop.searchPlaceholder}
          </label>
          <div className="flex h-10 items-center gap-2 rounded-[24px] bg-stage px-3.5 focus-within:ring-2 focus-within:ring-ink">
            <Search aria-hidden="true" className="size-4 shrink-0 text-muted" />
            <input
              id={searchId}
              type="text"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={dictionary.shop.searchPlaceholder}
              className="w-full bg-transparent text-sm text-ink placeholder:text-muted focus:outline-none"
              autoComplete="off"
            />
            {query ? (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label={dictionary.common.clear}
                className="grid size-5 shrink-0 place-items-center rounded-full text-muted hover:text-ink"
              >
                <X aria-hidden="true" className="size-3.5" />
              </button>
            ) : null}
          </div>
        </div>

        <FilterGroup id={isMobile ? undefined : "clubs"} label={dictionary.shop.club}>
          <div className="space-y-1">
            <button
              type="button"
              onClick={() => setClub("all")}
              aria-pressed={club === "all"}
              className={cn(
                "flex w-full items-center justify-between gap-2 border-s-2 py-1.5 ps-2.5 text-start text-sm transition-colors",
                club === "all"
                  ? "border-ink font-medium text-ink"
                  : "border-transparent text-muted hover:text-ink",
              )}
            >
              <span>{dictionary.shop.allClubs}</span>
              {club === "all" ? <Check aria-hidden="true" className="size-3.5 shrink-0 text-ink" /> : null}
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
                    "flex w-full items-center justify-between gap-2 border-s-2 py-1.5 ps-2.5 text-start text-sm transition-colors",
                    active
                      ? "border-ink font-medium text-ink"
                      : "border-transparent text-muted hover:text-ink",
                  )}
                >
                  <span className="flex min-w-0 items-center gap-2.5">
                    <ClubCrest club={item} size={20} decorative />
                    <span className="truncate">{item.name[locale]}</span>
                  </span>
                  {active ? <Check aria-hidden="true" className="size-3.5 shrink-0 text-ink" /> : null}
                </button>
              );
            })}
          </div>
        </FilterGroup>

        <FilterGroup label={dictionary.shop.category}>
          <div className="grid grid-cols-2 gap-1.5">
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
          <div className="grid grid-cols-2 gap-1.5">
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
                  name={priceName}
                  value={option.value}
                  checked={price === option.value}
                  onChange={() => setPrice(option.value)}
                  className="size-4 accent-ink"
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
              className="size-4 accent-ink"
            />
            {dictionary.shop.inStockOnly}
          </label>
        </FilterGroup>

        <div className="border-t border-line pt-4">
          <Button variant="secondary" size="sm" className="w-full" onClick={clearFilters}>
            {dictionary.shop.clearFilters}
            {activeCount > 0 ? <span className="tabular">({activeCount})</span> : null}
          </Button>
        </div>
      </div>
    );
  };

  return (
    <div>
      <div className="sticky top-[60px] z-30 bg-canvas nav-inset-hairline">
        <div className="mx-auto flex min-h-14 w-full max-w-[1440px] flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-10">
          <h1 className="text-2xl font-medium text-ink">
            {dictionary.shop.title}{" "}
            <span className="text-muted tabular">({filtered.length})</span>
          </h1>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setRailOpen((open) => !open)}
              aria-expanded={railOpen}
              className="hidden lg:inline-flex items-center gap-2 rounded-full px-3.5 py-2 text-sm font-medium text-ink hover:bg-stage press-tactile"
            >
              <SlidersHorizontal aria-hidden="true" className="size-4" />
              {railOpen ? dictionary.shop.hideFilters : dictionary.shop.showFilters}
            </button>

            <button
              type="button"
              onClick={() => setFiltersOpen(true)}
              aria-expanded={filtersOpen}
              className="lg:hidden inline-flex items-center gap-2 rounded-full border border-line bg-canvas px-4 py-2 text-sm font-medium text-ink press-tactile"
            >
              <SlidersHorizontal aria-hidden="true" className="size-4" />
              {dictionary.shop.filters}
              {activeCount > 0 ? <span className="tabular">({activeCount})</span> : null}
            </button>

            <div className="flex items-center gap-1.5">
              <label htmlFor="shop-sort" className="text-sm text-muted">
                {dictionary.shop.sortBy}
              </label>
              <select
                id="shop-sort"
                value={sort}
                onChange={(event) => setSort(event.target.value as SortKey)}
                className="cursor-pointer rounded-none border-0 bg-transparent py-1.5 text-sm font-medium text-ink focus:outline-none focus:ring-2 focus:ring-ink"
              >
                <option value="featured">{dictionary.shop.sortFeatured}</option>
                <option value="newest">{dictionary.shop.sortNewest}</option>
                <option value="priceAsc">{dictionary.shop.sortPriceAsc}</option>
                <option value="priceDesc">{dictionary.shop.sortPriceDesc}</option>
                <option value="name">{dictionary.shop.sortName}</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      <div className="mx-auto w-full max-w-[1440px] px-4 py-6 sm:px-6 lg:px-10">
        <div className="flex items-start gap-10">
          {railOpen ? (
            <aside className="hidden w-[240px] shrink-0 rounded-none bg-canvas lg:block">
              <div className="sticky top-[128px] max-h-[calc(100vh-144px)] overflow-y-auto pe-2">
                {renderFilterControls(false)}
              </div>
            </aside>
          ) : null}

          <div className="min-w-0 flex-1">
            {activeCount > 0 ? (
              <div className="mb-6 flex flex-wrap items-center gap-2">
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
                    label={
                      price === "under1000" ? dictionary.shop.under1000 : dictionary.shop.over1000
                    }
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
              <div
                className={cn(
                  "grid grid-cols-1 gap-x-3 gap-y-10 sm:grid-cols-2",
                  railOpen ? "lg:grid-cols-3" : "lg:grid-cols-4",
                )}
              >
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
        </div>
      </div>

      {filtersOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={dictionary.shop.filterPanel}
          className="fixed inset-0 z-50 flex flex-col rounded-none bg-canvas lg:hidden"
        >
          <div className="flex items-center justify-between border-b border-line bg-canvas px-6 py-4">
            <h2 className="text-lg font-medium text-ink">{dictionary.shop.filters}</h2>
            <button
              type="button"
              onClick={() => setFiltersOpen(false)}
              aria-label={dictionary.shop.closeFilters}
              className="grid size-10 place-items-center rounded-full hover:bg-stage press-tactile"
            >
              <X aria-hidden="true" className="size-5 text-ink" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-6">{renderFilterControls(true)}</div>

          <div className="border-t border-line bg-canvas px-6 py-4">
            <Button
              variant="primary"
              size="lg"
              className="w-full"
              onClick={() => setFiltersOpen(false)}
            >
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

function FilterGroup({
  id,
  label,
  children,
}: {
  id?: string;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <fieldset id={id} className="border-t border-line py-4">
      <legend className="sr-only">{label}</legend>
      <p className="mb-3 text-sm font-medium text-ink">{label}</p>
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
        "min-h-10 rounded-none border px-2 py-2 text-xs font-medium transition-colors",
        active
          ? "border-ink bg-ink text-white"
          : "border-line bg-canvas text-ink hover:border-ink",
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
        "min-h-10 min-w-10 rounded-none border px-2.5 py-1.5 text-xs font-medium transition-colors",
        active
          ? "border-ink bg-ink text-white"
          : "border-line bg-canvas text-ink hover:border-ink",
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
    <span className="inline-flex items-center gap-1.5 rounded-full bg-ink px-4 py-1.5 text-xs font-medium text-white">
      {label}
      <button
        type="button"
        onClick={onRemove}
        aria-label={`${removeLabel}: ${label}`}
        className="rounded-full p-0.5 text-white/80 transition-colors hover:text-white"
      >
        <X aria-hidden="true" className="size-3" />
      </button>
    </span>
  );
}
