import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { PackageSearch, UserRound } from "lucide-react";
import { ClearCartEffect } from "@/components/checkout/clear-cart-effect";
import { SuccessCheckmark } from "@/components/checkout/success-checkmark";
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
    <div className="bg-canvas">
      <div className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6 lg:px-10 lg:py-14">
        <ClearCartEffect enabled={paid} />

        <div className="flex flex-col items-start gap-4 border-b border-hairline-soft pb-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="flex items-center gap-3 text-h1 font-semibold text-ink">
              <SuccessCheckmark />
              {dictionary.checkout.successTitle}
            </h1>
            <p className="mt-2 max-w-xl text-sm leading-6 text-muted">{dictionary.checkout.successBody}</p>
          </div>
          <Badge variant={paid ? "success" : "warning"} className="px-3.5 py-1.5 text-xs">
            {statusLabel}
          </Badge>
        </div>

        {!paid ? (
          <Alert variant="warning" className="mt-6">
            {dictionary.checkout.processing}
          </Alert>
        ) : null}

        <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_340px]">
          <div className="rounded-none border border-line bg-canvas p-6">
            <div className="flex flex-wrap items-end justify-between gap-4 rounded-none bg-ink p-5 text-white">
              <div>
                <p className="text-xs font-medium text-stone">
                  {dictionary.checkout.trackingCode}
                </p>
                <p className="tracking-code mt-2 text-2xl font-semibold">{order.trackingCode}</p>
              </div>
              <Link
                href={`/${locale}/track?code=${order.trackingCode}`}
                className={buttonStyles({ variant: "onImage", size: "sm" })}
              >
                <PackageSearch aria-hidden="true" className="size-4" />
                {dictionary.checkout.viewTracking}
              </Link>
            </div>

            <dl className="mt-6 grid gap-4 sm:grid-cols-2">
              <div>
                <dt className="text-xs font-medium text-muted">
                  {dictionary.checkout.orderNumber}
                </dt>
                <dd className="mt-1 text-sm font-semibold tabular-nums text-ink">#{order.orderNumber}</dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-muted">
                  {dictionary.track.placedAt}
                </dt>
                <dd className="mt-1 text-sm font-medium text-ink">
                  {formatDateTime(locale, order.placedAt)}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-muted">
                  {dictionary.checkout.total}
                </dt>
                <dd className="mt-1 text-sm font-semibold tabular-nums text-ink">
                  {formatKurus(locale, order.totalKurus)}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-muted">
                  {dictionary.checkout.shipping}
                </dt>
                <dd className="mt-1 text-sm font-medium text-ink">
                  {order.shippingKurus === 0
                    ? dictionary.checkout.freeShipping
                    : formatKurus(locale, order.shippingKurus)}
                </dd>
              </div>
            </dl>

            <h2 className="mt-6 border-t border-line pt-5 text-base font-medium text-ink">
              {dictionary.checkout.orderSummary}
            </h2>
            <ul className="mt-3 divide-y divide-hairline-soft">
              {order.items.map((item) => {
                const name = locale === "ar" ? item.nameAr : item.nameTr;
                return (
                  <li key={item.sku} className="flex items-center gap-3.5 py-3.5">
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
                    <p className="text-xs font-semibold tabular-nums text-ink">
                      {formatKurus(locale, item.unitPriceKurus * item.quantity)}
                    </p>
                  </li>
                );
              })}
            </ul>
          </div>

          <aside className="space-y-4">
            <div className="rounded-none bg-stage p-6">
              <h2 className="text-sm font-medium text-ink">{dictionary.track.shippingAddress}</h2>
              <address className="mt-3 space-y-0.5 text-xs not-italic leading-6 text-muted">
                <p className="font-medium text-ink">{order.customer.fullName}</p>
                <p>{order.customer.addressLine}</p>
                <p>
                  {order.customer.district}, {order.customer.city}
                  {order.customer.postalCode ? ` ${order.customer.postalCode}` : ""}
                </p>
                <p>{order.customer.phone}</p>
              </address>
            </div>

            <div className="rounded-none border border-line bg-canvas p-6">
              <div className="grid gap-2.5">
                <Link href={`/${locale}/account`} className={buttonStyles({ variant: "secondary", size: "md" })}>
                  <UserRound aria-hidden="true" className="size-4" />
                  {dictionary.checkout.viewOrders}
                </Link>
                <Link href={`/${locale}/shop`} className={buttonStyles({ variant: "outline", size: "md" })}>
                  {dictionary.checkout.continueShopping}
                </Link>
              </div>
            </div>

            <p className="px-1 text-xs leading-5 text-muted">{dictionary.checkout.mockNotice}</p>
          </aside>
        </div>
      </div>
    </div>
  );
}
