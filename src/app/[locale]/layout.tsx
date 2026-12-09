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
import { isLocale, localeDirection, locales, type Locale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";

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
    metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"),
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

  return (
    <html lang={normalized} dir={localeDirection[normalized]} suppressHydrationWarning>
      <body>
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-[100] focus:rounded-md focus:bg-ink focus:px-4 focus:py-2 focus:text-sm focus:text-white"
        >
          {normalized === "ar" ? "تخطَّ إلى المحتوى" : "İçeriğe geç"}
        </a>
        <div className="flex min-h-dvh flex-col">
          <header className="sticky top-0 z-40 border-b border-line/80 bg-canvas/90 backdrop-blur-md">
            <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between px-5 sm:px-8">
              <a href={`/${normalized}`} className="flex items-center gap-2.5">
                <span className="grid size-9 place-items-center rounded-full bg-ink text-[11px] font-bold tracking-wide text-white">
                  CL
                </span>
                <span className="flex flex-col leading-none">
                  <span className="text-[15px] font-bold tracking-tight text-ink">
                    {dictionary.brand.latin}
                  </span>
                  <span className="mt-1 text-[11px] text-muted">{dictionary.brand.name}</span>
                </span>
              </a>
              <nav className="flex items-center gap-5 text-sm font-medium text-ink">
                <a className="transition-colors hover:text-accent" href={`/${normalized}/shop`}>
                  {dictionary.nav.shop}
                </a>
                <a className="transition-colors hover:text-accent" href={`/${normalized}/track`}>
                  {dictionary.nav.track}
                </a>
                <a
                  className="rounded-full border border-line px-3 py-1.5 text-xs font-semibold transition-colors hover:border-ink hover:bg-white"
                  href={normalized === "ar" ? "/tr" : "/ar"}
                  hrefLang={normalized === "ar" ? "tr" : "ar"}
                >
                  {normalized === "ar" ? "Türkçe" : "العربية"}
                </a>
              </nav>
            </div>
          </header>
          <main id="main" className="flex-1">
            {children}
          </main>
          <footer className="border-t border-line bg-canvas">
            <div className="mx-auto flex w-full max-w-7xl flex-col gap-2 px-5 py-8 text-xs text-muted sm:flex-row sm:items-center sm:justify-between sm:px-8">
              <span>
                © {new Date().getFullYear()} {dictionary.brand.latin}. {dictionary.brand.name}
              </span>
              <span>{dictionary.common.freeShipping}</span>
            </div>
          </footer>
        </div>
      </body>
    </html>
  );
}
