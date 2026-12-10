import Image from "next/image";
import Link from "next/link";
import { buttonStyles } from "@/components/ui/button";
import type { Locale } from "@/lib/i18n/config";

type HeroKitShowcaseProps = {
  locale: Locale;
  copy: {
    kicker: string;
    title: string;
    subtitle: string;
    cta: string;
    priceLink: string;
  };
};

/**
 * Architectural light-travertine editorial hero with edge-bleeding macro
 * jersey photography and RTL/LTR directional negative space.
 */
export function HeroKitShowcase({ locale, copy }: HeroKitShowcaseProps) {
  return (
    <section className="relative overflow-hidden rounded-none bg-[#EAE6DE] text-ink">
      <div className="hidden sm:block">
        <Image
          src="/campaigns/hero-travertine.webp"
          alt={copy.title}
          fill
          priority
          quality={92}
          sizes="100vw"
          className="object-cover object-center ltr:-scale-x-100"
        />
        <div className="hero-stone-scrim pointer-events-none absolute inset-0" aria-hidden="true" />
        <div
          className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-[#EAE6DE]/80 via-[#EAE6DE]/35 to-transparent"
          aria-hidden="true"
        />
      </div>

      <div className="relative z-10 mx-auto flex w-full max-w-[1440px] flex-col justify-start px-4 pt-24 pb-8 sm:min-h-[620px] sm:justify-center sm:px-6 sm:pt-28 sm:pb-12 lg:min-h-[680px] lg:px-10 lg:pt-24 lg:pb-16">
        <div className="max-w-[490px]">
          <p className="tabular text-xs font-semibold text-[#5A5853] sm:text-sm">
            {copy.kicker}
          </p>
          <h1 className="display-campaign mt-2.5 text-ink">{copy.title}</h1>
          <p className="mt-4 max-w-[40ch] text-base leading-relaxed text-charcoal sm:text-[17px]">
            {copy.subtitle}
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-4 sm:gap-5">
            <Link href={`/${locale}/shop`} className={buttonStyles({ variant: "primary", size: "lg" })}>
              {copy.cta}
            </Link>
            <Link
              href={`/${locale}/shop?version=fan`}
              className="tabular border-b border-ink pb-1 text-sm font-semibold text-ink transition-colors duration-150 hover:text-charcoal sm:text-[15px]"
            >
              {copy.priceLink}
            </Link>
          </div>
        </div>
      </div>

      <div className="relative aspect-[16/10] w-full overflow-hidden sm:hidden">
        <Image
          src="/campaigns/hero-travertine.webp"
          alt=""
          fill
          priority
          quality={92}
          sizes="100vw"
          aria-hidden="true"
          className="object-cover object-center ltr:-scale-x-100"
        />
      </div>
    </section>
  );
}
