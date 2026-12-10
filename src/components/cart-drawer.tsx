"use client";

import { useEffect, useRef } from "react";
import { ShoppingBag, Trash2, X } from "lucide-react";
import { JerseyImage } from "@/components/jersey-image";
import { Badge } from "@/components/ui/badge";
import { buttonStyles } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Progress } from "@/components/ui/progress";
import { QuantityStepper } from "@/components/ui/quantity-stepper";
import { formatKurus } from "@/lib/business/pricing";
import {
  getFreeShippingProgress,
  getFreeShippingRemainingKurus,
  getOrderTotals,
} from "@/lib/business/shipping";
import { getDictionary } from "@/lib/i18n/dictionaries";
import type { Locale } from "@/lib/i18n/config";
import { cn } from "@/lib/utils/cn";
import { useCartHydrated, useCartStore } from "@/stores/cart";

export function CartDrawer({ locale }: { locale: Locale }) {
  const dictionary = getDictionary(locale);
  const hydrated = useCartHydrated();
  const items = useCartStore((state) => state.items);
  const isOpen = useCartStore((state) => state.isOpen);
  const closeCart = useCartStore((state) => state.closeCart);
  const removeItem = useCartStore((state) => state.removeItem);
  const setQuantity = useCartStore((state) => state.setQuantity);

  const panelRef = useRef<HTMLDivElement>(null);
  const previouslyFocused = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;

    previouslyFocused.current = document.activeElement as HTMLElement | null;
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const focusables = () =>
      panelRef.current?.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
      ) ?? [];

    window.requestAnimationFrame(() => focusables()[0]?.focus());

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        closeCart();
        return;
      }
      if (event.key !== "Tab") return;
      const nodes = focusables();
      if (nodes.length === 0) return;
      const first = nodes[0];
      const last = nodes[nodes.length - 1];
      if (!first || !last) return;
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = originalOverflow;
      document.removeEventListener("keydown", onKeyDown);
      previouslyFocused.current?.focus();
    };
  }, [isOpen, closeCart]);

  if (!isOpen) return null;

  const totals = getOrderTotals(
    items.map((item) => ({ priceKurus: item.priceKurus, quantity: item.quantity })),
  );
  const remaining = getFreeShippingRemainingKurus(totals.subtotalKurus);
  const progress = getFreeShippingProgress(totals.subtotalKurus);
  const totalCount = items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="fixed inset-0 z-50" role="presentation">
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-ink/45 backdrop-blur-[1px]"
        onPointerDown={closeCart}
      />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="cart-title"
        className="absolute inset-y-0 end-0 flex h-full w-full max-w-md flex-col rounded-none border-s border-line bg-canvas"
      >
        <div className="flex items-center justify-between gap-4 border-b border-hairline-soft px-5 py-4">
          <div className="flex items-center gap-3">
            <h2 id="cart-title" className="text-lg font-medium text-ink">
              {dictionary.cart.title}
            </h2>
            <Badge variant="muted">
              {dictionary.common.items.replace("{count}", String(totalCount))}
            </Badge>
          </div>
          <button
            type="button"
            onClick={closeCart}
            aria-label={dictionary.cart.close}
            className="grid size-10 place-items-center rounded-full text-ink transition-colors duration-150 hover:bg-stage"
          >
            <X aria-hidden="true" className="size-5" />
          </button>
        </div>

        {!hydrated ? (
          <div className="space-y-4 p-5">
            <div className="h-24 animate-pulse rounded-none bg-hairline-soft" />
            <div className="h-24 animate-pulse rounded-none bg-hairline-soft" />
          </div>
        ) : items.length === 0 ? (
          <div className="flex flex-1 items-center p-5">
            <EmptyState
              className="w-full"
              icon={<ShoppingBag aria-hidden="true" className="size-5" />}
              title={dictionary.cart.empty}
              description={dictionary.cart.emptyBody}
              action={
                <a
                  href={`/${locale}/shop`}
                  className={buttonStyles({ variant: "primary", size: "sm" })}
                  onClick={closeCart}
                >
                  {dictionary.cart.continueShopping}
                </a>
              }
            />
          </div>
        ) : (
          <>
            <div className="rounded-none border-b border-hairline-soft bg-stage px-5 py-4">
              <Progress
                value={progress}
                label={dictionary.cart.freeShippingProgress.replace("{amount}", "")}
                showTrackLabel={
                  remaining === 0
                    ? dictionary.cart.freeShippingUnlocked
                    : dictionary.cart.freeShippingProgress.replace(
                        "{amount}",
                        formatKurus(locale, remaining),
                      )
                }
              />
            </div>

            <ul className="flex-1 divide-y divide-hairline-soft overflow-y-auto px-5">
              {items.map((item) => {
                const name = locale === "ar" ? item.nameAr : item.nameTr;
                return (
                  <li key={item.sku} className="flex gap-3.5 py-4">
                    <a
                      href={`/${locale}/product/${item.productSlug}`}
                      onClick={closeCart}
                      className="w-20 shrink-0"
                    >
                      <JerseyImage
                        src={item.image}
                        alt={name}
                        clubSlug={item.clubSlug}
                        sizes="80px"
                      />
                    </a>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-3">
                        <a
                          href={`/${locale}/product/${item.productSlug}`}
                          onClick={closeCart}
                          className="line-clamp-2 text-sm font-medium leading-6 text-ink transition-colors duration-150 hover:text-charcoal"
                        >
                          {name}
                        </a>
                        <button
                          type="button"
                          onClick={() => removeItem(item.sku)}
                          aria-label={`${dictionary.cart.remove} ${name}`}
                          className="grid size-9 shrink-0 place-items-center rounded-full text-muted transition-colors duration-150 hover:bg-stage hover:text-sale"
                        >
                          <Trash2 aria-hidden="true" className="size-4" />
                        </button>
                      </div>
                      <p className="mt-0.5 text-xs text-muted">
                        {dictionary.common.categories[item.category]} ·{" "}
                        {dictionary.common.versions[item.version]} · {item.size}
                      </p>
                      <div className="mt-3 flex items-center justify-between gap-3">
                        <QuantityStepper
                          value={item.quantity}
                          max={item.maxStock}
                          onChange={(quantity) => setQuantity(item.sku, quantity)}
                          decreaseLabel={locale === "ar" ? "تقليل الكمية" : "Adedi azalt"}
                          increaseLabel={locale === "ar" ? "زيادة الكمية" : "Adedi artır"}
                        />
                        <span className="text-sm font-semibold tabular-nums text-ink">
                          {formatKurus(locale, item.priceKurus * item.quantity)}
                        </span>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>

            <div className="rounded-none border-t border-line bg-canvas px-5 py-5">
              <dl className="space-y-2 text-sm">
                <div className="flex items-center justify-between">
                  <dt className="text-muted">{dictionary.cart.subtotal}</dt>
                  <dd className="font-medium tabular-nums text-ink">
                    {formatKurus(locale, totals.subtotalKurus)}
                  </dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt className="text-muted">{dictionary.cart.shipping}</dt>
                  <dd className={cn("font-medium tabular-nums", totals.freeShipping ? "text-success" : "text-ink")}>
                    {totals.freeShipping
                      ? dictionary.cart.free
                      : formatKurus(locale, totals.shippingKurus)}
                  </dd>
                </div>
                <div className="flex items-center justify-between border-t border-hairline-soft pt-3 text-base">
                  <dt className="font-medium text-ink">{dictionary.cart.total}</dt>
                  <dd className="font-semibold tabular-nums text-ink">
                    {formatKurus(locale, totals.totalKurus)}
                  </dd>
                </div>
              </dl>

              <a
                href={`/${locale}/checkout`}
                onClick={closeCart}
                className={buttonStyles({ variant: "primary", size: "lg", className: "mt-4 w-full" })}
              >
                {dictionary.cart.checkout}
              </a>
              <p className="mt-3 text-center text-xs leading-5 text-muted">
                {dictionary.cart.demoNotice}
              </p>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
