import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PolicyLayout } from "@/components/policies/policy-layout";
import { isLocale, type Locale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";

type PolicyPageProps = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({ params }: PolicyPageProps): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const dictionary = getDictionary(locale);
  return {
    title: dictionary.policies.shippingTitle,
    description: dictionary.policies.shippingIntro,
  };
}

export default async function ShippingPolicyPage({ params }: PolicyPageProps) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const normalized = locale as Locale;
  const dictionary = getDictionary(normalized);

  return (
    <PolicyLayout
      locale={normalized}
      title={dictionary.policies.shippingTitle}
      intro={dictionary.policies.shippingIntro}
      sections={dictionary.policies.shippingSections}
      lastUpdated={dictionary.policies.lastUpdated}
      backToShop={dictionary.policies.backToShop}
      backHref={`/${normalized}/shop`}
      otherLabel={dictionary.policies.termsTitle}
      otherHref={`/${normalized}/policies/terms`}
      helpTitle={dictionary.track.needHelp}
      helpBody={dictionary.track.needHelpBody}
      asideTitle={dictionary.footer.legalTitle}
    />
  );
}
