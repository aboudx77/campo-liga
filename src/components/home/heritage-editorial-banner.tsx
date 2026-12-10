import Image from "next/image";
import Link from "next/link";
import type { Locale } from "@/lib/i18n/config";
import type { Club } from "@/lib/catalog/types";

type HeritageEditorialBannerProps = {
  locale: Locale;
  clubs: readonly Club[];
  copy: {
    kicker: string;
    title: string;
    body: string;
    cta: string;
    secondaryCta: string;
    moreClubs: string;
  };
};

/**
 * Full-bleed sunlit Mediterranean terrace editorial banner inspired by
 * heritage European football culture and warm architectural stone surfaces.
 */
export function HeritageEditorialBanner({ locale, clubs, copy }: HeritageEditorialBannerProps) {
  const highlightedClubs = clubs.slice(0, 4);

  return (
    <section className="mx-auto w-full max-w-[1440px] px-4 sm:px-6 lg:px-10">
      <div className="relative overflow-hidden rounded-none bg-[#EAE2D3] text-[#16221B]">
        <Image
          src="/campaigns/heritage-terrace.webp"
          alt={copy.title}
          fill
          quality={92}
          sizes="(max-width: 1440px) 100vw, 1360px"
          className="object-cover object-[24%_20%] sm:object-center ltr:-scale-x-100"
        />

        <div
          className="heritage-plaster-scrim pointer-events-none absolute inset-0"
          aria-hidden="true"
        />

        <div className="relative z-10 flex min-h-[500px] flex-col justify-end p-6 sm:min-h-[540px] sm:p-10 lg:min-h-[580px] lg:justify-between lg:p-14">
          <div className="max-w-[480px] lg:my-auto">
            <p className="text-xs font-semibold text-[#214D3A] sm:text-sm">{copy.kicker}</p>
            <h2 className="mt-2.5 text-3xl font-bold leading-[1.2] text-[#16221B] sm:text-5xl">
              {copy.title}
            </h2>
            <p className="mt-3.5 max-w-[42ch] text-sm leading-relaxed text-[#2E3A33] sm:text-base">
              {copy.body}
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-4">
              <Link
                href={`/${locale}/#clubs`}
                className="press-tactile inline-flex h-12 items-center justify-center rounded-full bg-[#16221B] px-7 text-[15px] font-semibold text-white hover:bg-[#111111]"
              >
                {copy.cta}
              </Link>
              <Link
                href={`/${locale}/shop`}
                className="border-b border-[#16221B] pb-1 text-sm font-semibold text-[#16221B] transition-opacity duration-150 hover:opacity-75 sm:text-[15px]"
              >
                {copy.secondaryCta}
              </Link>
            </div>
          </div>

          <div className="mt-8 flex max-w-[480px] flex-wrap items-center gap-x-3 gap-y-2 border-t border-[#16221B]/20 pt-4 text-xs font-semibold text-[#2E3A33] sm:text-[13px]">
            {highlightedClubs.map((club, index) => (
              <span key={club.slug} className="inline-flex items-center gap-3">
                {index > 0 ? <span aria-hidden="true">·</span> : null}
                <Link
                  href={`/${locale}/shop?club=${club.slug}`}
                  className="hover:text-[#16221B] hover:underline"
                >
                  {club.name[locale]}
                </Link>
              </span>
            ))}
            <span aria-hidden="true">·</span>
            <Link href={`/${locale}/shop`} className="tabular hover:text-[#16221B] hover:underline">
              {copy.moreClubs}
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
