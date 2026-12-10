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
  const products = listProducts();
  const initialStock = Object.fromEntries(
    getStockSnapshot().map((snapshot) => [snapshot.sku, snapshot.available]),
  );

  return (
    <div className="bg-canvas">
      <Suspense
        fallback={
          <div className="mx-auto w-full max-w-[1440px] px-4 py-6 sm:px-6 lg:px-10">
            <div className="mb-6 flex h-14 items-center justify-between border-b border-hairline-soft">
              <div className="h-7 w-36 animate-pulse rounded-none bg-hairline-soft" />
              <div className="h-7 w-40 animate-pulse rounded-none bg-hairline-soft" />
            </div>
            <div className="grid grid-cols-1 gap-x-3 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, index) => (
                <ProductCardSkeleton key={index} />
              ))}
            </div>
          </div>
        }
      >
        <ShopBrowser locale={locale} products={products} initialStock={initialStock} />
      </Suspense>
    </div>
  );
}
