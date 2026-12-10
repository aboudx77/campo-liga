import type { Metadata } from "next";
import { Suspense } from "react";
import { ShopBrowser } from "@/components/shop/shop-browser";
import { ProductCardSkeleton } from "@/components/product-card";
import { listProducts } from "@/lib/catalog/products";
import { getStockSnapshot } from "@/lib/services/local/store";
import { isLocale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";

type ShopPageProps = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({ params }: ShopPageProps): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const dictionary = getDictionary(locale);
  return {
    title: dictionary.meta.shopTitle,
    description: dictionary.meta.shopDescription,
  };
}

export default async function ShopPage({ params }: ShopPageProps) {
  const { locale } = await params;
  if (!isLocale(locale)) return null;
  const dictionary = getDictionary(locale);
  const products = listProducts();
  const initialStock = Object.fromEntries(
    getStockSnapshot().map((snapshot) => [snapshot.sku, snapshot.available]),
  );

  return (
    <div>
      <section className="border-b border-line bg-stage/50">
        <div className="mx-auto w-full max-w-7xl px-5 py-12 sm:px-8 sm:py-16">
          <p className="eyebrow">CAMPO LIGA · 2026/27</p>
          <h1 className="mt-3 text-h1 font-bold tracking-tight text-ink">{dictionary.shop.title}</h1>
          <p className="mt-3 max-w-2xl text-sm leading-7 text-muted">{dictionary.shop.subtitle}</p>
        </div>
      </section>

      <div className="mx-auto w-full max-w-7xl px-5 py-10 sm:px-8">
        <Suspense
          fallback={
            <div className="grid gap-x-5 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, index) => (
                <ProductCardSkeleton key={index} />
              ))}
            </div>
          }
        >
          <ShopBrowser locale={locale} products={products} initialStock={initialStock} />
        </Suspense>
      </div>
    </div>
  );
}
