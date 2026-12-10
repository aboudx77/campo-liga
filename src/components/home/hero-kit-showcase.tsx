"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { getClub } from "@/lib/catalog/clubs";
import { ClubCrest } from "@/components/club-crest";
import { buttonStyles } from "@/components/ui/button";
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
  };
};

/**
 * Full-bleed dark editorial campaign billboard with interactive 4-club crest
 * switcher and high-contrast lockup anchored bottom-start.
 */
export function HeroKitShowcase({ locale, items, copy }: HeroKitShowcaseProps) {
  const [active, setActive] = useState(0);
  const current = items[active] ?? items[0];
  if (!current) return null;

  return (
    <section className="relative flex min-h-[72vh] w-full items-end overflow-hidden rounded-none bg-ink text-white lg:min-h-[82vh]">
      <div className="pointer-events-none absolute inset-y-0 end-0 w-full [mask-image:radial-gradient(ellipse_75%_80%_at_50%_46%,black_55%,transparent_98%)] lg:w-[60%]">
        {items.map((item, index) => (
          <Image
            key={item.productSlug}
            src={item.campaignImage}
            alt={index === active ? `${item.clubName} ${item.kitLabel}` : ""}
            fill
            priority={index === 0}
            sizes="(max-width: 1024px) 100vw, 60vw"
            aria-hidden={index === active ? undefined : true}
            className={cn(
              "object-contain object-top pt-4 transition-opacity duration-300 lg:object-center lg:pt-0 motion-reduce:transition-none",
              index === active ? "opacity-100" : "opacity-0",
            )}
          />
        ))}
      </div>

      <div
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink via-ink/60 to-transparent lg:via-ink/20"
        aria-hidden="true"
      />

      <div className="relative z-10 mx-auto w-full max-w-[1440px] px-4 py-10 sm:px-6 sm:py-14 lg:px-10 lg:py-16">
        <div className="max-w-xl">
          <h1 className="display-campaign text-white">{copy.title}</h1>
          <p className="mt-4 max-w-lg text-base leading-relaxed text-white/80">{copy.subtitle}</p>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <Link href={`/${locale}/shop`} className={buttonStyles({ variant: "onImage", size: "lg" })}>
              {copy.cta}
            </Link>
            <Link
              href={`/${locale}/product/${current.productSlug}`}
              className="press-tactile inline-flex h-12 items-center justify-center rounded-full border border-white/35 bg-white/10 px-6 text-[15px] font-medium text-white hover:border-white hover:bg-white/20"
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
      </div>
    </section>
  );
}
