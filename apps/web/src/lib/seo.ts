import { contact } from "@/data/site";

/**
 * The site's public address, used for the canonical link, sitemap and share image.
 * Set SITE_URL when building for production; Vercel's own domain is the fallback.
 */
const configured = process.env.SITE_URL || (process.env.VERCEL_PROJECT_PRODUCTION_URL && `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`);

export const siteUrl = new URL(configured || "http://localhost:3000").origin;

/** Served from public/ay.png. */
export const logoPath = "/ay.png";

export const siteTitle = `${contact.name} — ${contact.role} in Addis Ababa`;

// Kept near 155 characters so search results show it whole.
export const siteDescription =
  "Arsema Yemiru is a full-stack software engineer in Addis Ababa, Ethiopia, building web apps and business systems with Next.js, NestJS and React Native.";
