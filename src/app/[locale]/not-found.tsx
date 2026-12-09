"use client";

import { usePathname } from "next/navigation";
import { ArrowLeft, Compass, Home, PackageSearch } from "lucide-react";
import { buttonStyles } from "@/components/ui/button";
import { getDictionary } from "@/lib/i18n/dictionaries";
import type { Locale } from "@/lib/i18n/config";

function resolveLocale(pathname: string | null): Locale {
  const candidate = pathname?.split("/")[1];
  return candidate === "tr" ? "tr" : "ar";
}

export default function LocaleNotFound() {
  const pathname = usePathname();
  const locale = resolveLocale(pathname);
  const dictionary = getDictionary(locale);
  const isArabic = locale === "ar";

  return (
    <div className="mx-auto flex min-h-[70vh] w-full max-w-7xl items-center px-5 py-16 sm:px-8">
      <div className="grid w-full items-center gap-12 lg:grid-cols-[minmax(0,1fr)_420px]">
        <div>
          <p className="eyebrow">CAMPO LIGA · 404</p>
          <p
            aria-hidden="true"
            className="mt-4 font-mono text-[clamp(5rem,18vw,12rem)] font-semibold leading-none tracking-tighter text-line"
          >
            404
          </p>
          <h1 className="mt-2 text-h1 font-bold text-ink">
            {isArabic ? "ضاعت الكرة خارج الملعب." : "Top saha dışına çıktı."}
          </h1>
          <p className="mt-4 max-w-lg text-[15px] leading-8 text-muted">
            {dictionary.errors.notFoundBody}
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <a href={`/${locale}`} className={buttonStyles({ variant: "primary", size: "md" })}>
              <Home aria-hidden="true" className="size-4" />
              {dictionary.common.backHome}
            </a>
            <a href={`/${locale}/shop`} className={buttonStyles({ variant: "secondary", size: "md" })}>
              <Compass aria-hidden="true" className="size-4" />
              {dictionary.nav.shop}
            </a>
            <a href={`/${locale}/track`} className={buttonStyles({ variant: "ghost", size: "md" })}>
              <PackageSearch aria-hidden="true" className="size-4" />
              {dictionary.nav.track}
            </a>
          </div>
        </div>

        <div className="stage-spotlight relative overflow-hidden rounded-2xl border border-line p-8">
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-muted">
            {isArabic ? "اقتراحات للعودة" : "Dönüş için öneriler"}
          </p>
          <div className="mt-6 space-y-3">
            {[
              { label: dictionary.nav.shop, href: `/${locale}/shop` },
              { label: dictionary.nav.track, href: `/${locale}/track` },
              { label: dictionary.policies.shippingTitle, href: `/${locale}/policies/shipping` },
              { label: dictionary.nav.account, href: `/${locale}/account` },
            ].map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="flex items-center justify-between rounded-xl border border-line bg-surface px-4 py-3 text-sm font-medium text-ink transition-colors hover:border-ink"
              >
                {link.label}
                <ArrowLeft
                  aria-hidden="true"
                  className="size-4 text-muted rtl:rotate-180"
                />
              </a>
            ))}
          </div>
          <p className="mt-8 font-mono text-[10px] uppercase tracking-[0.18em] text-muted">
            {dictionary.common.showcaseNotice}
          </p>
        </div>
      </div>
    </div>
  );
}
