import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/profile";
import { LOCALE_PATHS, LOCALES } from "@/lib/types";

// One page per language: the lenses (?lens=) re-sort it but are not separate pages.
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = await siteUrl();
  const url = (path: string) => new URL(path, base).toString();
  const languages = Object.fromEntries(LOCALES.map((l) => [l, url(LOCALE_PATHS[l])]));
  return LOCALES.map((l) => ({
    url: url(LOCALE_PATHS[l]),
    changeFrequency: "monthly",
    priority: l === "en" ? 1 : 0.9,
    alternates: { languages },
  }));
}
