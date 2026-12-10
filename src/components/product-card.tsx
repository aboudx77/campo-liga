"use client";

import { useState } from "react";
import Link from "next/link";
import { ClubCrest } from "@/components/club-crest";
import { JerseyImage } from "@/components/jersey-image";
import { Badge } from "@/components/ui/badge";
import { kitLabel, versionLabel } from "@/lib/catalog/labels";
import { getClub } from "@/lib/catalog/clubs";
import { getClubProducts, lowestPrice } from "@/lib/catalog/products";
import type { Product } from "@/lib/catalog/types";
import { formatKurus } from "@/lib/business/pricing";
import { cn } from "@/lib/utils/cn";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import type { Locale } from "@/lib/i18n/config";

type ProductCardProps = {
  product: Product;
  locale: Locale;
  dictionary: Dictionary;
  priority?: boolean;
  className?: string;
  stockBySku?: Record<string, number>;
};

export function ProductCard({
  product,
  locale,
  dictionary,
  priority,
  className,
  stockBySku,
}: ProductCardProps) {
  const siblings = getClubProducts(product.clubSlug);
  const [activeSlug, setActiveSlug] = useState(product.slug);

  const activeProduct = siblings.find((item) => item.slug === activeSlug) ?? product;
  const club = getClub(activeProduct.clubSlug);
  const fanPrice = lowestPrice(activeProduct, "fan");
  const playerPrice = lowestPrice(activeProduct, "player");
  const inStock = activeProduct.variants.some(
    (variant) => (stockBySku?.[variant.sku] ?? variant.stock) > 0,
  );
  const name = activeProduct.name[locale];
  const productHref = `/${locale}/product/${activeProduct.slug}`;

  return (
    <article
      className={cn(
        "group flex flex-col rounded-none border-0 bg-canvas p-0 shadow-none",
        className,
      )}
    >
      <Link href={productHref} className="relative block">
        <JerseyImage
          src={activeProduct.image}
          alt={name}
          clubSlug={activeProduct.clubSlug}
          priority={priority}
          imageClassName="group-hover:scale-[1.02] motion-reduce:group-hover:scale-100"
        />
        {!inStock ? (
          <div className="pointer-events-none absolute start-3 top-3">
            <Badge variant="onImage">{dictionary.common.outOfStock}</Badge>
          </div>
        ) : null}
      </Link>

      <div className="mt-3 flex flex-1 flex-col space-y-1.5">
        {siblings.length > 1 ? (
          <div
            role="group"
            aria-label={club?.name[locale] ?? activeProduct.clubSlug}
            className="flex flex-wrap items-center gap-1"
          >
            {siblings.map((sibling) => {
              const selected = sibling.slug === activeProduct.slug;
              const label = `${club?.name[locale] ?? sibling.clubSlug} ${kitLabel(dictionary, sibling.kit)}`;
              return (
                <button
                  key={sibling.slug}
                  type="button"
                  onClick={() => setActiveSlug(sibling.slug)}
                  onFocus={() => setActiveSlug(sibling.slug)}
                  aria-label={label}
                  aria-pressed={selected}
                  className="group/swatch inline-flex size-6 items-center justify-center rounded-full"
                >
                  <span
                    aria-hidden="true"
                    className={cn(
                      "size-3 rounded-full transition-shadow duration-150",
                      selected
                        ? "ring-2 ring-ink ring-offset-2 ring-offset-canvas"
                        : "ring-1 ring-line group-hover/swatch:ring-ink",
                    )}
                    style={{ backgroundColor: sibling.swatchHex }}
                  />
                </button>
              );
            })}
          </div>
        ) : null}

        <h3>
          <Link
            href={productHref}
            className="block text-base font-medium leading-6 text-ink transition-colors duration-150 hover:text-charcoal"
          >
            {name}
          </Link>
        </h3>

        <div className="flex items-center gap-1.5">
          {club ? <ClubCrest club={club} size={16} decorative /> : null}
          <p className="truncate text-sm text-muted">
            {club?.name[locale] ?? activeProduct.clubSlug} ·{" "}
            {kitLabel(dictionary, activeProduct.kit)}
          </p>
        </div>

        <div className="mt-auto flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 pt-1">
          <span className="text-base font-medium tabular text-ink">
            {formatKurus(locale, fanPrice)}
          </span>
          <span className="text-xs tabular text-muted">
            {versionLabel(dictionary, "player")} {formatKurus(locale, playerPrice)}
          </span>
        </div>
      </div>
    </article>
  );
}

export function ProductCardSkeleton() {
  return (
    <div className="space-y-3">
      <div className="aspect-[4/5] animate-pulse rounded-none bg-hairline-soft" />
      <div className="h-3 w-16 animate-pulse rounded-none bg-hairline-soft" />
      <div className="h-4 w-4/5 animate-pulse rounded-none bg-hairline-soft" />
      <div className="h-3 w-1/2 animate-pulse rounded-none bg-hairline-soft" />
    </div>
  );
}
