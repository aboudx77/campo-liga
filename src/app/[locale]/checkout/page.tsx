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
    <div className="mx-auto w-full max-w-7xl px-5 py-12 sm:px-8 sm:py-16">
      <p className="eyebrow">CAMPO LIGA · {dictionary.checkout.securePayment}</p>
      <h1 className="mt-3 text-h1 font-bold tracking-tight text-ink">{dictionary.checkout.title}</h1>
      <p className="mt-3 max-w-xl text-sm leading-7 text-muted">{dictionary.checkout.subtitle}</p>
      <div className="mt-10">
        <CheckoutView
          locale={locale}
          user={{ id: user.id, email: user.email, fullName: user.fullName }}
          initialCustomer={initialCustomer}
        />
      </div>
    </div>
  );
}
