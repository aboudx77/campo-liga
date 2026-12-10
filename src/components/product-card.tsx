import { ClubCrest } from "@/components/club-crest";
import { JerseyImage } from "@/components/jersey-image";
import { Badge } from "@/components/ui/badge";
import { kitLabel, versionLabel } from "@/lib/catalog/labels";
import { getClub } from "@/lib/catalog/clubs";
import { lowestPrice } from "@/lib/catalog/products";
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
  const club = getClub(product.clubSlug);
  const fanPrice = lowestPrice(product, "fan");
  const playerPrice = lowestPrice(product, "player");
  const inStock = product.variants.some(
    (variant) => (stockBySku?.[variant.sku] ?? variant.stock) > 0,
  );
  const name = product.name[locale];

  return (
    <a
      href={`/${locale}/product/${product.slug}`}
      className={cn("group flex flex-col", className)}
    >
      <div className="relative">
        <JerseyImage
          src={product.image}
          alt={name}
          clubSlug={product.clubSlug}
          priority={priority}
          imageClassName="group-hover:scale-[1.025] motion-reduce:group-hover:scale-100"
        />
        <div className="pointer-events-none absolute inset-x-3 top-3 flex items-start justify-between gap-2">
          {!inStock ? (
            <Badge variant="dark">{dictionary.common.outOfStock}</Badge>
          ) : (
            <Badge variant="outline" className="bg-surface/90 backdrop-blur-sm">
              {kitLabel(dictionary, product.kit)}
            </Badge>
          )}
        </div>
      </div>

      <div className="mt-4 flex flex-1 flex-col">
        <div className="flex items-center gap-2">
          {club ? <ClubCrest club={club} size={18} decorative /> : null}
          <p className="truncate text-xs font-medium text-muted">
            {club?.name[locale] ?? product.clubSlug}
          </p>
        </div>
        <h3 className="mt-1.5 text-[15px] font-semibold leading-6 text-ink transition-colors duration-150 group-hover:text-accent">
          {name}
        </h3>

        <div className="mt-auto space-y-1.5 pt-4">
          <div className="flex items-baseline justify-between gap-3 text-sm">
            <span className="text-muted">
              {versionLabel(dictionary, "fan")}
              <span className="ms-1 text-[11px] text-muted/80">{dictionary.common.from}</span>
            </span>
            <span className="font-semibold tabular-nums text-ink">
              {formatKurus(locale, fanPrice)}
            </span>
          </div>
          <div className="flex items-baseline justify-between gap-3 text-sm">
            <span className="text-muted">{versionLabel(dictionary, "player")}</span>
            <span className="font-semibold tabular-nums text-ink">
              {formatKurus(locale, playerPrice)}
            </span>
          </div>
        </div>
      </div>
    </a>
  );
}

export function ProductCardSkeleton() {
  return (
    <div className="space-y-4">
      <div className="aspect-[4/5] animate-pulse rounded-2xl bg-line/60" />
      <div className="h-3 w-20 animate-pulse rounded bg-line/70" />
      <div className="h-4 w-4/5 animate-pulse rounded bg-line/70" />
      <div className="h-3 w-1/2 animate-pulse rounded bg-line/60" />
    </div>
  );
}
