import {
  getProduct,
  getVariant,
  listProducts,
  PRODUCTS,
} from "@/lib/catalog/products";
import { CLUBS } from "@/lib/catalog/clubs";
import type { Club, Product, ProductVariant } from "@/lib/catalog/types";
import type { CatalogRepository } from "@/lib/services/contracts";

export const localCatalogRepository: CatalogRepository = {
  async listClubs(): Promise<Club[]> {
    return CLUBS;
  },

  async listProducts(): Promise<Product[]> {
    return listProducts();
  },

  async getProduct(slug: string): Promise<Product | null> {
    return getProduct(slug) ?? null;
  },

  async getVariant(sku: string): Promise<ProductVariant | null> {
    return getVariant(sku) ?? null;
  },
};

export const catalogStats = {
  clubs: CLUBS.length,
  products: PRODUCTS.length,
  variants: PRODUCTS.reduce((sum, product) => sum + product.variants.length, 0),
} as const;
