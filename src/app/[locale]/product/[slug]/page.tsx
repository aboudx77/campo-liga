import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { ProductPurchase } from "@/components/product/product-purchase";
import { JerseyImage } from "@/components/jersey-image";
import { Badge } from "@/components/ui/badge";
import { getProduct, listProducts, lowestPrice } from "@/lib/catalog/products";
import { getClub } from "@/lib/catalog/clubs";
import { getStockSnapshot } from "@/lib/services/local/store";
import { formatKurus } from "@/lib/business/pricing";
import { isLocale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { serializeJsonLd } from "@/lib/utils/json-ld";

type ProductPageProps = {
  params: Promise<{ locale: string; slug: string }>;
};

export async function generateMetadata({ params }: ProductPageProps): Promise<Metadata> {
  const { locale, slug } = await params;
  const product = getProduct(slug);
  if (!isLocale(locale) || !product) return {};
  const dictionary = getDictionary(locale);
  return {
    title: product.name[locale],
    description: `${product.name[locale]} — ${dictionary.product.chooseVariant}`,
    openGraph: {
      title: product.name[locale],
      description: dictionary.meta.homeDescription,
      images: [{ url: product.image }],
    },
  };
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { locale, slug } = await params;
  if (!isLocale(locale)) notFound();
  const product = getProduct(slug);
  if (!product) notFound();

  const dictionary = getDictionary(locale);
  const club = getClub(product.clubSlug);
  const Arrow = locale === "ar" ? ArrowLeft : ArrowRight;
  const liveStock = Object.fromEntries(
    getStockSnapshot()
      .filter((snapshot) => snapshot.productSlug === product.slug)
      .map((snapshot) => [snapshot.sku, snapshot.available]),
  );
  const related = listProducts().filter(
    (candidate) => candidate.clubSlug === product.clubSlug && candidate.slug !== product.slug,
  );
  const fanPrice = lowestPrice(product, "fan");

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name[locale],
    image: [product.image],
    description: dictionary.product.detailsBody,
    sku: product.variants[0]?.sku ?? product.slug,
    brand: { "@type": "Brand", name: "CAMPO LIGA" },
    offers: {
      "@type": "AggregateOffer",
      priceCurrency: "TRY",
      lowPrice: (fanPrice / 100).toFixed(2),
      highPrice: (lowestPrice(product, "player") / 100).toFixed(2),
      availability: "https://schema.org/InStock",
    },
  };

  return (
    <div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }}
      />

      <div className="mx-auto w-full max-w-7xl px-5 py-10 sm:px-8 sm:py-14">
        <ProductPurchase
          product={product}
          locale={locale}
          dictionary={dictionary}
          initialStock={liveStock}
        />
      </div>

      {related.length > 0 ? (
        <section className="border-t border-line bg-surface">
          <div className="mx-auto w-full max-w-7xl px-5 py-12 sm:px-8">
            <div className="flex items-end justify-between gap-4">
              <div>
                <p className="eyebrow">{club?.name[locale] ?? dictionary.product.club}</p>
                <h2 className="mt-2 text-h3 font-bold tracking-tight text-ink">
                  {dictionary.common.viewAll} — {dictionary.product.kit}
                </h2>
              </div>
              <Link
                href={`/${locale}/shop?club=${product.clubSlug}`}
                className="text-xs font-semibold text-accent hover:underline"
              >
                {dictionary.common.viewAll}
              </Link>
            </div>
            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((item) => (
                <Link
                  key={item.slug}
                  href={`/${locale}/product/${item.slug}`}
                  className="group flex items-center gap-4 rounded-2xl border border-line bg-canvas p-3 transition-colors hover:border-ink"
                >
                  <JerseyImage
                    src={item.image}
                    alt={item.name[locale]}
                    clubSlug={item.clubSlug}
                    sizes="96px"
                    className="w-24 shrink-0"
                  />
                  <div className="min-w-0">
                    <Badge variant="muted">{dictionary.common.kits[item.kit]}</Badge>
                    <p className="mt-2 line-clamp-2 text-sm font-semibold leading-6 text-ink transition-colors group-hover:text-accent">
                      {item.name[locale]}
                    </p>
                    <p className="mt-1 text-xs tabular text-muted">
                      {dictionary.common.from} {formatKurus(locale, lowestPrice(item, "fan"))}
                    </p>
                  </div>
                  <Arrow aria-hidden="true" className="ms-auto size-4 shrink-0 text-muted" />
                </Link>
              ))}
            </div>
          </div>
        </section>
      ) : null}
    </div>
  );
}
