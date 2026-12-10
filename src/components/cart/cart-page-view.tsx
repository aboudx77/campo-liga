"use client";

import Link from "next/link";
import { ShoppingBag, Trash2 } from "lucide-react";
import { JerseyImage } from "@/components/jersey-image";
import { buttonStyles } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Progress } from "@/components/ui/progress";
import { QuantityStepper } from "@/components/ui/quantity-stepper";
import { Skeleton } from "@/components/ui/skeleton";
import { formatKurus } from "@/lib/business/pricing";
import {
  getFreeShippingProgress,
  getFreeShippingRemainingKurus,
  getOrderTotals,
} from "@/lib/business/shipping";
import { getDictionary } from "@/lib/i18n/dictionaries";
import type { Locale } from "@/lib/i18n/config";
import { useCartHydrated, useCartStore } from "@/stores/cart";

export function CartPageView({ locale }: { locale: Locale }) {
  const dictionary = getDictionary(locale);
  const hydrated = useCartHydrated();
  const items = useCartStore((state) => state.items);
  const removeItem = useCartStore((state) => state.removeItem);
  const setQuantity = useCartStore((state) => state.setQuantity);

  const totals = getOrderTotals(
    items.map((item) => ({ priceKurus: item.priceKurus, quantity: item.quantity })),
  );
  const remaining = getFreeShippingRemainingKurus(totals.subtotalKurus);
  const progress = getFreeShippingProgress(totals.subtotalKurus);

  if (!hydrated) {
    return (
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_380px]">
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, index) => (
            <Skeleton key={index} className="h-32 w-full rounded-none" />
          ))}
        </div>
        <Skeleton className="h-72 w-full rounded-none" />
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <EmptyState
        icon={<ShoppingBag aria-hidden="true" className="size-5" />}
        title={dictionary.cart.empty}
        description={dictionary.cart.emptyBody}
        action={
          <Link href={`/${locale}/shop`} className={buttonStyles({ size: "md" })}>
            {dictionary.cart.continueShopping}
          </Link>
        }
      />
    );
  }

  return (
    <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_380px] lg:gap-12">
      <ul className="divide-y divide-hairline-soft rounded-none border-t border-b border-line bg-canvas">
        {items.map((item) => {
          const name = locale === "ar" ? item.nameAr : item.nameTr;
          return (
            <li key={item.sku} className="flex gap-4 py-6 sm:gap-5">
              <Link href={`/${locale}/product/${item.productSlug}`} className="w-24 shrink-0 sm:w-28">
                <JerseyImage
                  src={item.image}
                  alt={name}
                  clubSlug={item.clubSlug}
                  sizes="112px"
                />
              </Link>
              <div className="flex min-w-0 flex-1 flex-col justify-between gap-4 sm:flex-row">
                <div className="flex min-w-0 flex-1 flex-col justify-between gap-3">
                  <div className="min-w-0">
                    <Link
                      href={`/${locale}/product/${item.productSlug}`}
                      className="line-clamp-2 text-base font-medium leading-6 text-ink transition-colors duration-150 hover:text-charcoal"
                    >
                      {name}
                    </Link>
                    <p className="mt-1 text-xs text-muted">
                      {dictionary.common.categories[item.category]} ·{" "}
                      {dictionary.common.versions[item.version]} · {dictionary.shop.size} {item.size}
                    </p>
                    <p className="mt-1 tracking-code text-[11px] uppercase text-muted">{item.sku}</p>
                  </div>

                  <div className="flex items-center gap-3">
                    <QuantityStepper
                      value={item.quantity}
                      max={Math.max(1, item.maxStock)}
                      onChange={(quantity) => setQuantity(item.sku, quantity)}
                      decreaseLabel={locale === "ar" ? "تقليل الكمية" : "Adedi azalt"}
                      increaseLabel={locale === "ar" ? "زيادة الكمية" : "Adedi artır"}
                    />
                    <button
                      type="button"
                      onClick={() => removeItem(item.sku)}
                      aria-label={`${dictionary.cart.remove}: ${name}`}
                      className="grid size-9 shrink-0 place-items-center rounded-full text-muted transition-colors duration-150 hover:bg-stage hover:text-sale"
                    >
                      <Trash2 aria-hidden="true" className="size-4" />
                    </button>
                  </div>
                </div>

                <div className="flex shrink-0 items-baseline justify-between gap-2 sm:flex-col sm:items-end sm:justify-start sm:text-end">
                  <p className="text-base font-semibold tabular-nums text-ink">
                    {formatKurus(locale, item.priceKurus * item.quantity)}
                  </p>
                  <p className="text-xs tabular-nums text-muted">
                    {formatKurus(locale, item.priceKurus)} {dictionary.common.perItem}
                  </p>
                </div>
              </div>
            </li>
          );
        })}
      </ul>

      <aside className="lg:sticky lg:top-24 lg:self-start">
        <div className="rounded-none bg-stage p-6">
          <h2 className="text-lg font-medium text-ink">{dictionary.checkout.summaryTitle}</h2>

          <div className="mt-4 border-b border-hairline-soft pb-5">
            <Progress
              value={progress}
              label={dictionary.cart.freeShippingProgress.replace("{amount}", "")}
              showTrackLabel={
                remaining === 0
                  ? dictionary.cart.freeShippingUnlocked
                  : dictionary.cart.freeShippingProgress.replace("{amount}", formatKurus(locale, remaining))
              }
            />
          </div>

          <dl className="mt-5 space-y-3 text-sm">
            <div className="flex items-center justify-between">
              <dt className="text-muted">{dictionary.cart.subtotal}</dt>
              <dd className="font-medium tabular-nums text-ink">{formatKurus(locale, totals.subtotalKurus)}</dd>
            </div>
            <div className="flex items-center justify-between">
              <dt className="text-muted">{dictionary.cart.shipping}</dt>
              <dd className={`font-medium tabular-nums ${totals.freeShipping ? "text-success" : "text-ink"}`}>
                {totals.freeShipping ? dictionary.cart.free : formatKurus(locale, totals.shippingKurus)}
              </dd>
            </div>
            <div className="flex items-center justify-between border-t border-line pt-3 text-base">
              <dt className="font-medium text-ink">{dictionary.cart.total}</dt>
              <dd className="font-semibold tabular-nums text-ink">{formatKurus(locale, totals.totalKurus)}</dd>
            </div>
          </dl>

          <Link href={`/${locale}/checkout`} className={buttonStyles({ variant: "primary", size: "lg", className: "mt-6 w-full" })}>
            {dictionary.cart.checkout}
          </Link>
          <Link
            href={`/${locale}/shop`}
            className={buttonStyles({ variant: "outline", size: "md", className: "mt-3 w-full" })}
          >
            {dictionary.cart.continueShopping}
          </Link>

          <p className="mt-5 border-t border-line pt-4 text-xs leading-5 text-muted">
            {dictionary.checkout.taxNote} · {dictionary.cart.demoNotice}
          </p>
        </div>
      </aside>
    </div>
  );
}
