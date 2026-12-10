import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ClubCrest } from "@/components/club-crest";
import { ProductCard } from "@/components/product-card";
import { ProductPurchase } from "@/components/product/product-purchase";
import { getProduct, listProducts, lowestPrice } from "@/lib/catalog/products";
import { getClub } from "@/lib/catalog/clubs";
import { getStockSnapshot } from "@/lib/services/local/store";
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
    description: `${product.name[locale]} | ${dictionary.product.chooseVariant}`,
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
  const allSnapshots = getStockSnapshot();
  const liveStock = Object.fromEntries(
    allSnapshots
      .filter((snapshot) => snapshot.productSlug === product.slug)
      .map((snapshot) => [snapshot.sku, snapshot.available]),
  );
  const clubStock = Object.fromEntries(
    allSnapshots
      .filter((snapshot) => snapshot.sku.startsWith(club?.shortCode ?? ""))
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
    <div className="bg-canvas">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }}
      />

      <div className="mx-auto w-full max-w-[1440px] px-4 py-8 sm:px-6 lg:px-10 lg:py-12">
        <ProductPurchase
          product={product}
          locale={locale}
          dictionary={dictionary}
          initialStock={liveStock}
        />
      </div>

      {related.length > 0 ? (
        <section className="border-t border-line bg-canvas py-12">
          <div className="mx-auto w-full max-w-[1440px] px-4 sm:px-6 lg:px-10">
            <div className="flex items-end justify-between gap-4">
              <div className="flex items-center gap-3">
                {club ? <ClubCrest club={club} size={28} decorative /> : null}
                <h2 className="text-h2 font-medium text-ink">
                  {club?.name[locale] ?? dictionary.product.club}
                </h2>
              </div>
              <Link
                href={`/${locale}/shop?club=${product.clubSlug}`}
                className="text-sm font-medium text-ink underline underline-offset-4 transition-colors hover:text-charcoal"
              >
                {dictionary.common.viewAll}
              </Link>
            </div>
            <div className="mt-6 grid grid-cols-1 gap-x-3 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((item) => (
                <ProductCard
                  key={item.slug}
                  product={item}
                  locale={locale}
                  dictionary={dictionary}
                  stockBySku={clubStock}
                />
              ))}
            </div>
          </div>
        </section>
      ) : null}
    </div>
  );
}
