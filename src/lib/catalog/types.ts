export type Locale = "ar" | "tr";

export type LocalizedText = Record<Locale, string>;

export type Category = "men" | "women" | "kids";

export type Version = "fan" | "player";

export type Kit = "home" | "away" | "third";

export type AdultSize = "S" | "M" | "L" | "XL" | "XXL";

export type KidsSize = "6-7Y" | "8-9Y" | "10-11Y" | "12-13Y";

export type Size = AdultSize | KidsSize;

export type ClubTier = 1 | 2 | 3;

export interface Club {
  slug: string;
  shortCode: string;
  name: LocalizedText;
  city: LocalizedText;
  primaryHex: string;
  secondaryHex: string;
  /** Local path to the authentic full-color club crest (transparent PNG). */
  crest: string;
  tier: ClubTier;
}

export interface ProductVariant {
  sku: string;
  productSlug: string;
  clubSlug: string;
  kit: Kit;
  category: Category;
  version: Version;
  size: Size;
  /** Unit price in kuruş (1 TRY = 100 kuruş) for money-safe arithmetic. */
  priceKurus: number;
  /** Seed stock for showcase mode; live stock comes from the inventory service. */
  stock: number;
}

export interface Product {
  slug: string;
  clubSlug: string;
  kit: Kit;
  season: string;
  name: LocalizedText;
  image: string;
  swatchHex: string;
  featured: boolean;
  variants: ProductVariant[];
}

export const CATEGORIES: Category[] = ["men", "women", "kids"];
export const VERSIONS: Version[] = ["fan", "player"];
export const KITS: Kit[] = ["home", "away", "third"];
export const ADULT_SIZES: AdultSize[] = ["S", "M", "L", "XL", "XXL"];
export const KIDS_SIZES: KidsSize[] = ["6-7Y", "8-9Y", "10-11Y", "12-13Y"];

export function sizesForCategory(category: Category): Size[] {
  return category === "kids" ? [...KIDS_SIZES] : [...ADULT_SIZES];
}

export function isSizeForCategory(size: string, category: Category): size is Size {
  return (sizesForCategory(category) as string[]).includes(size);
}
