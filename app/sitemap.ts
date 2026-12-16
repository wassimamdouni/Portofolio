import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/profile";

// One page: the lenses (?lens=) re-sort it but are not separate pages.
export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: siteUrl(), changeFrequency: "monthly", priority: 1 }];
}
