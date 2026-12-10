"use client";

import { useSyncExternalStore } from "react";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { CartItem } from "@/lib/services/types";

export type CartStateItem = CartItem;

type CartStore = {
  items: CartStateItem[];
  isOpen: boolean;
  addItem: (item: CartStateItem, options?: { openDrawer?: boolean }) => void;
  removeItem: (sku: string) => void;
  setQuantity: (sku: string, quantity: number) => void;
  clearCart: () => void;
  mergeItems: (items: CartStateItem[]) => void;
  openCart: () => void;
  closeCart: () => void;
};

function clampQuantity(item: CartStateItem, quantity: number): number {
  return Math.max(1, Math.min(item.maxStock, Math.max(1, Math.trunc(quantity))));
}

export const useCartStore = create<CartStore>()(
  persist(
    (set) => ({
      items: [],
      isOpen: false,

      addItem: (incoming, options) =>
        set((state) => {
          const existing = state.items.find((item) => item.sku === incoming.sku);
          const nextItems = existing
            ? state.items.map((item) =>
                item.sku === incoming.sku
                  ? { ...item, quantity: clampQuantity(item, item.quantity + incoming.quantity) }
                  : item,
              )
            : [...state.items, { ...incoming, quantity: clampQuantity(incoming, incoming.quantity) }];

          return {
            items: nextItems,
            isOpen: options?.openDrawer ?? true,
          };
        }),

      removeItem: (sku) =>
        set((state) => ({ items: state.items.filter((item) => item.sku !== sku) })),

      setQuantity: (sku, quantity) =>
        set((state) => ({
          items: state.items.map((item) =>
            item.sku === sku ? { ...item, quantity: clampQuantity(item, quantity) } : item,
          ),
        })),

      clearCart: () => set({ items: [] }),

      mergeItems: (incoming) =>
        set((state) => {
          const merged = new Map(state.items.map((item) => [item.sku, item]));
          for (const item of incoming) {
            const existing = merged.get(item.sku);
            merged.set(
              item.sku,
              existing
                ? { ...existing, quantity: clampQuantity(existing, existing.quantity + item.quantity) }
                : { ...item, quantity: clampQuantity(item, item.quantity) },
            );
          }
          return { items: [...merged.values()] };
        }),

      openCart: () => set({ isOpen: true }),
      closeCart: () => set({ isOpen: false }),
    }),
    {
      name: "campo-liga-cart",
      version: 1,
      partialize: (state) => ({ items: state.items }),
    },
  ),
);

export function useCartHydrated(): boolean {
  return useSyncExternalStore(
    (onStoreChange) => useCartStore.persist.onFinishHydration(onStoreChange),
    () => useCartStore.persist.hasHydrated(),
    () => false,
  );
}
