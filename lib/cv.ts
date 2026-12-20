// The CV behind the "Download CV" buttons: one PDF per language, uploaded in
// the admin (Settings). Stored as the "cv" row of the sections table,
// { en: url, fr: url }; "" means no file. Safe on the client: no server code.

import type { Locale } from "./types";

export type CvFiles = Record<Locale, string>;

/**
 * Used until the first save in the admin: the PDF shipped with the code, in
 * French. "" when the file is not there (checked at build time, next.config.ts).
 */
export const BUNDLED_CV: CvFiles = { en: "", fr: process.env.CV_URL ?? "" };

/** Path in the media bucket of a CV uploaded from Settings. */
export const cvPath = (lang: Locale, id: string) => `documents/cv-${lang}-${id}.pdf`;
export const isCvPath = (path: string, lang: Locale) => new RegExp(`^documents/cv-${lang}-[a-z0-9-]+\\.pdf$`).test(path);

/** The path inside the media bucket of one of its public URLs, else null. */
export function mediaPath(url: string): string | null {
  return url.split("/storage/v1/object/public/media/")[1]?.split("?")[0] ?? null;
}

/**
 * The CV to offer on a page: the one in its language, else the other one.
 * null when there is none: the buttons are then left out.
 */
export function cvLink(cv: CvFiles, locale: Locale, name: string): { href: string; lang: Locale } | null {
  const lang = cv[locale] ? locale : locale === "en" ? "fr" : "en";
  const url = cv[lang];
  if (!url) return null;
  // Browsers ignore the "download" attribute on another host; Storage sends
  // the file as a download, with this name, when asked in the address.
  const file = `CV ${name} ${lang.toUpperCase()}.pdf`.replace(/\s+/g, "-");
  return { href: mediaPath(url) ? `${url}?download=${encodeURIComponent(file)}` : url, lang };
}
