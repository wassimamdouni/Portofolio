import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/profile";

export default async function robots(): Promise<MetadataRoute.Robots> {
  return {
    rules: { userAgent: "*", allow: "/", disallow: "/admin" },
    sitemap: `${await siteUrl()}/sitemap.xml`,
  };
}
