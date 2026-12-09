import ar from "../../../messages/ar.json";
import tr from "../../../messages/tr.json";
import type { Locale } from "./config";

export type Dictionary = typeof ar;

export const dictionaries: Record<Locale, Dictionary> = { ar, tr };

export function getDictionary(locale: Locale): Dictionary {
  return dictionaries[locale];
}
