import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { MapPin, Package, PackageSearch, ShoppingBag, UserRound } from "lucide-react";
import { CancelOrderButton, SignOutButton } from "@/components/account/account-actions";
import { JerseyImage } from "@/components/jersey-image";
import { Badge } from "@/components/ui/badge";
import { buttonStyles } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { canCustomerCancel } from "@/lib/business/tracking";
import { formatKurus } from "@/lib/business/pricing";
import { formatDate } from "@/lib/i18n/format";
import { isLocale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { getCurrentUser } from "@/lib/services/local/auth";
import { getCustomerAddress, listOrdersForUser } from "@/lib/services/local/store";

type AccountPageProps = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({ params }: AccountPageProps): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const dictionary = getDictionary(locale);
  return { title: dictionary.meta.accountTitle, robots: { index: false } };
}

const STATUS_VARIANT: Record<string, "accent" | "dark" | "success" | "warning" | "muted" | "outline"> = {
  pending_payment: "warning",
  confirmed: "success",
  processing: "accent",
  shipped: "dark",
  in_transit: "accent",
  delivered: "success",
  cancelled: "muted",
  expired: "muted",
  needs_refund: "warning",
};

export default async function AccountPage({ params }: AccountPageProps) {
  const { locale } = await params;
  if (!isLocale(locale)) return null;

  const user = await getCurrentUser();
  if (!user) {
    redirect(`/${locale}/login?returnTo=${encodeURIComponent(`/${locale}/account`)}`);
  }

  const dictionary = getDictionary(locale);
  const orders = listOrdersForUser(user.id);
  const latest = orders[0];
  const savedAddress = getCustomerAddress(user.id) ?? latest?.customer ?? null;
  const activeCount = orders.filter((order) =>
    ["pending_payment", "confirmed", "processing", "shipped", "in_transit"].includes(order.status),
  ).length;

  return (
    <div className="bg-canvas">
      <div className="mx-auto w-full max-w-[1440px] px-4 py-10 sm:px-6 lg:px-10 lg:py-14">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-hairline-soft pb-6">
          <div>
            <h1 className="text-h1 font-semibold text-ink">{dictionary.account.title}</h1>
            <p className="mt-2 max-w-xl text-sm leading-6 text-muted">
              {user.fullName} · {dictionary.account.subtitle}
            </p>
          </div>
          <SignOutButton locale={locale} />
        </div>

        <div className="mt-8 grid gap-8 lg:grid-cols-[320px_minmax(0,1fr)]">
          <aside className="space-y-4">
            <div className="rounded-none border border-line bg-canvas p-6">
              <div className="flex items-center gap-3">
                <span className="grid size-12 place-items-center rounded-full bg-ink text-sm font-semibold text-white">
                  {user.fullName.slice(0, 2).toUpperCase()}
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-ink">{user.fullName}</p>
                  <p className="truncate text-xs text-muted">{user.email}</p>
                </div>
              </div>
              <dl className="mt-5 space-y-3 border-t border-hairline-soft pt-4 text-xs">
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-muted">{dictionary.account.orderStatus.delivered}</dt>
                  <dd className="font-semibold tabular-nums text-ink">
                    {orders.filter((order) => order.status === "delivered").length}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-muted">{dictionary.admin.pendingCount}</dt>
                  <dd className="font-semibold tabular-nums text-ink">{activeCount}</dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-muted">{dictionary.account.orders}</dt>
                  <dd className="font-semibold tabular-nums text-ink">{orders.length}</dd>
                </div>
              </dl>
              <p className="mt-4 border-t border-hairline-soft pt-3 text-xs text-muted">
                {dictionary.account.memberSince.replace("{date}", formatDate(locale, user.createdAt))}
              </p>
            </div>

            {savedAddress ? (
              <div className="rounded-none border border-line bg-canvas p-6">
                <h2 className="flex items-center gap-2 text-sm font-medium text-ink">
                  <MapPin aria-hidden="true" className="size-4 text-ink" />
                  {dictionary.account.defaultAddress}
                </h2>
                <address className="mt-3 space-y-0.5 text-xs not-italic leading-6 text-muted">
                  <p className="font-medium text-ink">{savedAddress.fullName}</p>
                  <p>{savedAddress.addressLine}</p>
                  <p>
                    {savedAddress.district}, {savedAddress.city}
                    {savedAddress.postalCode ? ` ${savedAddress.postalCode}` : ""}
                  </p>
                  <p dir="ltr" className="inline-block font-mono text-xs text-muted">
                    {savedAddress.phone}
                  </p>
                </address>
              </div>
            ) : null}

            <div className="rounded-none bg-stage p-6">
              <h2 className="flex items-center gap-2 text-sm font-medium text-ink">
                <UserRound aria-hidden="true" className="size-4" />
                {dictionary.account.profile}
              </h2>
              <p className="mt-2 text-xs leading-6 text-muted">{dictionary.auth.demoNote}</p>
              <Link
                href={`/${locale}/track`}
                className={buttonStyles({ variant: "outline", size: "sm", className: "mt-4 w-full" })}
              >
                <PackageSearch aria-hidden="true" className="size-4" />
                {dictionary.track.title}
              </Link>
            </div>
          </aside>

          <section>
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-lg font-medium text-ink">{dictionary.account.orders}</h2>
              <Link href={`/${locale}/shop`} className={buttonStyles({ variant: "ghost", size: "sm" })}>
                <ShoppingBag aria-hidden="true" className="size-4" />
                {dictionary.cart.continueShopping}
              </Link>
            </div>

            {orders.length === 0 ? (
              <EmptyState
                className="mt-4"
                icon={<Package aria-hidden="true" className="size-5" />}
                title={dictionary.account.noOrders}
                description={dictionary.account.noOrdersBody}
                action={
                  <Link href={`/${locale}/shop`} className={buttonStyles({ size: "sm" })}>
                    {dictionary.cart.continueShopping}
                  </Link>
                }
              />
            ) : (
              <ul className="mt-4 space-y-4">
                {orders.map((order) => (
                  <li key={order.id} className="rounded-none border border-line bg-canvas">
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-hairline-soft px-5 py-4">
                      <div>
                        <p className="text-xs font-medium text-muted">
                          {dictionary.account.orderNumber} #{order.orderNumber}
                        </p>
                        <p className="mt-1 text-xs text-muted">{formatDate(locale, order.placedAt)}</p>
                      </div>
                      <div className="flex items-center gap-2.5">
                        <Badge variant={STATUS_VARIANT[order.status] ?? "outline"}>
                          {dictionary.account.orderStatus[order.status] ?? order.status}
                        </Badge>
                        <span className="tracking-code text-xs text-ink">{order.trackingCode}</span>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-4 px-5 py-4">
                      <ul className="flex items-center gap-2">
                        {order.items.slice(0, 4).map((item) => (
                          <li key={item.sku} className="w-14">
                            <JerseyImage
                              src={item.image}
                              alt={locale === "ar" ? item.nameAr : item.nameTr}
                              clubSlug={item.clubSlug}
                              sizes="56px"
                            />
                          </li>
                        ))}
                      </ul>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-xs font-medium text-ink">
                          {order.items.map((item) => (locale === "ar" ? item.nameAr : item.nameTr)).join(" · ")}
                        </p>
                        <p className="mt-1 text-xs text-muted">
                          {dictionary.common.items.replace(
                            "{count}",
                            String(order.items.reduce((sum, item) => sum + item.quantity, 0)),
                          )}
                        </p>
                      </div>
                      <div className="text-end">
                        <p className="text-sm font-semibold tabular-nums text-ink">
                          {formatKurus(locale, order.totalKurus)}
                        </p>
                        <Link
                          href={`/${locale}/track?code=${order.trackingCode}`}
                          className="mt-1 inline-block text-xs font-medium text-ink underline underline-offset-4 hover:text-charcoal"
                        >
                          {dictionary.account.viewOrder}
                        </Link>
                      </div>
                    </div>

                    {canCustomerCancel(order.status) ? (
                      <div className="flex justify-end border-t border-hairline-soft px-5 py-3">
                        <CancelOrderButton locale={locale} orderId={order.id} orderNumber={order.orderNumber} />
                      </div>
                    ) : null}
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
