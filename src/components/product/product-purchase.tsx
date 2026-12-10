"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Check, Ruler, ShoppingBag, Truck } from "lucide-react";
import { JerseyImage } from "@/components/jersey-image";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { QuantityStepper } from "@/components/ui/quantity-stepper";
import { categoryLabel, versionLabel } from "@/lib/catalog/labels";
import { formatKurus } from "@/lib/business/pricing";
import {
  FREE_SHIPPING_THRESHOLD_KURUS,
  getFreeShippingProgress,
  getFreeShippingRemainingKurus,
} from "@/lib/business/shipping";
import { sizesForCategory, type Category, type Product, type Size, type Version } from "@/lib/catalog/types";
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

export function ProductPurchase({ product, locale, dictionary, initialStock }: ProductPurchaseProps) {
  const router = useRouter();
  const addItem = useCartStore((state) => state.addItem);

  const [category, setCategory] = useState<Category>("men");
  const [version, setVersion] = useState<Version>("fan");
  const [size, setSize] = useState<Size | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [stock, setStock] = useState<Record<string, number>>(initialStock);
  const [addedSku, setAddedSku] = useState<string | null>(null);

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
    () => product.variants.filter((variant) => variant.category === category && variant.version === version),
    [product, category, version],
  );

  const selectedVariant = size
    ? variantsForSelection.find((variant) => variant.size === size) ?? null
    : null;

  const selectedAvailable = selectedVariant ? (stock[selectedVariant.sku] ?? selectedVariant.stock) : 0;

  const price = selectedVariant?.priceKurus ?? variantsForSelection[0]?.priceKurus ?? 0;
  const lineTotal = price * quantity;
  const remaining = getFreeShippingRemainingKurus(lineTotal);
  const progress = getFreeShippingProgress(lineTotal);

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
    addItem(cartItem);
    setAddedSku(cartItem.sku);
    if (goToCheckout) router.push(`/${locale}/checkout`);
  };

  return (
    <div className="grid gap-10 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:gap-16">
      <div>
        <div className="sticky top-32">
          <div className="relative overflow-hidden rounded-2xl border border-line bg-stage/70">
            <JerseyImage
              src={product.image}
              alt={product.name[locale]}
              clubSlug={product.clubSlug}
              priority
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="aspect-[4/5] rounded-none bg-transparent"
              imageClassName="p-10 sm:p-14"
            />
            <div className="pointer-events-none absolute inset-x-4 top-4 flex items-start justify-between">
              <Badge variant="outline" className="bg-surface/90">
                {dictionary.product.season} {product.season}
              </Badge>
              <Badge variant="accent">{dictionary.product.freeShippingIncluded}</Badge>
            </div>
            <div className="absolute inset-x-4 bottom-4 flex items-center justify-between rounded-xl border border-white/60 bg-surface/85 px-4 py-3 backdrop-blur">
              <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted">
                {dictionary.product.sku}
              </p>
              <p className="tracking-code text-xs font-medium text-ink">
                {selectedVariant?.sku ?? variantsForSelection[0]?.sku ?? "—"}
              </p>
            </div>
          </div>

          <ul className="mt-4 grid grid-cols-3 gap-2">
            {product.variants
              .filter((variant) => variant.category === category && variant.version === version)
              .slice(0, 3)
              .map((variant) => (
                <li key={variant.sku}>
                  <div className="rounded-xl border border-line bg-surface p-2 text-center">
                    <p className="text-[11px] font-medium text-muted">{variant.size}</p>
                    <p className="mt-0.5 text-[11px] font-semibold tabular text-ink">
                      {formatKurus(locale, variant.priceKurus)}
                    </p>
                  </div>
                </li>
              ))}
          </ul>
        </div>
      </div>

      <div>
        <nav aria-label="breadcrumb" className="flex items-center gap-2 text-xs text-muted">
          <Link href={`/${locale}`} className="hover:text-ink">
            {dictionary.product.breadcrumbHome}
          </Link>
          <span aria-hidden="true">/</span>
          <Link href={`/${locale}/shop`} className="hover:text-ink">
            {dictionary.product.breadcrumbShop}
          </Link>
          <span aria-hidden="true">/</span>
          <span className="truncate text-ink">{product.name[locale]}</span>
        </nav>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <Badge variant="muted">{dictionary.common.kits[product.kit]}</Badge>
          <Badge variant="outline">
            {dictionary.product.club}: {product.clubSlug.replace(/-/g, " ")}
          </Badge>
          <Badge variant="outline">2026/27</Badge>
        </div>

        <h1 className="mt-4 text-h1 font-bold tracking-tight text-ink">{product.name[locale]}</h1>
        <p className="mt-3 text-sm leading-7 text-muted">{dictionary.product.chooseVariant}</p>

        <div className="mt-6 flex flex-wrap items-end justify-between gap-4 rounded-2xl border border-line bg-surface p-5">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted">
              {versionLabel(dictionary, version)}
            </p>
            <p className="mt-1 text-3xl font-bold tabular tracking-tight text-ink">
              {formatKurus(locale, price)}
            </p>
            <p className="mt-1 text-[11px] text-muted">{dictionary.common.taxIncluded}</p>
          </div>
          <div className="text-end">
            <p
              className={cn(
                "text-sm font-semibold",
                selectedAvailable === 0
                  ? "text-error"
                  : selectedAvailable <= 3
                    ? "text-warning"
                    : "text-success",
              )}
            >
              {selectedAvailable === 0
                ? dictionary.product.outOfStock
                : selectedAvailable <= 3
                  ? dictionary.product.lowStock.replace("{count}", String(selectedAvailable))
                  : dictionary.product.available}
            </p>
            <p className="mt-1 text-[11px] text-muted">
              {size ? `${dictionary.shop.size}: ${size}` : dictionary.product.selectSize}
            </p>
          </div>
        </div>

        <fieldset className="mt-6">
          <legend className="text-sm font-semibold text-ink">{dictionary.product.selectCategory}</legend>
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
                  "rounded-xl border px-3 py-2.5 text-sm font-semibold transition-colors",
                  category === item
                    ? "border-ink bg-ink text-white"
                    : "border-line bg-surface text-ink hover:border-ink/40",
                )}
              >
                {categoryLabel(dictionary, item)}
              </button>
            ))}
          </div>
        </fieldset>

        <div className="mt-5">
          <p className="text-sm font-semibold text-ink">{dictionary.product.selectVersion}</p>
          <div className="mt-2.5 grid gap-2 sm:grid-cols-2">
            {(["fan", "player"] as const).map((item) => {
              const minPrice = product.variants
                .filter((variant) => variant.category === category && variant.version === item)
                .reduce((min, variant) => Math.min(min, variant.priceKurus), Number.POSITIVE_INFINITY);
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
                    "rounded-xl border p-3.5 text-start transition-colors",
                    active
                      ? "border-accent bg-accent-soft"
                      : "border-line bg-surface hover:border-ink/40",
                  )}
                >
                  <span className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-ink">{versionLabel(dictionary, item)}</span>
                    {active ? <Check aria-hidden="true" className="size-4 text-accent" /> : null}
                  </span>
                  <span className="mt-1 block text-[11px] leading-5 text-muted">
                    {item === "fan" ? dictionary.product.fanDescription : dictionary.product.playerDescription}
                  </span>
                  <span className="mt-2 block font-mono text-xs font-semibold tabular text-ink">
                    {formatKurus(locale, Number.isFinite(minPrice) ? minPrice : price)}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-5">
          <div className="flex items-center justify-between gap-3">
            <p className="text-sm font-semibold text-ink">{dictionary.product.selectSize}</p>
            <span className="text-[11px] font-medium text-muted">
              {dictionary.product.fit}:{" "}
              {version === "fan" ? dictionary.product.fitFan : dictionary.product.fitPlayer}
            </span>
          </div>
          <div className="mt-2.5 grid grid-cols-5 gap-2">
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
                  aria-label={`${item}${available <= 0 ? ` — ${dictionary.product.outOfStock}` : ""}`}
                  className={cn(
                    "relative rounded-lg border px-1 py-2.5 text-xs font-semibold transition-colors",
                    active
                      ? "border-ink bg-ink text-white"
                      : "border-line bg-surface text-ink hover:border-ink/50",
                    available <= 0 && "cursor-not-allowed border-line/60 bg-stage text-muted/60 line-through",
                  )}
                >
                  {item}
                </button>
              );
            })}
          </div>
        </div>

        <details className="mt-4 rounded-xl border border-line bg-surface">
          <summary className="flex cursor-pointer list-none items-center gap-2 px-4 py-3 text-sm font-semibold text-ink">
            <Ruler aria-hidden="true" className="size-4 text-muted" />
            {dictionary.product.sizeChartTitle}
          </summary>
          <div className="border-t border-line px-4 py-4">
            <table className="w-full text-start text-xs">
              <thead>
                <tr className="text-muted">
                  <th scope="col" className="pb-2 text-start font-medium">
                    {dictionary.product.sizeChartSize}
                  </th>
                  <th scope="col" className="pb-2 text-start font-medium">
                    {dictionary.product.sizeChartChest}
                  </th>
                  <th scope="col" className="pb-2 text-start font-medium">
                    {category === "kids" ? dictionary.product.sizeChartAge : dictionary.product.sizeChartLength}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {sizes.map((item) => {
                  const adult = ADULT_CHART[item];
                  const kid = KIDS_CHART[item];
                  return (
                    <tr key={item}>
                      <th scope="row" className="py-2 text-start font-semibold text-ink">
                        {item}
                      </th>
                      <td className="py-2 tabular text-muted">{adult?.chest ?? kid?.chest}</td>
                      <td className="py-2 tabular text-muted">
                        {category === "kids" ? kid?.age : adult?.length}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            <p className="mt-3 text-[11px] leading-5 text-muted">{dictionary.product.sizeChartNote}</p>
          </div>
        </details>

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <QuantityStepper
            value={quantity}
            onChange={setQuantity}
            max={Math.max(1, Math.min(10, selectedAvailable))}
            decreaseLabel={locale === "ar" ? "تقليل الكمية" : "Adedi azalt"}
            increaseLabel={locale === "ar" ? "زيادة الكمية" : "Adedi artır"}
          />
          <p className="text-xs text-muted">
            {dictionary.common.total}:{" "}
            <span className="font-semibold tabular text-ink">{formatKurus(locale, lineTotal)}</span>
          </p>
        </div>

        <div className="mt-4 grid gap-2 sm:grid-cols-[1fr_auto]">
          <Button size="lg" onClick={() => handleAdd(false)} disabled={!size || selectedAvailable <= 0}>
            <ShoppingBag aria-hidden="true" className="size-4" />
            {size ? dictionary.product.addToCart : dictionary.product.sizeRequired}
          </Button>
          <Button
            size="lg"
            variant="dark"
            onClick={() => handleAdd(true)}
            disabled={!size || selectedAvailable <= 0}
          >
            {dictionary.product.buyNow}
          </Button>
        </div>

        {addedSku ? (
          <div className="mt-3 flex items-center justify-between gap-3 rounded-xl border border-success/25 bg-success/5 px-4 py-3 text-xs font-medium text-success">
            <span className="flex items-center gap-2">
              <Check aria-hidden="true" className="size-4" />
              {dictionary.product.addedToCart}
            </span>
            <Link href={`/${locale}/cart`} className="underline underline-offset-2">
              {dictionary.product.viewCart}
            </Link>
          </div>
        ) : null}

        <div className="mt-5 rounded-xl border border-line bg-surface p-4">
          <div className="flex items-center justify-between gap-3 text-xs">
            <span className="flex items-center gap-2 font-medium text-ink">
              <Truck aria-hidden="true" className="size-4 text-accent" />
              {remaining === 0
                ? dictionary.cart.freeShippingUnlocked
                : dictionary.cart.freeShippingProgress.replace("{amount}", formatKurus(locale, remaining))}
            </span>
            <span className="font-mono text-[10px] text-muted">
              {formatKurus(locale, FREE_SHIPPING_THRESHOLD_KURUS)}
            </span>
          </div>
          <Progress
            className="mt-3"
            value={progress}
            label={dictionary.cart.freeShippingProgress.replace("{amount}", "")}
          />
        </div>

        {version === "fan" && remaining > 0 ? (
          <p className="mt-3 text-xs leading-6 text-warning">{dictionary.product.playerUpgradeHint}</p>
        ) : null}

        <dl className="mt-8 grid gap-4 sm:grid-cols-2">
          {[
            {
              title: dictionary.product.shippingTitle,
              body: dictionary.product.shippingBody,
            },
            {
              title: dictionary.product.returnsTitle,
              body: dictionary.product.returnsBody,
            },
            {
              title: dictionary.product.detailsTitle,
              body: dictionary.product.detailsBody,
            },
            {
              title: dictionary.product.careTitle,
              body: dictionary.product.careBody,
            },
          ].map((item) => (
            <div key={item.title} className="rounded-xl border border-line bg-canvas p-4">
              <dt className="text-xs font-semibold text-ink">{item.title}</dt>
              <dd className="mt-1.5 text-[11px] leading-6 text-muted">{item.body}</dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  );
}
