import type { MetadataRoute } from "next";
import { getSiteUrl } from "@/lib/utils/site-url";

export default function robots(): MetadataRoute.Robots {
  const baseUrl = getSiteUrl();
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/api/", "/ar/admin", "/tr/admin", "/ar/account", "/tr/account"],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
