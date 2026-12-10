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

/**
 * Configured data adapter. `showcase` (default) uses the local repositories;
 * setting `NEXT_PUBLIC_DATA_ADAPTER=supabase` selects the Supabase adapter.
 */
export function getDataAdapterMode(): "showcase" | "supabase" {
  return process.env.NEXT_PUBLIC_DATA_ADAPTER === "supabase" ? "supabase" : "showcase";
}
