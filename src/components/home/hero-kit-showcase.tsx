"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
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
    secondaryCta: string;
    switcherLabel: string;
    viewKit: string;
    fanLabel: string;
    playerLabel: string;
  };
};

/**
 * The single bold moment of the storefront: a quiet studio stage where the
 * selected club's photorealistic jersey cross-fades into place. Interaction is
 * a four-crest rail, never a carousel with arrows or auto-play.
 */
export function HeroKitShowcase({ locale, items, copy }: HeroKitShowcaseProps) {
  const [active, setActive] = useState(0);
  const current = items[active] ?? items[0];
  if (!current) return null;

  return (
    <section className="border-b border-line">
      <div className="mx-auto grid w-full max-w-7xl gap-10 px-5 pt-12 pb-12 sm:px-8 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:gap-14 lg:py-12">
        <div className="max-w-xl">
          <h1 className="text-display font-extrabold text-ink">{copy.title}</h1>
          <p className="mt-6 max-w-lg text-pretty text-base leading-8 text-muted">
            {copy.subtitle}
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link href={`/${locale}/shop`} className={buttonStyles({ size: "lg" })}>
              {copy.cta}
            </Link>
            <Link
              href={`/${locale}/track`}
              className={buttonStyles({ variant: "secondary", size: "lg" })}
            >
              {copy.secondaryCta}
            </Link>
          </div>

          <div className="mt-10">
            <p id="hero-kit-switcher" className="text-xs font-semibold text-muted">
              {copy.switcherLabel}
            </p>
            <div
              role="group"
              aria-labelledby="hero-kit-switcher"
              className="mt-3 flex flex-wrap items-center gap-2"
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
                      "grid size-14 place-items-center rounded-2xl border p-2 transition-[background-color,border-color,box-shadow,transform] duration-150 ease-out active:scale-[0.97] motion-reduce:active:scale-100",
                      selected
                        ? "border-ink bg-surface shadow-card"
                        : "border-transparent bg-surface/60 hover:border-line hover:bg-surface",
                    )}
                  >
                    {club ? (
                      <ClubCrest club={club} size={40} decorative />
                    ) : (
                      <span className="text-[10px] font-semibold text-muted">{item.clubName}</span>
                    )}
                    <span className="sr-only">{item.clubName}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="mx-auto w-full max-w-[460px] lg:ms-auto lg:me-0">
          <div className="studio-frame relative aspect-[3/4] overflow-hidden rounded-[1.75rem]">
            {items.map((item, index) => (
              <Image
                key={item.productSlug}
                src={item.image}
                alt={index === active ? `${item.clubName} ${item.kitLabel}` : ""}
                fill
                priority={index === 0}
                sizes="(max-width: 1024px) 100vw, 48vw"
                aria-hidden={index === active ? undefined : true}
                className={cn(
                  "object-cover transition-opacity duration-[220ms] motion-reduce:transition-none",
                  index === active ? "opacity-100" : "opacity-0",
                )}
                style={{ transitionTimingFunction: "cubic-bezier(0.32, 0.72, 0, 1)" }}
              />
            ))}
          </div>

          <Link
            href={`/${locale}/product/${current.productSlug}`}
            className="mt-4 flex items-center gap-4 rounded-2xl border border-line bg-surface px-4 py-3.5 transition-colors duration-200 hover:border-ink"
          >
            {getClub(current.clubSlug) ? (
              <ClubCrest club={getClub(current.clubSlug)!} size={40} decorative />
            ) : null}
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="truncate text-sm font-semibold text-ink">{current.clubName}</span>
                <span className="rounded-full bg-stage px-2 py-0.5 text-[11px] font-medium text-muted">
                  {current.kitLabel}
                </span>
              </div>
              <div className="mt-1.5 flex flex-wrap items-baseline gap-x-4 gap-y-1 text-xs text-muted">
                <span>
                  {copy.fanLabel}{" "}
                  <span className="font-semibold tabular text-ink">
                    {formatKurus(locale, current.fanPrice)}
                  </span>
                </span>
                <span>
                  {copy.playerLabel}{" "}
                  <span className="font-semibold tabular text-ink">
                    {formatKurus(locale, current.playerPrice)}
                  </span>
                </span>
              </div>
            </div>
            <span className="hidden shrink-0 text-xs font-semibold text-accent sm:block">
              {copy.viewKit}
            </span>
          </Link>
        </div>
      </div>
    </section>
  );
}
