"use client";

import { useRef } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { ClubCrest } from "@/components/club-crest";
import type { Club } from "@/lib/catalog/types";
import type { Locale } from "@/lib/i18n/config";

type ClubRailProps = {
  locale: Locale;
  clubs: Club[];
  title: string;
  prevLabel: string;
  nextLabel: string;
};

export function ClubRail({ locale, clubs, title, prevLabel, nextLabel }: ClubRailProps) {
  const railRef = useRef<HTMLDivElement>(null);

  function scrollRail(direction: -1 | 1) {
    const rail = railRef.current;
    if (!rail) return;
    const isRtl = document.documentElement.dir === "rtl";
    const factor = isRtl ? -1 : 1;
    rail.scrollBy({
      left: direction * 320 * factor,
      behavior: "smooth",
    });
  }

  return (
    <section id="clubs" className="mx-auto w-full max-w-[1440px] px-4 sm:px-6 lg:px-10">
      <div className="flex items-center justify-between gap-4">
        <h2 className="text-h2 font-medium text-ink">{title}</h2>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => scrollRail(-1)}
            aria-label={prevLabel}
            className="press-tactile grid size-10 place-items-center rounded-full bg-stage text-ink hover:bg-hairline-soft"
          >
            <ChevronLeft aria-hidden="true" className="size-5 rtl:rotate-180" />
          </button>
          <button
            type="button"
            onClick={() => scrollRail(1)}
            aria-label={nextLabel}
            className="press-tactile grid size-10 place-items-center rounded-full bg-stage text-ink hover:bg-hairline-soft"
          >
            <ChevronRight aria-hidden="true" className="size-5 rtl:rotate-180" />
          </button>
        </div>
      </div>

      <div
        ref={railRef}
        className="mt-6 flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-smooth pb-2"
      >
        {clubs.map((club) => (
          <Link
            key={club.slug}
            href={`/${locale}/shop?club=${club.slug}`}
            className="group w-40 shrink-0 snap-start sm:w-48"
          >
            <div className="grid aspect-square place-items-center rounded-none bg-stage transition-colors duration-150 group-hover:bg-hairline-soft">
              <ClubCrest
                club={club}
                size={72}
                decorative
                className="transition-transform duration-200 group-hover:scale-105 motion-reduce:transform-none"
              />
            </div>
            <p className="mt-3 truncate text-sm font-medium text-ink">{club.name[locale]}</p>
            <p className="mt-0.5 truncate text-xs text-muted">{club.city[locale]}</p>
          </Link>
        ))}
      </div>
    </section>
  );
}
