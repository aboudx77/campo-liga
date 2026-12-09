import type { Club, Product, ProductVariant } from "@/lib/catalog/types";

/**
 * Read side of the commerce data layer.
 * The local showcase repository implements this today; a Supabase adapter can
 * replace it without touching any page or component.
 */
export interface CatalogRepository {
  listClubs(): Promise<Club[]>;
  listProducts(): Promise<Product[]>;
  getProduct(slug: string): Promise<Product | null>;
  getVariant(sku: string): Promise<ProductVariant | null>;
}

export interface InventorySnapshot {
  sku: string;
  stock: number;
  reserved: number;
  available: number;
}

/**
 * Live inventory contract used by product pages, the cart and checkout.
 * `available = stock - active reservations`, matching `get_available_stock` in SQL.
 */
export interface InventoryRepository {
  getAvailableStock(sku: string): Promise<number>;
  getSnapshot(skus: string[]): Promise<InventorySnapshot[]>;
}
