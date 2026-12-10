import Link from "next/link";
import Image from "next/image";
import { getDictionary } from "@/lib/i18n/dictionaries";
import type { Locale } from "@/lib/i18n/config";

export function SiteFooter({ locale }: { locale: Locale }) {
  const dictionary = getDictionary(locale);
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-line bg-surface">
      <div className="mx-auto w-full max-w-7xl px-5 py-14 sm:px-8">
        <div className="grid gap-10 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div className="max-w-sm">
            <Link href={`/${locale}`} className="flex items-center gap-2.5">
              <Image src="/brand/crest.svg" alt="" width={36} height={36} className="size-9" />
              <span className="flex flex-col leading-none">
                <span className="font-latin text-[17px] font-extrabold text-ink">
                  {dictionary.brand.latin}
                </span>
                {dictionary.brand.name !== dictionary.brand.latin ? (
                  <span className="mt-1 text-[10px] text-muted">{dictionary.brand.name}</span>
                ) : null}
              </span>
            </Link>
            <p className="mt-4 text-sm leading-7 text-muted">{dictionary.footer.aboutBody}</p>
          </div>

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

          <FooterColumn title={dictionary.footer.helpTitle}>
            <FooterLink href={`/${locale}/track`}>{dictionary.footer.trackOrder}</FooterLink>
            <FooterLink href={`/${locale}/policies/shipping`}>
              {dictionary.footer.shippingPolicy}
            </FooterLink>
            <FooterLink href={`/${locale}/account`}>{dictionary.footer.account}</FooterLink>
            <FooterLink href={`/${locale}/admin`}>{dictionary.footer.admin}</FooterLink>
          </FooterColumn>

          <FooterColumn title={dictionary.footer.legalTitle}>
            <FooterLink href={`/${locale}/policies/terms`}>{dictionary.footer.terms}</FooterLink>
            <FooterLink href={`/${locale}/policies/shipping`}>
              {dictionary.policies.shippingTitle}
            </FooterLink>
            <FooterLink href={`/${locale}/design-system`}>{dictionary.designSystem.title}</FooterLink>
          </FooterColumn>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-line pt-6 text-xs leading-6 text-muted">
          <p className="max-w-2xl">{dictionary.common.showcaseNotice}</p>
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <p>
              © {year} {dictionary.brand.latin}. {dictionary.footer.rights}
            </p>
            <p>{dictionary.footer.madeIn}</p>
          </div>
        </div>
      </div>
    </footer>
  );
}

function FooterColumn({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h2 className="text-xs font-semibold text-ink">{title}</h2>
      <ul className="mt-4 space-y-2.5">{children}</ul>
    </div>
  );
}

function FooterLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <li>
      <Link
        href={href}
        className="text-sm font-medium text-muted transition-colors duration-200 hover:text-ink"
      >
        {children}
      </Link>
    </li>
  );
}
