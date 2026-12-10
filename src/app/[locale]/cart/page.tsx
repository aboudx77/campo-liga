import type { Metadata } from "next";
import { CartPageView } from "@/components/cart/cart-page-view";
import { isLocale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";

type CartPageProps = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({ params }: CartPageProps): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const dictionary = getDictionary(locale);
  return { title: dictionary.cart.title, robots: { index: false } };
}

export default async function CartPage({ params }: CartPageProps) {
  const { locale } = await params;
  if (!isLocale(locale)) return null;
  const dictionary = getDictionary(locale);

  return (
    <div className="mx-auto w-full max-w-7xl px-5 py-12 sm:px-8 sm:py-16">
      <h1 className="text-h1 font-bold text-ink">{dictionary.cart.title}</h1>
      <p className="mt-3 max-w-xl text-sm leading-7 text-muted">{dictionary.cart.demoNotice}</p>
      <div className="mt-10">
        <CartPageView locale={locale} />
      </div>
    </div>
  );
}
