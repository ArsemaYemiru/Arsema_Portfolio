import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/seo";

// /admin isn't listed: its pages carry noindex, which crawlers only see if they may open them.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
