import type { MetadataRoute } from "next";
import { getSiteUrl, isIndexingAllowed } from "@/core/config/site";

export default function robots(): MetadataRoute.Robots {
  const siteUrl = getSiteUrl();
  const indexingAllowed = isIndexingAllowed();

  return {
    rules: indexingAllowed
      ? {
          userAgent: "*",
          allow: "/",
        }
      : {
          userAgent: "*",
          disallow: "/",
        },
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
