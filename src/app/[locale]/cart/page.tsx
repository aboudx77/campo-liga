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
    <div className="bg-canvas">
      <div className="mx-auto w-full max-w-[1440px] px-4 py-10 sm:px-6 lg:px-10 lg:py-14">
        <div className="border-b border-hairline-soft pb-6">
          <h1 className="text-h1 font-semibold text-ink">{dictionary.cart.title}</h1>
          <p className="mt-2 max-w-xl text-sm leading-6 text-muted">{dictionary.cart.demoNotice}</p>
        </div>
        <div className="mt-8">
          <CartPageView locale={locale} />
        </div>
      </div>
    </div>
  );
}
