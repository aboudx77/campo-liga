export const locales = ["ar", "tr"] as const;

export type Locale = (typeof locales)[number];

export const defaultLocale: Locale = "ar";

export const localeDirection: Record<Locale, "rtl" | "ltr"> = {
  ar: "rtl",
  tr: "ltr",
};

export const localeLabel: Record<Locale, string> = {
  ar: "العربية",
  tr: "Türkçe",
};

export function isLocale(value: string): value is Locale {
  return (locales as readonly string[]).includes(value);
}

export function assertLocale(value: string): Locale {
  if (!isLocale(value)) {
    return defaultLocale;
  }
  return value;
}
