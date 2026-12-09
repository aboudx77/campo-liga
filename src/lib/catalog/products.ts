import { CLUBS, getClub } from "./clubs";
import {
  CATEGORIES,
  KITS,
  sizesForCategory,
  VERSIONS,
  type Category,
  type Kit,
  type Product,
  type ProductVariant,
  type Version,
} from "./types";

const KITS_BY_CLUB: Record<string, Kit[]> = {
  "real-madrid": ["home", "away", "third"],
  barcelona: ["home", "away", "third"],
  "atletico-madrid": ["home", "away"],
  sevilla: ["home", "away"],
  "real-betis": ["home", "away"],
  valencia: ["home", "away"],
  villarreal: ["home", "away"],
  "athletic-club": ["home", "away"],
  "real-sociedad": ["home", "away"],
  girona: ["home", "away"],
};

const FEATURED = new Set([
  "real-madrid-home",
  "barcelona-home",
  "atletico-madrid-home",
  "sevilla-home",
  "real-betis-home",
  "girona-home",
]);

const KIT_NAMES: Record<Kit, { ar: string; tr: string }> = {
  home: { ar: "الطقم الأساسي", tr: "İç Saha Forması" },
  away: { ar: "الطقم الاحتياطي", tr: "Deplasman Forması" },
  third: { ar: "الطقم الثالث", tr: "Üçüncü Forma" },
};

const SEASON = "2026/27";

function hash(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/** Deterministic studio stock: 0 = sold out, 1-3 = low stock, 4-13 = healthy. */
function seedStock(sku: string): number {
  const value = hash(sku);
  if (value % 23 === 0) return 0;
  if (value % 7 === 0) return 1 + (value % 3);
  return 4 + (value % 10);
}

function priceFor(tier: number, category: Category, version: Version): number {
  // Canonical money unit: kuruş. Fan 75,000-83,000; player 115,000-127,000.
  const kidsDiscount = category === "kids" ? 4000 : 0;
  if (version === "fan") {
    const tierAdd = tier === 1 ? 4000 : tier === 2 ? 2000 : 0;
    return 79000 + tierAdd - kidsDiscount;
  }
  const tierAdd = tier === 1 ? 8000 : tier === 2 ? 4000 : 0;
  return 119000 + tierAdd - kidsDiscount;
}

function buildVariants(clubSlug: string, kit: Kit): ProductVariant[] {
  const club = getClub(clubSlug);
  if (!club) return [];
  const productSlug = `${clubSlug}-${kit}`;
  const variants: ProductVariant[] = [];

  for (const category of CATEGORIES) {
    for (const version of VERSIONS) {
      for (const size of sizesForCategory(category)) {
        const suffix = version.toUpperCase();
        const sku = `${club.shortCode}-${kit.toUpperCase()}-${category.toUpperCase()}-${suffix}-${size}`;
        variants.push({
          sku,
          productSlug,
          clubSlug,
          kit,
          category,
          version,
          size,
          priceKurus: priceFor(club.tier, category, version),
          stock: seedStock(sku),
        });
      }
    }
  }

  return variants;
}

function buildProducts(): Product[] {
  return CLUBS.flatMap((club) =>
    (KITS_BY_CLUB[club.slug] ?? KITS).map((kit) => {
      const slug = `${club.slug}-${kit}`;
      const kitName = KIT_NAMES[kit];
      return {
        slug,
        clubSlug: club.slug,
        kit,
        season: SEASON,
        name: {
          ar: `${club.name.ar} — ${kitName.ar} ${SEASON}`,
          tr: `${club.name.tr} — ${kitName.tr} ${SEASON}`,
        },
        image: `/jerseys/${slug}.webp`,
        featured: FEATURED.has(slug),
        variants: buildVariants(club.slug, kit),
      } satisfies Product;
    }),
  );
}

export const PRODUCTS: Product[] = buildProducts();

export const productBySlug = new Map(PRODUCTS.map((product) => [product.slug, product]));

export const variantBySku = new Map(
  PRODUCTS.flatMap((product) => product.variants.map((variant) => [variant.sku, variant])),
);

export function listProducts(): Product[] {
  return PRODUCTS;
}

export function getProduct(slug: string): Product | undefined {
  return productBySlug.get(slug);
}

export function getVariant(sku: string): ProductVariant | undefined {
  return variantBySku.get(sku);
}

export function getFeaturedProducts(): Product[] {
  return PRODUCTS.filter((product) => product.featured);
}

export function lowestPrice(product: Product, version?: Version): number {
  const variants = version
    ? product.variants.filter((variant) => variant.version === version)
    : product.variants;
  return variants.reduce(
    (min, variant) => Math.min(min, variant.priceKurus),
    Number.POSITIVE_INFINITY,
  );
}
