import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { CheckoutView } from "@/components/checkout/checkout-view";
import { isLocale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { getCurrentUser } from "@/lib/services/local/auth";
import { getCustomerAddress, listOrdersForUser } from "@/lib/services/local/store";
import type { CustomerDetails } from "@/lib/services/types";

type CheckoutPageProps = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({ params }: CheckoutPageProps): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const dictionary = getDictionary(locale);
  return { title: dictionary.checkout.title, robots: { index: false } };
}

export default async function CheckoutPage({ params }: CheckoutPageProps) {
  const { locale } = await params;
  if (!isLocale(locale)) return null;

  const user = await getCurrentUser();
  if (!user) {
    redirect(`/${locale}/login?returnTo=${encodeURIComponent(`/${locale}/checkout`)}`);
  }

  const dictionary = getDictionary(locale);
  const savedAddress = getCustomerAddress(user.id);
  const previous = listOrdersForUser(user.id)[0];

  const initialCustomer: CustomerDetails =
    savedAddress ??
    (previous
      ? { ...previous.customer }
      : {
          fullName: user.fullName,
          phone: "",
          email: user.email,
          city: "",
          district: "",
          addressLine: "",
        });

  return (
    <div className="bg-canvas">
      <div className="mx-auto w-full max-w-[1440px] px-4 py-10 sm:px-6 lg:px-10 lg:py-14">
        <div className="border-b border-hairline-soft pb-6">
          <h1 className="text-h1 font-semibold text-ink">{dictionary.checkout.title}</h1>
          <p className="mt-2 max-w-xl text-sm leading-6 text-muted">{dictionary.checkout.subtitle}</p>
        </div>
        <div className="mt-8">
          <CheckoutView
            locale={locale}
            user={{ id: user.id, email: user.email, fullName: user.fullName }}
            initialCustomer={initialCustomer}
          />
        </div>
      </div>
    </div>
  );
}
