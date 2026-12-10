import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { CheckCircle2, PackageSearch, UserRound } from "lucide-react";
import { ClearCartEffect } from "@/components/checkout/clear-cart-effect";
import { JerseyImage } from "@/components/jersey-image";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { buttonStyles } from "@/components/ui/button";
import { formatKurus } from "@/lib/business/pricing";
import { formatDateTime } from "@/lib/i18n/format";
import { isLocale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { getCurrentUser } from "@/lib/services/local/auth";
import { getOrderById } from "@/lib/services/local/store";

type SuccessPageProps = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ order?: string }>;
};

export async function generateMetadata({ params }: SuccessPageProps): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const dictionary = getDictionary(locale);
  return { title: dictionary.checkout.successTitle, robots: { index: false } };
}

const PAID_STATUSES = new Set(["confirmed", "processing", "shipped", "in_transit", "delivered"]);

export default async function CheckoutSuccessPage({ params, searchParams }: SuccessPageProps) {
  const { locale } = await params;
  const { order: orderId } = await searchParams;
  if (!isLocale(locale)) return null;

  const user = await getCurrentUser();
  if (!user) {
    redirect(`/${locale}/login?returnTo=${encodeURIComponent(`/${locale}/checkout`)}`);
  }

  const order = orderId ? getOrderById(orderId) : null;
  if (!order || (order.userId !== user.id && user.role !== "admin")) {
    redirect(`/${locale}/account`);
  }

  const dictionary = getDictionary(locale);
  const paid = PAID_STATUSES.has(order.status);
  const statusLabel =
    dictionary.account.orderStatus[order.status as keyof typeof dictionary.account.orderStatus] ??
    order.status;

  return (
    <div className="mx-auto w-full max-w-5xl px-5 py-12 sm:px-8 sm:py-16">
      <ClearCartEffect enabled={paid} />

      <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="eyebrow">CAMPO LIGA · {dictionary.checkout.orderSummary}</p>
          <h1 className="mt-3 flex items-center gap-3 text-h1 font-bold tracking-tight text-ink">
            <CheckCircle2 aria-hidden="true" className="size-9 text-success" />
            {dictionary.checkout.successTitle}
          </h1>
          <p className="mt-3 max-w-xl text-sm leading-7 text-muted">{dictionary.checkout.successBody}</p>
        </div>
        <Badge variant={paid ? "success" : "warning"} className="px-3 py-1.5 text-xs">
          {statusLabel}
        </Badge>
      </div>

      {!paid ? (
        <Alert variant="warning" className="mt-6">
          {dictionary.checkout.processing}
        </Alert>
      ) : null}

      <div className="mt-8 grid gap-5 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="rounded-2xl border border-line bg-surface p-5 sm:p-6">
          <div className="flex flex-wrap items-end justify-between gap-4 rounded-xl bg-ink p-5 text-white">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-white/50">
                {dictionary.checkout.trackingCode}
              </p>
              <p className="tracking-code mt-2 text-2xl font-semibold">{order.trackingCode}</p>
            </div>
            <Link href={`/${locale}/track?code=${order.trackingCode}`} className={buttonStyles({ size: "sm" })}>
              <PackageSearch aria-hidden="true" className="size-4" />
              {dictionary.checkout.viewTracking}
            </Link>
          </div>

          <dl className="mt-5 grid gap-4 sm:grid-cols-2">
            <div>
              <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
                {dictionary.checkout.orderNumber}
              </dt>
              <dd className="mt-1 text-sm font-semibold tabular text-ink">#{order.orderNumber}</dd>
            </div>
            <div>
              <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
                {dictionary.track.placedAt}
              </dt>
              <dd className="mt-1 text-sm font-semibold text-ink">
                {formatDateTime(locale, order.placedAt)}
              </dd>
            </div>
            <div>
              <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
                {dictionary.checkout.total}
              </dt>
              <dd className="mt-1 text-sm font-semibold tabular text-ink">
                {formatKurus(locale, order.totalKurus)}
              </dd>
            </div>
            <div>
              <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
                {dictionary.checkout.shipping}
              </dt>
              <dd className="mt-1 text-sm font-semibold text-ink">
                {order.shippingKurus === 0
                  ? dictionary.checkout.freeShipping
                  : formatKurus(locale, order.shippingKurus)}
              </dd>
            </div>
          </dl>

          <h2 className="mt-6 border-t border-line pt-5 text-sm font-semibold text-ink">
            {dictionary.checkout.orderSummary}
          </h2>
          <ul className="mt-3 divide-y divide-line">
            {order.items.map((item) => {
              const name = locale === "ar" ? item.nameAr : item.nameTr;
              return (
                <li key={item.sku} className="flex items-center gap-3 py-3">
                  <div className="w-14 shrink-0">
                    <JerseyImage
                      src={item.image}
                      alt={name}
                      clubSlug={item.clubSlug}
                      sizes="56px"
                      className="rounded-lg"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="line-clamp-2 text-xs font-semibold leading-5 text-ink">{name}</p>
                    <p className="text-[10px] text-muted">
                      {item.size} · {dictionary.common.versions[item.version]} × {item.quantity}
                    </p>
                  </div>
                  <p className="text-xs font-semibold tabular text-ink">
                    {formatKurus(locale, item.unitPriceKurus * item.quantity)}
                  </p>
                </li>
              );
            })}
          </ul>
        </div>

        <aside className="space-y-4">
          <div className="rounded-2xl border border-line bg-surface p-5">
            <h2 className="text-sm font-semibold text-ink">{dictionary.track.shippingAddress}</h2>
            <address className="mt-3 space-y-0.5 text-xs not-italic leading-6 text-muted">
              <p className="font-semibold text-ink">{order.customer.fullName}</p>
              <p>{order.customer.addressLine}</p>
              <p>
                {order.customer.district}, {order.customer.city}
                {order.customer.postalCode ? ` ${order.customer.postalCode}` : ""}
              </p>
              <p>{order.customer.phone}</p>
            </address>
          </div>

          <div className="rounded-2xl border border-line bg-surface p-5">
            <div className="grid gap-2">
              <Link href={`/${locale}/account`} className={buttonStyles({ variant: "secondary", size: "md" })}>
                <UserRound aria-hidden="true" className="size-4" />
                {dictionary.checkout.viewOrders}
              </Link>
              <Link href={`/${locale}/shop`} className={buttonStyles({ variant: "ghost", size: "md" })}>
                {dictionary.checkout.continueShopping}
              </Link>
            </div>
          </div>

          <p className="px-2 text-[11px] leading-6 text-muted">{dictionary.checkout.mockNotice}</p>
        </aside>
      </div>
    </div>
  );
}
