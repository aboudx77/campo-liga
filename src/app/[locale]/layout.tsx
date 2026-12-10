import type { Metadata } from "next";
import { notFound } from "next/navigation";
import "@fontsource/ibm-plex-sans-arabic/400.css";
import "@fontsource/ibm-plex-sans-arabic/500.css";
import "@fontsource/ibm-plex-sans-arabic/600.css";
import "@fontsource/ibm-plex-sans-arabic/700.css";
import "@fontsource/plus-jakarta-sans/400.css";
import "@fontsource/plus-jakarta-sans/500.css";
import "@fontsource/plus-jakarta-sans/600.css";
import "@fontsource/plus-jakarta-sans/700.css";
import "@fontsource/plus-jakarta-sans/800.css";
import "@fontsource/jetbrains-mono/400.css";
import "@fontsource/jetbrains-mono/500.css";
import "@fontsource/jetbrains-mono/600.css";
import "../globals.css";
import { CartDrawer } from "@/components/cart-drawer";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { isLocale, localeDirection, locales, type Locale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { serializeJsonLd } from "@/lib/utils/json-ld";
import { getSiteUrl } from "@/lib/utils/site-url";

type LocaleLayoutProps = {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
};

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: Omit<LocaleLayoutProps, "children">): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const dictionary = getDictionary(locale);
  return {
    metadataBase: new URL(getSiteUrl()),
    title: {
      default: `${dictionary.brand.name} — ${dictionary.brand.latin}`,
      template: `%s | ${dictionary.brand.latin}`,
    },
    description: dictionary.brand.tagline,
    applicationName: dictionary.brand.latin,
    icons: {
      icon: [{ url: "/brand/favicon.svg", type: "image/svg+xml" }],
      shortcut: "/brand/favicon.svg",
      apple: [{ url: "/brand/apple-icon.png", sizes: "180x180", type: "image/png" }],
    },
    openGraph: {
      title: `${dictionary.brand.name} — ${dictionary.brand.latin}`,
      description: dictionary.brand.description,
      type: "website",
      locale: locale === "ar" ? "ar_TR" : "tr_TR",
      siteName: dictionary.brand.latin,
      images: [
        {
          url: "/brand/og-image.png",
          width: 1200,
          height: 630,
          alt: `${dictionary.brand.latin} — ${dictionary.brand.tagline}`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${dictionary.brand.name} — ${dictionary.brand.latin}`,
      description: dictionary.brand.tagline,
      images: ["/brand/og-image.png"],
    },
    robots: {
      index: true,
      follow: true,
    },
  };
}

export default async function LocaleLayout({ children, params }: LocaleLayoutProps) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  const normalized = locale as Locale;
  const dictionary = getDictionary(normalized);
  const organizationJsonLd = {
    "@context": "https://schema.org",
    "@type": "Store",
    name: dictionary.brand.latin,
    alternateName: dictionary.brand.name,
    url: getSiteUrl(),
    currenciesAccepted: "TRY",
    areaServed: "TR",
  };

  return (
    <html lang={normalized} dir={localeDirection[normalized]} suppressHydrationWarning>
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: serializeJsonLd(organizationJsonLd) }}
        />
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-[100] focus:rounded-md focus:bg-ink focus:px-4 focus:py-2 focus:text-sm focus:text-white"
        >
          {normalized === "ar" ? "تخطَّ إلى المحتوى" : "İçeriğe geç"}
        </a>
        <div className="flex min-h-dvh flex-col">
          <SiteHeader locale={normalized} />
          <main id="main" className="flex-1">
            {children}
          </main>
          <SiteFooter locale={normalized} />
          <CartDrawer locale={normalized} />
        </div>
      </body>
    </html>
  );
}
