"use client";

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Check, ChevronDown, ShoppingBag, Truck } from "lucide-react";
import { ClubCrest } from "@/components/club-crest";
import { JerseyImage } from "@/components/jersey-image";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { QuantityStepper } from "@/components/ui/quantity-stepper";
import { RollingNumber } from "@/components/ui/rolling-number";
import { flyToCart } from "@/lib/motion";
import { getClub } from "@/lib/catalog/clubs";
import { categoryLabel, kitLabel, versionLabel } from "@/lib/catalog/labels";
import { getClubProducts } from "@/lib/catalog/products";
import { formatKurus } from "@/lib/business/pricing";
import {
  FREE_SHIPPING_THRESHOLD_KURUS,
  getFreeShippingProgress,
  getFreeShippingRemainingKurus,
} from "@/lib/business/shipping";
import {
  sizesForCategory,
  type Category,
  type Product,
  type Size,
  type Version,
} from "@/lib/catalog/types";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import type { Locale } from "@/lib/i18n/config";
import { cn } from "@/lib/utils/cn";
import { useCartStore } from "@/stores/cart";

type ProductPurchaseProps = {
  product: Product;
  locale: Locale;
  dictionary: Dictionary;
  initialStock: Record<string, number>;
};

const ADULT_CHART: Record<string, { chest: string; length: string }> = {
  S: { chest: "92–96", length: "69" },
  M: { chest: "97–101", length: "71" },
  L: { chest: "102–107", length: "73" },
  XL: { chest: "108–113", length: "75" },
  XXL: { chest: "114–120", length: "77" },
};

const KIDS_CHART: Record<string, { age: string; chest: string; length: string }> = {
  "6-7Y": { age: "6–7", chest: "62–66", length: "44" },
  "8-9Y": { age: "8–9", chest: "67–71", length: "48" },
  "10-11Y": { age: "10–11", chest: "72–77", length: "52" },
  "12-13Y": { age: "12–13", chest: "78–84", length: "56" },
};

export function ProductPurchase({
  product,
  locale,
  dictionary,
  initialStock,
}: ProductPurchaseProps) {
  const router = useRouter();
  const addItem = useCartStore((state) => state.addItem);
  const openCart = useCartStore((state) => state.openCart);
  const club = getClub(product.clubSlug);
  const clubKits = getClubProducts(product.clubSlug);

  const [category, setCategory] = useState<Category>("men");
  const [version, setVersion] = useState<Version>("fan");
  const [size, setSize] = useState<Size | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [stock, setStock] = useState<Record<string, number>>(initialStock);
  const [addedSku, setAddedSku] = useState<string | null>(null);
  const [justAdded, setJustAdded] = useState(false);
  const imageStageRef = useRef<HTMLDivElement>(null);
  const addedTimerRef = useRef<number | undefined>(undefined);

  useEffect(() => {
    return () => window.clearTimeout(addedTimerRef.current);
  }, []);

  useEffect(() => {
    const skus = product.variants.map((variant) => variant.sku);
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
  }, [product]);

  const variantsForSelection = useMemo(
    () =>
      product.variants.filter(
        (variant) => variant.category === category && variant.version === version,
      ),
    [product, category, version],
  );

  const selectedVariant = size
    ? variantsForSelection.find((variant) => variant.size === size) ?? null
    : null;

  const selectedAvailable = selectedVariant
    ? (stock[selectedVariant.sku] ?? selectedVariant.stock)
    : 0;
  const selectionHasStock = variantsForSelection.some(
    (variant) => (stock[variant.sku] ?? variant.stock) > 0,
  );
  const displayAvailable = selectedVariant ? selectedAvailable : selectionHasStock ? 10 : 0;

  const price = selectedVariant?.priceKurus ?? variantsForSelection[0]?.priceKurus ?? 0;
  const lineTotal = price * quantity;
  const remaining = getFreeShippingRemainingKurus(lineTotal);
  const progress = getFreeShippingProgress(lineTotal);
  const activeSku = selectedVariant?.sku ?? variantsForSelection[0]?.sku ?? product.slug;

  const sizes = sizesForCategory(category);

  const cartItem = selectedVariant
    ? {
        sku: selectedVariant.sku,
        productSlug: product.slug,
        clubSlug: product.clubSlug,
        kit: product.kit,
        category,
        version,
        size: selectedVariant.size,
        nameAr: product.name.ar,
        nameTr: product.name.tr,
        image: product.image,
        priceKurus: selectedVariant.priceKurus,
        quantity,
        maxStock: Math.max(1, selectedAvailable),
      }
    : null;

  const handleAdd = (goToCheckout = false) => {
    if (!cartItem || selectedAvailable <= 0) return;
    setAddedSku(cartItem.sku);

    if (goToCheckout) {
      addItem(cartItem, { openDrawer: false });
      router.push(`/${locale}/checkout`);
      return;
    }

    addItem(cartItem, { openDrawer: false });
    setJustAdded(true);
    window.clearTimeout(addedTimerRef.current);
    addedTimerRef.current = window.setTimeout(() => setJustAdded(false), 1400);

    flyToCart({
      sourceEl: imageStageRef.current,
      imageSrc: product.image,
      onLand: () => openCart(),
    });
  };

  return (
    <div className="grid gap-10 lg:grid-cols-[minmax(0,1.08fr)_minmax(0,0.92fr)] lg:gap-16">
      <div>
        <div className="flex flex-col-reverse gap-3 sm:flex-row lg:sticky lg:top-20">
          {clubKits.length > 1 ? (
            <nav
              aria-label={club?.name[locale] ?? product.clubSlug}
              className="flex gap-2 sm:w-20 sm:shrink-0 sm:flex-col"
            >
              {clubKits.map((kit) => {
                const active = kit.slug === product.slug;
                return (
                  <Link
                    key={kit.slug}
                    href={`/${locale}/product/${kit.slug}`}
                    aria-label={kit.name[locale]}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "block aspect-[4/5] w-16 shrink-0 overflow-hidden rounded-none bg-stage transition-colors sm:w-20",
                      active
                        ? "border-2 border-ink"
                        : "border border-transparent hover:border-line",
                    )}
                  >
                    <JerseyImage
                      src={kit.image}
                      alt={kit.name[locale]}
                      clubSlug={kit.clubSlug}
                      sizes="80px"
                    />
                  </Link>
                );
              })}
            </nav>
          ) : null}

          <div ref={imageStageRef} className="flex-1 overflow-hidden rounded-none bg-stage">
            <JerseyImage
              src={product.image}
              alt={product.name[locale]}
              clubSlug={product.clubSlug}
              priority
              sizes="(max-width: 1024px) 100vw, 50vw"
            />
          </div>
        </div>
      </div>

      <div>
        <nav aria-label="breadcrumb" className="flex items-center gap-2 text-sm text-muted">
          <Link href={`/${locale}`} className="transition-colors hover:text-ink">
            {dictionary.product.breadcrumbHome}
          </Link>
          <span aria-hidden="true">/</span>
          <Link href={`/${locale}/shop`} className="transition-colors hover:text-ink">
            {dictionary.product.breadcrumbShop}
          </Link>
          <span aria-hidden="true">/</span>
          <span className="truncate text-ink">{product.name[locale]}</span>
        </nav>

        <div className="mt-4 flex items-center gap-2.5">
          {club ? <ClubCrest club={club} size={24} decorative /> : null}
          <span className="text-sm font-medium text-muted">
            {club?.name[locale] ?? product.clubSlug}
          </span>
          <span aria-hidden="true" className="text-sm text-muted">
            ·
          </span>
          <span className="text-sm text-muted">{kitLabel(dictionary, product.kit)}</span>
        </div>

        <h1 className="mt-2 text-h1 font-medium text-ink">{product.name[locale]}</h1>

        <div className="mt-4">
          <p className="text-2xl font-medium tabular text-ink">{formatKurus(locale, price)}</p>
          <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1">
            <span className="text-xs text-muted">{dictionary.common.taxIncluded}</span>
            <span
              className={cn(
                "text-sm font-medium",
                displayAvailable === 0
                  ? "text-sale"
                  : selectedVariant && selectedAvailable <= 3
                    ? "text-warning"
                    : "text-success",
              )}
            >
              {displayAvailable === 0
                ? dictionary.product.outOfStock
                : selectedVariant && selectedAvailable <= 3
                  ? dictionary.product.lowStock.replace("{count}", String(selectedAvailable))
                  : dictionary.product.available}
            </span>
          </div>
        </div>

        <fieldset className="mt-6">
          <legend className="text-sm font-medium text-ink">
            {dictionary.product.selectCategory}
          </legend>
          <div className="mt-2.5 grid grid-cols-3 gap-2">
            {(["men", "women", "kids"] as const).map((item) => (
              <button
                key={item}
                type="button"
                aria-pressed={category === item}
                onClick={() => {
                  setCategory(item);
                  setSize(null);
                  setQuantity(1);
                  setAddedSku(null);
                }}
                className={cn(
                  "h-12 rounded-none border px-3 text-sm font-medium transition-colors",
                  category === item
                    ? "border-ink bg-ink text-white"
                    : "border-line bg-canvas text-ink hover:border-ink",
                )}
              >
                {categoryLabel(dictionary, item)}
              </button>
            ))}
          </div>
        </fieldset>

        <div className="mt-6">
          <p className="text-sm font-medium text-ink">{dictionary.product.selectVersion}</p>
          <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
            {(["fan", "player"] as const).map((item) => {
              const minPrice = product.variants
                .filter((variant) => variant.category === category && variant.version === item)
                .reduce(
                  (min, variant) => Math.min(min, variant.priceKurus),
                  Number.POSITIVE_INFINITY,
                );
              const active = version === item;
              return (
                <button
                  key={item}
                  type="button"
                  aria-pressed={active}
                  onClick={() => {
                    setVersion(item);
                    setSize(null);
                    setQuantity(1);
                    setAddedSku(null);
                  }}
                  className={cn(
                    "rounded-none border p-4 text-start transition-colors",
                    active
                      ? "border-2 border-ink bg-canvas"
                      : "border-line bg-canvas hover:border-ink",
                  )}
                >
                  <span className="flex items-center justify-between gap-2">
                    <span className="text-sm font-medium text-ink">
                      {versionLabel(dictionary, item)}
                    </span>
                    {active ? <Check aria-hidden="true" className="size-4 text-ink" /> : null}
                  </span>
                  <span className="mt-1.5 block text-xs leading-5 text-muted">
                    {item === "fan"
                      ? dictionary.product.fanDescription
                      : dictionary.product.playerDescription}
                  </span>
                  <span className="mt-2.5 block text-sm font-medium tabular text-ink">
                    {formatKurus(locale, Number.isFinite(minPrice) ? minPrice : price)}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-6">
          <div className="flex items-center justify-between gap-3">
            <p className="text-sm font-medium text-ink">{dictionary.product.selectSize}</p>
            <span className="text-xs text-muted">
              {dictionary.product.fit}:{" "}
              {version === "fan" ? dictionary.product.fitFan : dictionary.product.fitPlayer}
            </span>
          </div>
          <div
            className={cn(
              "mt-2.5 grid gap-2",
              category === "kids" ? "grid-cols-4" : "grid-cols-5",
            )}
          >
            {sizes.map((item) => {
              const variant = variantsForSelection.find((candidate) => candidate.size === item);
              const available = variant ? (stock[variant.sku] ?? variant.stock) : 0;
              const active = size === item;
              return (
                <button
                  key={item}
                  type="button"
                  onClick={() => {
                    setSize(item);
                    setQuantity(1);
                    setAddedSku(null);
                  }}
                  disabled={available <= 0}
                  aria-pressed={active}
                  aria-label={`${item}${available <= 0 ? ` (${dictionary.product.outOfStock})` : ""}`}
                  className={cn(
                    "h-12 rounded-none border px-1 text-sm font-medium transition-colors",
                    active
                      ? "border-ink bg-ink text-white"
                      : "border-line bg-canvas text-ink hover:border-ink",
                    available <= 0 &&
                      "cursor-not-allowed border-line bg-stage text-muted/60 line-through hover:border-line",
                  )}
                >
                  {item}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
          <QuantityStepper
            value={quantity}
            onChange={setQuantity}
            max={Math.max(1, Math.min(10, selectedAvailable))}
            decreaseLabel={locale === "ar" ? "تقليل الكمية" : "Adedi azalt"}
            increaseLabel={locale === "ar" ? "زيادة الكمية" : "Adedi artır"}
          />
          <p className="text-sm text-muted">
            {dictionary.common.total}:{" "}
            <RollingNumber
              value={lineTotal}
              text={formatKurus(locale, lineTotal)}
              className="font-medium text-ink"
            />
          </p>
        </div>

        <div className="mt-4 space-y-2.5">
          <Button
            variant="primary"
            size="lg"
            className="w-full"
            onClick={() => handleAdd(false)}
            disabled={!size || selectedAvailable <= 0}
          >
            <span className="icon-swap" data-swapped={justAdded} aria-hidden="true">
              <ShoppingBag className="icon-swap-current size-4" />
              <Check className="icon-swap-next size-4" />
            </span>
            {size ? dictionary.product.addToCart : dictionary.product.sizeRequired}
          </Button>
          <Button
            variant="secondary"
            size="lg"
            className="w-full"
            onClick={() => handleAdd(true)}
            disabled={!size || selectedAvailable <= 0}
          >
            {dictionary.product.buyNow}
          </Button>
        </div>

        {addedSku ? (
          <div className="mt-3 flex items-center justify-between gap-3 rounded-none border border-success bg-canvas px-4 py-3 text-sm text-success">
            <span className="flex items-center gap-2 font-medium">
              <Check aria-hidden="true" className="size-4 shrink-0" />
              {dictionary.product.addedToCart}
            </span>
            <Link href={`/${locale}/cart`} className="font-medium underline underline-offset-4">
              {dictionary.product.viewCart}
            </Link>
          </div>
        ) : null}

        <div className="mt-5 rounded-none bg-stage p-4">
          <div className="flex items-center justify-between gap-3 text-xs">
            <span
              className={cn(
                "flex items-center gap-2 font-medium",
                remaining === 0 ? "text-success" : "text-ink",
              )}
            >
              <Truck aria-hidden="true" className="size-4 shrink-0" />
              {remaining === 0
                ? dictionary.cart.freeShippingUnlocked
                : dictionary.cart.freeShippingProgress.replace(
                    "{amount}",
                    formatKurus(locale, remaining),
                  )}
            </span>
            <span className="font-medium tabular text-muted">
              {formatKurus(locale, FREE_SHIPPING_THRESHOLD_KURUS)}
            </span>
          </div>
          <Progress
            className="mt-3"
            value={progress}
            label={dictionary.cart.freeShippingProgress.replace("{amount}", "")}
          />
          {version === "fan" && remaining > 0 ? (
            <p className="mt-2.5 text-xs text-muted">{dictionary.product.playerUpgradeHint}</p>
          ) : null}
        </div>

        <div className="mt-8 divide-y divide-line border-y border-line">
          <ProductAccordion title={dictionary.product.sizeChartTitle}>
            <table className="w-full text-start text-xs">
              <thead>
                <tr className="border-b border-line text-muted">
                  <th scope="col" className="pb-2 text-start font-medium">
                    {dictionary.product.sizeChartSize}
                  </th>
                  <th scope="col" className="pb-2 text-start font-medium">
                    {dictionary.product.sizeChartChest}
                  </th>
                  <th scope="col" className="pb-2 text-start font-medium">
                    {category === "kids"
                      ? dictionary.product.sizeChartAge
                      : dictionary.product.sizeChartLength}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-hairline-soft">
                {sizes.map((item) => {
                  const adult = ADULT_CHART[item];
                  const kid = KIDS_CHART[item];
                  return (
                    <tr key={item}>
                      <th scope="row" className="py-2.5 text-start font-medium text-ink">
                        {item}
                      </th>
                      <td className="py-2.5 tabular text-muted">{adult?.chest ?? kid?.chest}</td>
                      <td className="py-2.5 tabular text-muted">
                        {category === "kids" ? kid?.age : adult?.length}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            <p className="mt-3 text-xs leading-5 text-muted">{dictionary.product.sizeChartNote}</p>
          </ProductAccordion>

          <ProductAccordion title={dictionary.product.detailsTitle}>
            <div className="space-y-3 text-sm leading-6 text-muted">
              <p>{dictionary.product.detailsBody}</p>
              <dl className="grid grid-cols-2 gap-3 border-t border-hairline-soft pt-3 text-xs">
                <div>
                  <dt className="text-muted">{dictionary.product.sku}</dt>
                  <dd className="mt-1 tracking-code font-medium text-ink">{activeSku}</dd>
                </div>
                <div>
                  <dt className="text-muted">{dictionary.product.season}</dt>
                  <dd className="mt-1 font-medium tabular text-ink">{product.season}</dd>
                </div>
              </dl>
            </div>
          </ProductAccordion>

          <ProductAccordion title={dictionary.product.shippingTitle}>
            <div className="space-y-2 text-sm leading-6 text-muted">
              <p>{dictionary.product.shippingBody}</p>
              <p>{dictionary.product.returnsBody}</p>
            </div>
          </ProductAccordion>

          <ProductAccordion title={dictionary.product.careTitle}>
            <p className="text-sm leading-6 text-muted">{dictionary.product.careBody}</p>
          </ProductAccordion>
        </div>
      </div>
    </div>
  );
}

function ProductAccordion({ title, children }: { title: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);

  return (
    <div>
      <button
        type="button"
        onClick={() => setOpen((current) => !current)}
        aria-expanded={open}
        className="flex w-full items-center justify-between gap-4 py-5 text-start text-base font-medium text-ink transition-colors duration-150 hover:text-charcoal"
      >
        <span>{title}</span>
        <ChevronDown
          aria-hidden="true"
          className={cn(
            "size-5 shrink-0 text-ink transition-transform duration-200 ease-out",
            open && "rotate-180",
          )}
        />
      </button>
      <div className="expander-grid" data-open={open}>
        <div className="expander-inner">
          <div className="pb-5">{children}</div>
        </div>
      </div>
    </div>
  );
}
