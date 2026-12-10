"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getClub } from "@/lib/catalog/clubs";
import { ClubCrest } from "@/components/club-crest";
import { buttonStyles } from "@/components/ui/button";
import { formatKurus } from "@/lib/business/pricing";
import { cn } from "@/lib/utils/cn";
import type { Locale } from "@/lib/i18n/config";

export type HeroKitItem = {
  productSlug: string;
  clubSlug: string;
  clubName: string;
  kitLabel: string;
  image: string;
  campaignImage: string;
  fanPrice: number;
  playerPrice: number;
};

type HeroKitShowcaseProps = {
  locale: Locale;
  items: HeroKitItem[];
  copy: {
    title: string;
    subtitle: string;
    cta: string;
    switcherLabel: string;
    viewKit: string;
    playerLabel: string;
  };
};

/**
 * Full-bleed stadium-backdrop hero paired with a crisp architectural #F5F5F5
 * studio jersey showcase frame and interactive 4-club crest switcher.
 */
export function HeroKitShowcase({ locale, items, copy }: HeroKitShowcaseProps) {
  const [active, setActive] = useState(0);
  const current = items[active] ?? items[0];
  if (!current) return null;

  const currentClub = getClub(current.clubSlug);

  return (
    <section className="relative overflow-hidden rounded-none bg-ink text-white">
      <Image
        src="/campaigns/hero-stadium.webp"
        alt=""
        fill
        priority
        quality={90}
        sizes="100vw"
        aria-hidden="true"
        className="object-cover object-top"
      />

      <div
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink/95 via-ink/65 to-ink/45"
        aria-hidden="true"
      />

      <div className="relative z-10 mx-auto grid w-full max-w-[1440px] items-center gap-8 px-4 py-10 sm:px-6 lg:min-h-[78vh] lg:grid-cols-12 lg:gap-10 lg:px-10 lg:py-14">
        <div className="lg:col-span-7">
          <h1 className="display-campaign text-white">{copy.title}</h1>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-white/85 sm:text-lg">
            {copy.subtitle}
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <Link href={`/${locale}/shop`} className={buttonStyles({ variant: "onImage", size: "lg" })}>
              {copy.cta}
            </Link>
            <Link
              href={`/${locale}/product/${current.productSlug}`}
              className="press-tactile inline-flex h-12 items-center justify-center rounded-full border border-white/40 bg-white/10 px-7 text-[15px] font-medium text-white backdrop-blur-sm hover:border-white hover:bg-white/20"
            >
              {copy.viewKit}
            </Link>
          </div>

          <div className="mt-8">
            <p id="hero-kit-switcher" className="mb-2.5 text-xs font-medium text-stone">
              {copy.switcherLabel}
            </p>
            <div
              role="group"
              aria-labelledby="hero-kit-switcher"
              className="flex flex-wrap items-center gap-2"
            >
              {items.map((item, index) => {
                const club = getClub(item.clubSlug);
                const selected = index === active;
                return (
                  <button
                    key={item.productSlug}
                    type="button"
                    onClick={() => setActive(index)}
                    aria-pressed={selected}
                    className={cn(
                      "press-tactile inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-medium",
                      selected
                        ? "bg-canvas text-ink"
                        : "bg-white/10 text-white hover:bg-white/20",
                    )}
                  >
                    {club ? <ClubCrest club={club} size={24} decorative /> : null}
                    <span className="hidden sm:inline">{item.clubName}</span>
                    <span className="sr-only sm:hidden">{item.clubName}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="flex justify-center lg:col-span-5 lg:justify-end">
          <Link
            href={`/${locale}/product/${current.productSlug}`}
            className="group block w-full max-w-[430px] rounded-none bg-stage"
          >
            <div className="relative aspect-[4/5] w-full overflow-hidden bg-stage">
              {items.map((item, index) => (
                <Image
                  key={item.productSlug}
                  src={item.image}
                  alt={index === active ? `${item.clubName} ${item.kitLabel}` : ""}
                  fill
                  quality={90}
                  priority={index === 0}
                  sizes="(max-width: 1024px) 100vw, 430px"
                  aria-hidden={index === active ? undefined : true}
                  className={cn(
                    "object-cover transition-[opacity,transform] duration-300 ease-out group-hover:scale-[1.02] motion-reduce:transform-none motion-reduce:transition-none",
                    index === active ? "opacity-100" : "opacity-0",
                  )}
                />
              ))}
            </div>

            <div className="flex items-center justify-between gap-3 border-t border-hairline-soft bg-canvas px-5 py-4 text-ink transition-colors duration-150 group-hover:bg-stage">
              <div className="flex min-w-0 items-center gap-3">
                {currentClub ? <ClubCrest club={currentClub} size={32} decorative /> : null}
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-ink">{current.clubName}</p>
                  <p className="truncate text-xs text-muted">{current.kitLabel}</p>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-3">
                <div className="text-end">
                  <p className="tabular text-sm font-semibold text-ink">
                    {formatKurus(locale, current.fanPrice)}
                  </p>
                  <p className="tabular text-xs text-muted">
                    {copy.playerLabel} {formatKurus(locale, current.playerPrice)}
                  </p>
                </div>
                <ArrowRight aria-hidden="true" className="size-4 shrink-0 text-ink rtl:rotate-180" />
              </div>
            </div>
          </Link>
        </div>
      </div>
    </section>
  );
}
