import type { Locale } from "@/lib/i18n/config";

/**
 * Canonical money unit across CAMPO LIGA is the kuruş (1 TRY = 100 kuruş).
 * All catalog prices, carts, orders and Stripe amounts use integers to avoid
 * floating-point drift. Formatting happens only at the presentation edge.
 */
export const KURUS_PER_TRY = 100;

export function tryToKurus(lira: number): number {
  return Math.round(lira * KURUS_PER_TRY);
}

export function kurusToTry(kurus: number): number {
  return kurus / KURUS_PER_TRY;
}

export function sumKurus(values: readonly number[]): number {
  return values.reduce((total, value) => total + value, 0);
}

/**
 * Latin digits are intentional in both locales: price tags, tracking codes and
 * order numbers stay machine-readable inside RTL Arabic layouts.
 */
export function formatKurus(locale: Locale, kurus: number): string {
  const safe = Number.isFinite(kurus) ? Math.max(0, Math.round(kurus)) : 0;
  const hasFraction = safe % KURUS_PER_TRY !== 0;
  const lira = safe / KURUS_PER_TRY;
  const formatter = new Intl.NumberFormat(locale === "ar" ? "en-US" : "tr-TR", {
    minimumFractionDigits: hasFraction ? 2 : 0,
    maximumFractionDigits: hasFraction ? 2 : 0,
  });
  return `${formatter.format(lira)} ₺`;
}

export function formatTry(locale: Locale, lira: number): string {
  return formatKurus(locale, tryToKurus(lira));
}
