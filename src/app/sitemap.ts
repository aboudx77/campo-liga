import type { MetadataRoute } from "next";
import { locales } from "@/lib/i18n/config";
import { PRODUCTS } from "@/lib/catalog/products";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = (process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000").replace(/\/+$/, "");
  const now = new Date();
  const staticPaths = [
    "",
    "/shop",
    "/track",
    "/design-system",
    "/policies/shipping",
    "/policies/terms",
  ];

  const entries: MetadataRoute.Sitemap = [];

  for (const locale of locales) {
    for (const segment of staticPaths) {
      entries.push({
        url: `${baseUrl}/${locale}${segment}`,
        lastModified: now,
        changeFrequency: segment === "" || segment === "/shop" ? "daily" : "monthly",
        priority: segment === "" ? 1.0 : segment === "/shop" ? 0.9 : 0.6,
      });
    }

    for (const product of PRODUCTS) {
      entries.push({
        url: `${baseUrl}/${locale}/product/${product.slug}`,
        lastModified: now,
        changeFrequency: "weekly",
        priority: 0.8,
      });
    }
  }

  return entries;
}
