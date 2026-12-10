import Link from "next/link";
import { CLUBS } from "@/lib/catalog/clubs";
import { getDictionary } from "@/lib/i18n/dictionaries";
import type { Locale } from "@/lib/i18n/config";
import { cn } from "@/lib/utils/cn";

export function SiteFooter({ locale }: { locale: Locale }) {
  const dictionary = getDictionary(locale);
  const year = new Date().getFullYear();
  const topClubs = CLUBS.slice(0, 5);

  return (
    <footer className="rounded-none border-t border-line bg-canvas">
      <div className="mx-auto w-full max-w-[1440px] px-4 py-12 sm:px-6 lg:px-10">
        <div className="grid grid-cols-2 gap-10 lg:grid-cols-4">
          <FooterColumn title={dictionary.footer.shopTitle}>
            <FooterLink href={`/${locale}/shop`}>{dictionary.nav.shop}</FooterLink>
            <FooterLink href={`/${locale}/shop?category=men`}>
              {dictionary.common.categories.men}
            </FooterLink>
            <FooterLink href={`/${locale}/shop?category=women`}>
              {dictionary.common.categories.women}
            </FooterLink>
            <FooterLink href={`/${locale}/shop?category=kids`}>
              {dictionary.common.categories.kids}
            </FooterLink>
          </FooterColumn>

          <FooterColumn title={dictionary.footer.clubsTitle}>
            {topClubs.map((club) => (
              <FooterLink key={club.slug} href={`/${locale}/shop?club=${club.slug}`}>
                {club.name[locale]}
              </FooterLink>
            ))}
          </FooterColumn>

          <FooterColumn title={dictionary.footer.helpTitle}>
            <FooterLink href={`/${locale}/track`}>{dictionary.footer.trackOrder}</FooterLink>
            <FooterLink href={`/${locale}/policies/shipping`}>
              {dictionary.footer.shippingPolicy}
            </FooterLink>
            <FooterLink href={`/${locale}/account`} prefetch={false}>
              {dictionary.footer.account}
            </FooterLink>
            <FooterLink href={`/${locale}/admin`} prefetch={false}>
              {dictionary.footer.admin}
            </FooterLink>
          </FooterColumn>

          <FooterColumn title={dictionary.footer.legalTitle}>
            <FooterLink href={`/${locale}/policies/terms`}>{dictionary.footer.terms}</FooterLink>
            <FooterLink href={`/${locale}/policies/shipping`}>
              {dictionary.policies.shippingTitle}
            </FooterLink>
            <FooterLink href={`/${locale}/design-system`}>{dictionary.designSystem.title}</FooterLink>
          </FooterColumn>
        </div>

        <div className="mt-12 flex flex-col gap-4 border-t border-hairline-soft pt-6 text-xs text-muted sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <p>{dictionary.common.showcaseNotice}</p>
            <p>
              © {year} {dictionary.brand.latin}. {dictionary.footer.rights} ·{" "}
              {dictionary.footer.madeIn}
            </p>
          </div>
          <div className="flex items-center gap-3 font-medium">
            {/* Full document navigation guarantees atomic <html> dir/lang switch across [locale] root layouts */}
            {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
            <a
              href="/ar"
              hrefLang="ar"
              className={cn(
                "transition-colors duration-150 hover:text-ink",
                locale === "ar" ? "text-ink" : "text-muted",
              )}
            >
              العربية
            </a>
            <span aria-hidden="true" className="text-line">
              /
            </span>
            {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
            <a
              href="/tr"
              hrefLang="tr"
              className={cn(
                "transition-colors duration-150 hover:text-ink",
                locale === "tr" ? "text-ink" : "text-muted",
              )}
            >
              Türkçe
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}

function FooterColumn({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h2 className="text-base font-medium text-ink">{title}</h2>
      <ul className="mt-4 space-y-2.5">{children}</ul>
    </div>
  );
}

function FooterLink({
  href,
  prefetch,
  children,
}: {
  href: string;
  prefetch?: boolean;
  children: React.ReactNode;
}) {
  return (
    <li>
      <Link
        href={href}
        prefetch={prefetch}
        className="text-sm font-medium text-muted transition-colors duration-150 hover:text-ink"
      >
        {children}
      </Link>
    </li>
  );
}
