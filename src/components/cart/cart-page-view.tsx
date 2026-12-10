"use client";

import Link from "next/link";
import { ArrowLeft, ArrowRight, ShoppingBag, Trash2 } from "lucide-react";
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
  const Arrow = locale === "ar" ? ArrowLeft : ArrowRight;

  if (!hydrated) {
    return (
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, index) => (
            <Skeleton key={index} className="h-32 w-full rounded-2xl" />
          ))}
        </div>
        <Skeleton className="h-72 w-full rounded-2xl" />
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
            <Arrow aria-hidden="true" className="size-4" />
          </Link>
        }
      />
    );
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-12">
      <ul className="divide-y divide-line rounded-2xl border border-line bg-surface">
        {items.map((item) => {
          const name = locale === "ar" ? item.nameAr : item.nameTr;
          return (
            <li key={item.sku} className="flex gap-4 p-4 sm:p-5">
              <Link href={`/${locale}/product/${item.productSlug}`} className="w-24 shrink-0 sm:w-28">
                <JerseyImage
                  src={item.image}
                  alt={name}
                  clubSlug={item.clubSlug}
                  sizes="112px"
                  className="rounded-xl"
                />
              </Link>
              <div className="flex min-w-0 flex-1 flex-col">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <Link
                      href={`/${locale}/product/${item.productSlug}`}
                      className="line-clamp-2 text-sm font-semibold leading-6 text-ink transition-colors hover:text-accent sm:text-[15px]"
                    >
                      {name}
                    </Link>
                    <p className="mt-1 text-[11px] text-muted">
                      {dictionary.common.categories[item.category]} ·{" "}
                      {dictionary.common.versions[item.version]} · {dictionary.shop.size} {item.size}
                    </p>
                    <p className="mt-0.5 tracking-code text-[10px] uppercase text-muted/80">{item.sku}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeItem(item.sku)}
                    aria-label={`${dictionary.cart.remove}: ${name}`}
                    className="grid size-9 shrink-0 place-items-center rounded-full text-muted transition-colors hover:bg-stage hover:text-error"
                  >
                    <Trash2 aria-hidden="true" className="size-4" />
                  </button>
                </div>

                <div className="mt-auto flex flex-wrap items-end justify-between gap-3 pt-3">
                  <QuantityStepper
                    value={item.quantity}
                    max={Math.max(1, item.maxStock)}
                    onChange={(quantity) => setQuantity(item.sku, quantity)}
                    decreaseLabel={locale === "ar" ? "تقليل الكمية" : "Adedi azalt"}
                    increaseLabel={locale === "ar" ? "زيادة الكمية" : "Adedi artır"}
                  />
                  <div className="text-end">
                    <p className="text-sm font-bold tabular text-ink">
                      {formatKurus(locale, item.priceKurus * item.quantity)}
                    </p>
                    <p className="text-[11px] tabular text-muted">
                      {formatKurus(locale, item.priceKurus)} {dictionary.common.perItem}
                    </p>
                  </div>
                </div>
              </div>
            </li>
          );
        })}
      </ul>

      <aside className="lg:sticky lg:top-32 lg:self-start">
        <div className="rounded-2xl border border-line bg-surface p-5">
          <h2 className="text-base font-semibold text-ink">{dictionary.checkout.summaryTitle}</h2>

          <div className="mt-4 rounded-xl bg-stage p-3">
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

          <dl className="mt-5 space-y-2.5 text-sm">
            <div className="flex items-center justify-between">
              <dt className="text-muted">{dictionary.cart.subtotal}</dt>
              <dd className="font-medium tabular text-ink">{formatKurus(locale, totals.subtotalKurus)}</dd>
            </div>
            <div className="flex items-center justify-between">
              <dt className="text-muted">{dictionary.cart.shipping}</dt>
              <dd className={`font-medium tabular ${totals.freeShipping ? "text-success" : "text-ink"}`}>
                {totals.freeShipping ? dictionary.cart.free : formatKurus(locale, totals.shippingKurus)}
              </dd>
            </div>
            <div className="flex items-center justify-between border-t border-line pt-3 text-base">
              <dt className="font-semibold text-ink">{dictionary.cart.total}</dt>
              <dd className="font-bold tabular text-ink">{formatKurus(locale, totals.totalKurus)}</dd>
            </div>
          </dl>

          <Link href={`/${locale}/checkout`} className={buttonStyles({ size: "lg", className: "mt-5 w-full" })}>
            {dictionary.cart.checkout}
            <Arrow aria-hidden="true" className="size-4" />
          </Link>
          <Link
            href={`/${locale}/shop`}
            className={buttonStyles({ variant: "ghost", size: "sm", className: "mt-2 w-full" })}
          >
            {dictionary.cart.continueShopping}
          </Link>

          <p className="mt-4 border-t border-line pt-3 text-[11px] leading-5 text-muted">
            {dictionary.checkout.taxNote} · {dictionary.cart.demoNotice}
          </p>
        </div>
      </aside>
    </div>
  );
}
