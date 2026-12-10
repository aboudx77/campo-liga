"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertTriangle, CreditCard, Lock, ShoppingBag, Wallet } from "lucide-react";
import { JerseyImage } from "@/components/jersey-image";
import { Alert } from "@/components/ui/alert";
import { AsyncButton } from "@/components/ui/async-button";
import { buttonStyles } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Field, Input, Textarea } from "@/components/ui/field";
import { Progress } from "@/components/ui/progress";
import { RollingNumber } from "@/components/ui/rolling-number";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils/cn";
import { formatKurus } from "@/lib/business/pricing";
import {
  getFreeShippingProgress,
  getFreeShippingRemainingKurus,
  getOrderTotals,
} from "@/lib/business/shipping";
import { formatCountdown } from "@/lib/i18n/format";
import { getDictionary } from "@/lib/i18n/dictionaries";
import type { Locale } from "@/lib/i18n/config";
import type { CustomerDetails, User } from "@/lib/services/types";
import { useCartHydrated, useCartStore } from "@/stores/cart";

type CheckoutViewProps = {
  locale: Locale;
  user: Pick<User, "id" | "email" | "fullName">;
  initialCustomer: CustomerDetails;
};

type PendingOrder = {
  orderId: string;
  orderNumber: number;
  trackingCode: string;
  status: string;
  totalKurus: number;
  reservationExpiresAt: string | null;
};

type CheckoutResponse = {
  provider: "mock" | "stripe";
  checkoutUrl?: string;
  replay: boolean;
  order: PendingOrder;
};

const SAVED_ADDRESS_KEY_PREFIX = "campo-liga-saved-address";
const LEGACY_SAVED_ADDRESS_KEY = "campo-liga-saved-address";

/** Saved addresses are namespaced per account so they never leak between users. */
function savedAddressKey(userId: string): string {
  return `${SAVED_ADDRESS_KEY_PREFIX}:${userId}`;
}

function readSavedAddress(userId: string): Partial<CustomerDetails> | null {
  try {
    // Drop the legacy unscoped key written by earlier builds.
    window.localStorage.removeItem(LEGACY_SAVED_ADDRESS_KEY);
    const saved = window.localStorage.getItem(savedAddressKey(userId));
    if (!saved) return null;
    return JSON.parse(saved) as Partial<CustomerDetails>;
  } catch {
    return null;
  }
}

function writeSavedAddress(userId: string, customer: CustomerDetails): void {
  window.localStorage.removeItem(LEGACY_SAVED_ADDRESS_KEY);
  window.localStorage.setItem(savedAddressKey(userId), JSON.stringify(customer));
}

export function CheckoutView({ locale, user, initialCustomer }: CheckoutViewProps) {
  const dictionary = getDictionary(locale);
  const router = useRouter();
  const hydrated = useCartHydrated();
  const items = useCartStore((state) => state.items);
  const clearCart = useCartStore((state) => state.clearCart);

  const [customer, setCustomer] = useState<CustomerDetails>(() => {
    const base: CustomerDetails = {
      ...initialCustomer,
      email: initialCustomer.email || user.email,
      fullName: initialCustomer.fullName || user.fullName,
    };
    if (typeof window === "undefined") return base;
    const parsed = readSavedAddress(user.id);
    if (!parsed) return base;
    return {
      ...base,
      ...parsed,
      fullName: base.fullName || parsed.fullName || "",
      email: base.email || parsed.email || "",
    };
  });
  const [saveAddress, setSaveAddress] = useState(true);
  const [errors, setErrors] = useState<Partial<Record<keyof CustomerDetails, string>>>({});
  const [shakeFields, setShakeFields] = useState<Partial<Record<keyof CustomerDetails, boolean>>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [conflict, setConflict] = useState<{ sku: string; available: number } | null>(null);
  const [pending, setPending] = useState(false);
  const [order, setOrder] = useState<PendingOrder | null>(null);
  const [confirming, setConfirming] = useState(false);

  const idempotencyKey = useRef<string | null>(null);

  const totals = getOrderTotals(
    items.map((item) => ({ priceKurus: item.priceKurus, quantity: item.quantity })),
  );
  const remaining = getFreeShippingRemainingKurus(totals.subtotalKurus);
  const progress = getFreeShippingProgress(totals.subtotalKurus);
  const countdown = useCountdown(order?.reservationExpiresAt ?? null);
  const expired = Boolean(order) && countdown === 0;

  const update = (field: keyof CustomerDetails, value: string) => {
    setCustomer((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  };

  const validate = (): boolean => {
    const next: Partial<Record<keyof CustomerDetails, string>> = {};
    if (customer.fullName.trim().length < 2) next.fullName = dictionary.checkout.addressRequired;
    if (customer.phone.trim().length < 6) next.phone = dictionary.checkout.addressRequired;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customer.email.trim())) {
      next.email = dictionary.checkout.addressRequired;
    }
    if (customer.city.trim().length < 2) next.city = dictionary.checkout.addressRequired;
    if (customer.district.trim().length < 2) next.district = dictionary.checkout.addressRequired;
    if (customer.addressLine.trim().length < 5) next.addressLine = dictionary.checkout.addressRequired;
    setErrors(next);

    const invalidKeys = Object.keys(next) as (keyof CustomerDetails)[];
    if (invalidKeys.length > 0) {
      const shaking: Partial<Record<keyof CustomerDetails, boolean>> = {};
      for (const key of invalidKeys) shaking[key] = true;
      setShakeFields({});
      window.requestAnimationFrame(() => setShakeFields(shaking));
      window.setTimeout(() => setShakeFields({}), 400);

      const fieldIds: Partial<Record<keyof CustomerDetails, string>> = {
        fullName: "co-name",
        phone: "co-phone",
        email: "co-email",
        city: "co-city",
        district: "co-district",
        addressLine: "co-address",
      };
      const firstKey = invalidKeys[0];
      const firstId = firstKey ? fieldIds[firstKey] : undefined;
      if (firstId) document.getElementById(firstId)?.focus();
      return false;
    }

    return true;
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setFormError(null);
    setConflict(null);
    if (!validate()) return;

    setPending(true);
    if (!idempotencyKey.current) {
      idempotencyKey.current = crypto.randomUUID();
    }

    try {
      const response = await fetch("/api/checkout", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          items: items.map((item) => ({ sku: item.sku, quantity: item.quantity })),
          customer: {
            ...customer,
            postalCode: customer.postalCode || "",
            notes: customer.notes || "",
          },
          idempotencyKey: idempotencyKey.current,
          locale,
        }),
      });

      const data = (await response.json()) as CheckoutResponse & {
        error?: { code: string; sku?: string; available?: number };
      };

      if (response.status === 401) {
        router.push(`/${locale}/login?returnTo=${encodeURIComponent(`/${locale}/checkout`)}`);
        return;
      }

      if (response.status === 409 && data.error?.code === "STOCK_CONFLICT") {
        idempotencyKey.current = null;
        setConflict({
          sku: data.error.sku ?? "",
          available: data.error.available ?? 0,
        });
        return;
      }

      if (!response.ok || !data.order) {
        idempotencyKey.current = null;
        setFormError(
          data.error?.code === "VALIDATION"
            ? dictionary.checkout.addressRequired
            : dictionary.checkout.orderFailed,
        );
        return;
      }

      if (data.order.status === "confirmed" || data.order.status === "processing") {
        clearCart();
        router.push(`/${locale}/checkout/success?order=${data.order.orderId}`);
        return;
      }

      if (data.provider === "stripe" && data.checkoutUrl) {
        window.location.assign(data.checkoutUrl);
        return;
      }

      setOrder(data.order);
    } catch {
      setFormError(dictionary.checkout.orderFailed);
    } finally {
      setPending(false);
    }
  };

  const confirmMockPayment = async () => {
    if (!order) return;
    setConfirming(true);
    setFormError(null);
    try {
      const response = await fetch("/api/checkout/confirm", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ orderId: order.orderId }),
      });
      const data = (await response.json()) as {
        order?: { orderId: string; status: string };
        error?: { code: string };
      };

      if (response.status === 401) {
        router.push(`/${locale}/login?returnTo=${encodeURIComponent(`/${locale}/checkout`)}`);
        return;
      }
      if (!response.ok || !data.order) {
        setFormError(
          data.error?.code === "STOCK_CONFLICT"
            ? dictionary.checkout.stockConflictBody
            : dictionary.checkout.orderFailed,
        );
        return;
      }

      if (saveAddress) {
        try {
          writeSavedAddress(user.id, customer);
        } catch {
          // Storage can be unavailable in private mode; checkout still succeeds.
        }
        void fetch("/api/account/address", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify(customer),
        }).catch(() => undefined);
      }

      clearCart();
      router.push(`/${locale}/checkout/success?order=${data.order.orderId}`);
      router.refresh();
    } catch {
      setFormError(dictionary.checkout.orderFailed);
    } finally {
      setConfirming(false);
    }
  };

  if (!hydrated) {
    return (
      <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_380px]">
        <Skeleton className="h-[520px] rounded-none" />
        <Skeleton className="h-80 rounded-none" />
      </div>
    );
  }

  if (items.length === 0 && !order) {
    return (
      <EmptyState
        icon={<ShoppingBag aria-hidden="true" className="size-5" />}
        title={dictionary.cart.empty}
        description={dictionary.checkout.emptyCart}
        action={
          <Link href={`/${locale}/shop`} className={buttonStyles({ size: "md" })}>
            {dictionary.cart.continueShopping}
          </Link>
        }
      />
    );
  }

  return (
    <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_380px] lg:gap-12">
      <div>
        {order ? (
          <div className="rounded-none border border-line bg-canvas p-6 sm:p-8">
            <div className="flex items-center gap-3">
              <span className="grid size-11 place-items-center rounded-full bg-stage text-ink">
                <CreditCard aria-hidden="true" className="size-5" />
              </span>
              <div>
                <p className="text-xs font-medium text-muted">
                  {dictionary.checkout.orderNumber} #{order.orderNumber}
                </p>
                <h2 className="text-lg font-medium text-ink">{dictionary.checkout.demoPaymentTitle}</h2>
              </div>
            </div>

            <Alert variant="info" className="mt-5">
              {dictionary.checkout.demoPaymentBody}
            </Alert>

            <div className="mt-5 rounded-none border border-line bg-stage p-4">
              <div className="flex items-center justify-between gap-3">
                <p className="text-xs font-medium text-muted">
                  {dictionary.checkout.reservationLabel}
                </p>
                <p
                  className={`tracking-code text-lg font-semibold ${
                    expired ? "text-sale" : countdown <= 300 ? "text-warning" : "text-ink"
                  }`}
                >
                  {formatCountdown(countdown)}
                </p>
              </div>
              <Progress
                className="mt-3"
                value={(countdown / (30 * 60)) * 100}
                label={dictionary.checkout.countdownLabel.replace("{time}", "")}
              />
              <p className="mt-2 text-xs text-muted">
                {expired
                  ? dictionary.checkout.countdownExpired
                  : dictionary.checkout.countdownLabel.replace("{time}", formatCountdown(countdown))}
              </p>
            </div>

            <dl className="mt-5 space-y-2.5 text-sm">
              <div className="flex items-center justify-between">
                <dt className="text-muted">{dictionary.checkout.trackingCode}</dt>
                <dd className="tracking-code font-semibold text-ink">{order.trackingCode}</dd>
              </div>
              <div className="flex items-center justify-between border-t border-hairline-soft pt-2.5">
                <dt className="font-medium text-ink">{dictionary.checkout.total}</dt>
                <dd className="font-semibold tabular-nums text-ink">{formatKurus(locale, order.totalKurus)}</dd>
              </div>
            </dl>

            {formError ? (
              <Alert variant="error" className="mt-4">
                {formError}
              </Alert>
            ) : null}

            <AsyncButton
              size="lg"
              className="mt-6 w-full"
              onClick={confirmMockPayment}
              pending={confirming}
              pendingLabel={dictionary.checkout.processing}
              disabled={expired}
            >
              <Lock aria-hidden="true" className="size-4" />
              {dictionary.checkout.demoPayButton}
            </AsyncButton>
            <p className="mt-3 text-center text-xs leading-5 text-muted">
              {dictionary.checkout.mockNotice}
            </p>
            {expired ? (
              <div className="mt-4 flex justify-center">
                <Link href={`/${locale}/cart`} className={buttonStyles({ variant: "secondary", size: "sm" })}>
                  {dictionary.checkout.backToCart}
                </Link>
              </div>
            ) : null}
          </div>
        ) : (
          <form onSubmit={submit} noValidate className="space-y-8">
            {formError ? <Alert variant="error">{formError}</Alert> : null}
            {conflict ? (
              <Alert variant="error" title={dictionary.checkout.stockConflict}>
                <p>{dictionary.checkout.stockConflictBody}</p>
                {conflict.sku ? (
                  <p className="mt-2 font-mono text-xs">
                    {conflict.sku} · {dictionary.admin.available}: {conflict.available}
                  </p>
                ) : null}
                <Link href={`/${locale}/cart`} className="mt-2 inline-block font-semibold underline">
                  {dictionary.checkout.backToCart}
                </Link>
              </Alert>
            ) : null}

            <section className="rounded-none bg-canvas">
              <h2 className="text-lg font-medium text-ink">{dictionary.checkout.contactTitle}</h2>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <Field
                  label={dictionary.checkout.fullName}
                  htmlFor="co-name"
                  required
                  error={errors.fullName}
                  className={cn(shakeFields.fullName && "animate-error-shake")}
                >
                  <Input
                    id="co-name"
                    value={customer.fullName}
                    onChange={(event) => update("fullName", event.target.value)}
                    autoComplete="name"
                    required
                  />
                </Field>
                <Field
                  label={dictionary.checkout.phone}
                  htmlFor="co-phone"
                  required
                  error={errors.phone}
                  className={cn(shakeFields.phone && "animate-error-shake")}
                >
                  <Input
                    id="co-phone"
                    type="tel"
                    dir="ltr"
                    value={customer.phone}
                    onChange={(event) => update("phone", event.target.value)}
                    autoComplete="tel"
                    placeholder="+90 5xx xxx xx xx"
                    className="text-start"
                    required
                  />
                </Field>
                <Field
                  label={dictionary.checkout.email}
                  htmlFor="co-email"
                  required
                  error={errors.email}
                  className={cn("sm:col-span-2", shakeFields.email && "animate-error-shake")}
                >
                  <Input
                    id="co-email"
                    type="email"
                    dir="ltr"
                    value={customer.email}
                    onChange={(event) => update("email", event.target.value)}
                    autoComplete="email"
                    className="text-start"
                    required
                  />
                </Field>
              </div>
            </section>

            <section className="rounded-none border-t border-line bg-canvas pt-8">
              <h2 className="text-lg font-medium text-ink">{dictionary.checkout.shippingTitle}</h2>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <Field
                  label={dictionary.checkout.city}
                  htmlFor="co-city"
                  required
                  error={errors.city}
                  className={cn(shakeFields.city && "animate-error-shake")}
                >
                  <Input
                    id="co-city"
                    value={customer.city}
                    onChange={(event) => update("city", event.target.value)}
                    autoComplete="address-level2"
                    required
                  />
                </Field>
                <Field
                  label={dictionary.checkout.district}
                  htmlFor="co-district"
                  required
                  error={errors.district}
                  className={cn(shakeFields.district && "animate-error-shake")}
                >
                  <Input
                    id="co-district"
                    value={customer.district}
                    onChange={(event) => update("district", event.target.value)}
                    autoComplete="address-level3"
                    required
                  />
                </Field>
                <Field
                  label={dictionary.checkout.addressLine}
                  htmlFor="co-address"
                  required
                  error={errors.addressLine}
                  className={cn("sm:col-span-2", shakeFields.addressLine && "animate-error-shake")}
                >
                  <Input
                    id="co-address"
                    value={customer.addressLine}
                    onChange={(event) => update("addressLine", event.target.value)}
                    autoComplete="street-address"
                    required
                  />
                </Field>
                <Field
                  label={dictionary.checkout.postalCode}
                  htmlFor="co-postal"
                  optionalLabel={dictionary.common.optional}
                >
                  <Input
                    id="co-postal"
                    value={customer.postalCode ?? ""}
                    onChange={(event) => update("postalCode", event.target.value)}
                    autoComplete="postal-code"
                    inputMode="numeric"
                  />
                </Field>
                <Field
                  label={dictionary.checkout.notes}
                  htmlFor="co-notes"
                  optionalLabel={dictionary.common.optional}
                  className="sm:col-span-2"
                >
                  <Textarea
                    id="co-notes"
                    value={customer.notes ?? ""}
                    onChange={(event) => update("notes", event.target.value)}
                    rows={3}
                  />
                </Field>
              </div>
              <label className="mt-4 flex cursor-pointer items-center gap-2.5 text-xs text-ink">
                <input
                  type="checkbox"
                  checked={saveAddress}
                  onChange={(event) => setSaveAddress(event.target.checked)}
                  className="size-4 accent-ink"
                />
                {dictionary.checkout.saveAddress}
              </label>
            </section>

            <section className="rounded-none border-t border-line bg-canvas pt-8">
              <h2 className="text-lg font-medium text-ink">{dictionary.checkout.paymentTitle}</h2>
              <div className="mt-4 flex items-start gap-3 rounded-none border border-line bg-stage p-4">
                <Wallet aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-ink" />
                <div>
                  <p className="text-sm font-medium text-ink">{dictionary.checkout.demoPaymentTitle}</p>
                  <p className="mt-1 text-xs leading-6 text-muted">
                    {dictionary.checkout.demoPaymentBody}
                  </p>
                  <p className="mt-2 text-xs text-muted">
                    {dictionary.checkout.testCardHint}
                  </p>
                </div>
              </div>
              <p className="mt-3 flex items-center gap-2 text-xs text-success">
                <Lock aria-hidden="true" className="size-3.5" />
                {dictionary.checkout.securePayment}
              </p>
            </section>

            <AsyncButton
              type="submit"
              size="lg"
              className="w-full"
              pending={pending}
              pendingLabel={dictionary.checkout.processing}
            >
              {dictionary.checkout.placeOrder}
            </AsyncButton>
          </form>
        )}
      </div>

      <aside className="lg:sticky lg:top-28 lg:self-start">
        <div className="rounded-none bg-stage p-6">
          <h2 className="text-lg font-medium text-ink">{dictionary.checkout.summaryTitle}</h2>

          <ul className="mt-4 max-h-72 divide-y divide-hairline-soft overflow-y-auto pe-1">
            {items.map((item) => {
              const name = locale === "ar" ? item.nameAr : item.nameTr;
              return (
                <li key={item.sku} className="flex gap-3 py-3 first:pt-0 last:pb-0">
                  <div className="w-14 shrink-0">
                    <JerseyImage
                      src={item.image}
                      alt={name}
                      clubSlug={item.clubSlug}
                      sizes="56px"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="line-clamp-2 text-xs font-medium leading-5 text-ink">{name}</p>
                    <p className="text-[11px] text-muted">
                      {item.size} · {dictionary.common.versions[item.version]} × {item.quantity}
                    </p>
                  </div>
                  <p className="shrink-0 text-xs font-semibold tabular-nums text-ink">
                    {formatKurus(locale, item.priceKurus * item.quantity)}
                  </p>
                </li>
              );
            })}
          </ul>

          <div className="mt-5 border-y border-hairline-soft py-4">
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
              <dt className="text-muted">{dictionary.checkout.subtotal}</dt>
              <dd className="font-medium tabular-nums text-ink">
                <RollingNumber
                  value={totals.subtotalKurus}
                  text={formatKurus(locale, totals.subtotalKurus)}
                />
              </dd>
            </div>
            <div className="flex items-center justify-between">
              <dt className="text-muted">{dictionary.checkout.shipping}</dt>
              <dd className={`font-medium tabular-nums ${totals.freeShipping ? "text-success" : "text-ink"}`}>
                {totals.freeShipping ? dictionary.checkout.freeShipping : formatKurus(locale, totals.shippingKurus)}
              </dd>
            </div>
            <div className="flex items-center justify-between border-t border-line pt-3 text-base">
              <dt className="font-medium text-ink">{dictionary.checkout.total}</dt>
              <dd className="font-semibold tabular-nums text-ink">
                <RollingNumber
                  value={totals.totalKurus}
                  text={formatKurus(locale, totals.totalKurus)}
                />
              </dd>
            </div>
          </dl>
          <p className="mt-2.5 text-xs text-muted">{dictionary.checkout.taxNote}</p>

          {!order ? (
            <div className="mt-4 flex items-start gap-2 rounded-none border border-warning/30 bg-canvas p-3 text-xs leading-5 text-warning">
              <AlertTriangle aria-hidden="true" className="mt-0.5 size-3.5 shrink-0" />
              {dictionary.checkout.countdownLabel.replace("{time}", "30:00")}
            </div>
          ) : null}
        </div>
      </aside>
    </div>
  );
}

function useCountdown(target: string | null): number {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (!target) return;
    const interval = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(interval);
  }, [target]);

  if (!target) return 0;
  return Math.max(0, Math.floor((new Date(target).getTime() - now) / 1000));
}
