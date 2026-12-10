import type { Category, Club, Kit, Locale, Version } from "./types";
import type { Dictionary } from "@/lib/i18n/dictionaries";

export function clubName(club: Club, locale: Locale): string {
  return club.name[locale];
}

export function categoryLabel(dictionary: Dictionary, category: Category): string {
  return dictionary.common.categories[category];
}

export function versionLabel(dictionary: Dictionary, version: Version): string {
  return dictionary.common.versions[version];
}

export function kitLabel(dictionary: Dictionary, kit: Kit): string {
  return dictionary.common.kits[kit];
}

export function clubLabel(club: Club | undefined, locale: Locale, fallback = ""): string {
  return club ? club.name[locale] : fallback;
}

export function formatSize(size: string): string {
  return size.replace("Y", "Y");
}
