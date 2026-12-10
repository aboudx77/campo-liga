import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import {
  AlertTriangle,
  BarChart3,
  Boxes,
  ClipboardList,
  Lock,
  Package,
  Truck,
} from "lucide-react";
import { AdminInventory, type AdminStockRow } from "@/components/admin/admin-inventory";
import { AdminOrders, type AdminOrderRow } from "@/components/admin/admin-orders";
import { SignOutButton } from "@/components/account/account-actions";
import { JerseyImage } from "@/components/jersey-image";
import { Badge } from "@/components/ui/badge";
import { buttonStyles } from "@/components/ui/button";
import { categoryLabel, versionLabel } from "@/lib/catalog/labels";
import { PRODUCTS, lowestPrice } from "@/lib/catalog/products";
import { getClub } from "@/lib/catalog/clubs";
import { formatKurus } from "@/lib/business/pricing";
import { isDemoModeEnabled } from "@/lib/auth/demo-mode";
import { isLocale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { getCurrentUser } from "@/lib/services/local/auth";
import { getStockSnapshot, listAllOrders } from "@/lib/services/local/store";

type AdminPageProps = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({ params }: AdminPageProps): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const dictionary = getDictionary(locale);
  return { title: dictionary.meta.adminTitle, robots: { index: false } };
}

const PAID_STATUSES = new Set(["confirmed", "processing", "shipped", "in_transit", "delivered"]);
const ACTIVE_STATUSES = new Set(["pending_payment", "confirmed", "processing"]);

export default async function AdminPage({ params }: AdminPageProps) {
  const { locale } = await params;
  if (!isLocale(locale)) return null;

  const user = await getCurrentUser();
  if (!user) {
    redirect(`/${locale}/login?returnTo=${encodeURIComponent(`/${locale}/admin`)}`);
  }

  const dictionary = getDictionary(locale);

  if (user.role !== "admin") {
    return (
      <div className="bg-canvas">
        <div className="mx-auto flex min-h-[70vh] w-full max-w-2xl flex-col items-center justify-center px-4 py-16 text-center sm:px-6">
          <span className="grid size-14 place-items-center rounded-full bg-stage text-ink">
            <Lock aria-hidden="true" className="size-6" />
          </span>
          <h1 className="mt-6 text-h1 font-semibold tracking-tight text-ink">{dictionary.admin.accessDenied}</h1>
          <p className="mt-3 max-w-md text-sm leading-6 text-muted">{dictionary.admin.accessDeniedBody}</p>
          {isDemoModeEnabled() ? (
            <Link
              href={`/${locale}/login?returnTo=${encodeURIComponent(`/${locale}/admin`)}`}
              className="mt-5 text-sm font-medium text-ink underline underline-offset-4 hover:text-charcoal"
            >
              {dictionary.admin.demoAdminHint}
            </Link>
          ) : null}
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              href={`/${locale}/login?returnTo=${encodeURIComponent(`/${locale}/admin`)}`}
              className={buttonStyles({ size: "md" })}
            >
              {dictionary.nav.login}
            </Link>
            <Link href={`/${locale}`} className={buttonStyles({ variant: "secondary", size: "md" })}>
              {dictionary.common.backHome}
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const orders = listAllOrders();
  const snapshots = getStockSnapshot();

  const revenue = orders
    .filter((order) => PAID_STATUSES.has(order.status))
    .reduce((sum, order) => sum + order.totalKurus, 0);
  const activeCount = orders.filter((order) => ACTIVE_STATUSES.has(order.status)).length;
  const lowStock = snapshots.filter((snapshot) => snapshot.available > 0 && snapshot.available <= 3).length;

  const orderRows: AdminOrderRow[] = orders.map((order) => {
    const lastEvent = order.events[order.events.length - 1];
    return {
      id: order.id,
      orderNumber: order.orderNumber,
      status: order.status,
      trackingCode: order.trackingCode,
      placedAt: order.placedAt,
      totalKurus: order.totalKurus,
      itemsCount: order.items.reduce((sum, item) => sum + item.quantity, 0),
      customerName: order.customer.fullName,
      customerCity: order.customer.city,
      customerEmail: order.email,
      currentLocation: lastEvent?.location ?? null,
      lastUpdate: lastEvent?.occurredAt ?? null,
    };
  });

  const stockRows: AdminStockRow[] = snapshots.map((snapshot) => {
    const product = PRODUCTS.find((candidate) => candidate.slug === snapshot.productSlug);
    const club = getClub(snapshot.clubSlug);
    return {
      sku: snapshot.sku,
      productName: product?.name[locale] ?? snapshot.productSlug,
      clubName: club?.name[locale] ?? snapshot.clubSlug,
      variantLabel: `${categoryLabel(dictionary, snapshot.category)} · ${versionLabel(
        dictionary,
        snapshot.version,
      )} · ${snapshot.size}`,
      stock: snapshot.stock,
      reserved: snapshot.reserved,
      available: snapshot.available,
    };
  });

  const kpis = [
    {
      label: dictionary.admin.kpis.revenue,
      value: formatKurus(locale, revenue),
      icon: BarChart3,
      tone: "text-success",
    },
    {
      label: dictionary.admin.kpis.orders,
      value: String(orders.length),
      icon: ClipboardList,
      tone: "text-ink",
    },
    {
      label: dictionary.admin.kpis.pending,
      value: String(activeCount),
      icon: Truck,
      tone: "text-accent",
    },
    {
      label: dictionary.admin.kpis.lowStock,
      value: String(lowStock),
      icon: AlertTriangle,
      tone: "text-warning",
    },
  ] as const;

  return (
    <div className="bg-canvas">
      <div className="mx-auto w-full max-w-[1440px] px-4 py-10 sm:px-6 lg:px-10 lg:py-14">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-hairline-soft pb-6">
          <div>
            <h1 className="text-h1 font-semibold text-ink">{dictionary.admin.title}</h1>
            <p className="mt-2 max-w-xl text-sm leading-6 text-muted">{dictionary.admin.subtitle}</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Link href={`/${locale}/shop`} className={buttonStyles({ variant: "secondary", size: "sm" })}>
              <Package aria-hidden="true" className="size-4" />
              {dictionary.admin.viewStore}
            </Link>
            <SignOutButton locale={locale} variant="ghost" />
          </div>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {kpis.map((kpi) => (
            <div key={kpi.label} className="rounded-none border border-line bg-stage p-5">
              <div className="flex items-center justify-between">
                <p className="text-xs font-medium text-muted">{kpi.label}</p>
                <kpi.icon aria-hidden="true" className={`size-4 ${kpi.tone}`} />
              </div>
              <p className="mt-3 text-2xl font-semibold tabular-nums tracking-tight text-ink">{kpi.value}</p>
            </div>
          ))}
        </div>

        <nav
          aria-label={dictionary.admin.title}
          className="mt-8 flex flex-wrap items-center gap-2 border-b border-line pb-4"
        >
          {[
            { href: "#orders", label: dictionary.admin.orders },
            { href: "#inventory", label: dictionary.admin.inventory },
            { href: "#products", label: dictionary.admin.products },
          ].map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="rounded-full border border-line bg-canvas px-4 py-1.5 text-xs font-medium text-ink transition-colors duration-150 hover:border-ink hover:bg-stage"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="mt-8">
          <AdminOrders locale={locale} orders={orderRows} />
        </div>

        <div className="mt-14">
          <AdminInventory locale={locale} rows={stockRows} />
        </div>

        <section id="products" aria-labelledby="admin-products-title" className="mt-14">
          <div className="flex items-end justify-between gap-4">
            <div>
              <h2 id="admin-products-title" className="text-h3 font-semibold text-ink">
                {dictionary.admin.productsTitle}
              </h2>
              <p className="mt-1 text-xs leading-6 text-muted">{dictionary.admin.productsSubtitle}</p>
            </div>
            <Badge variant="outline">
              <Boxes aria-hidden="true" className="size-3.5" />
              {PRODUCTS.length}
            </Badge>
          </div>

          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {PRODUCTS.map((product) => (
              <div
                key={product.slug}
                className="flex items-center gap-3 rounded-none border border-line bg-canvas p-3"
              >
                <div className="w-16 shrink-0">
                  <JerseyImage
                    src={product.image}
                    alt={product.name[locale]}
                    clubSlug={product.clubSlug}
                    sizes="64px"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="line-clamp-2 text-xs font-medium leading-5 text-ink">
                    {product.name[locale]}
                  </p>
                  <p className="mt-1 text-[11px] text-muted">
                    {dictionary.common.kits[product.kit]} · {product.variants.length} SKU
                  </p>
                  <p className="mt-0.5 text-[11px] font-semibold tabular-nums text-ink">
                    {formatKurus(locale, lowestPrice(product, "fan"))}
                  </p>
                </div>
                <Badge variant="success">{dictionary.admin.active}</Badge>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
