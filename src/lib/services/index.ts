/**
 * Service adapter entry point.
 *
 * Showcase mode uses the local repositories. To move to Supabase, implement the
 * same contracts in `src/lib/services/supabase/` and swap the exports below —
 * pages and components never import the concrete implementation.
 */
export { localCatalogRepository as catalogRepository } from "./local/catalog";
export type {
  CatalogRepository,
  InventoryRepository,
  InventorySnapshot,
} from "./contracts";
