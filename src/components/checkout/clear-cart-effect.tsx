"use client";

import { useEffect } from "react";
import { useCartStore } from "@/stores/cart";

export function ClearCartEffect({ enabled }: { enabled: boolean }) {
  const clearCart = useCartStore((state) => state.clearCart);

  useEffect(() => {
    if (enabled) clearCart();
  }, [enabled, clearCart]);

  return null;
}
