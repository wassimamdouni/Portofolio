// Typed loader for the site content, stored in Supabase.
// The tables are read with the public key, checked, and exposed per language.
// French = the English content with the `fr` overlay laid over it.
// Cached with the "content" tag: pages prerender once, and an admin save
// expires the tag (lib/admin/content-actions.ts), so visitors never wait on
// the database.
// Server-only: never import this from a "use client" file.

import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { fetchProfileFile } from "./content-source";
import { FEATURED_BY_LENS } from "./featured";
import { parseCertDates, parseClubDates, parseJobDates } from "./dates";
import { publicClient } from "./supabase/public";
import {
  CEFR_LEVELS,
  DEFAULT_CARD,
  isCardId,
  LOCALES,
  type Locale,
  type Profile,
  type ProfileFile,
  type Translation,
} from "./types";

/** Cache tag of everything read from the content tables. */
export const CONTENT_TAG = "content";

/** Problems that would break the site or its design rules. Empty: valid. */
function check(data: ProfileFile): string[] {
  const errors: string[] = [];

  data.cards.forEach((card) => {
    if (!isCardId(card.id)) errors.push(`cards: unknown card id "${card.id}"`);
  });
  if (!data.cards.some((card) => card.id === DEFAULT_CARD)) {
    errors.push(`cards: the default lens "${DEFAULT_CARD}" needs a card`);
  }
  // Design rule: the Joker is the center card of the hand.
  const jokerIndex = data.cards.findIndex((card) => card.id === "joker");
  if (jokerIndex !== -1 && jokerIndex !== Math.floor(data.cards.length / 2)) {
    errors.push(`cards: "joker" must be the middle card (position ${Math.floor(data.cards.length / 2) + 1})`);
  }

  const checkCards = (where: string, cards: unknown[]) => {
    cards.forEach((id) => {
      if (!isCardId(id)) errors.push(`${where}: unknown card id "${String(id)}"`);
    });
  };
  const isMedia = (src: string) => src.startsWith("/") || src.startsWith("https://");

  const projectIds = new Set<string>();
  data.projects.forEach((p) => {
    if (projectIds.has(p.id)) errors.push(`projects: duplicate id "${p.id}"`);
    projectIds.add(p.id);
    checkCards(`projects.${p.id}`, p.cards);
    if (p.metrics?.length && !p.metrics_caveat) {
      errors.push(`projects.${p.id}: metrics need a caveat (keep it next to the numbers)`);
    }
    // The card prints the caveat with its result, so the result must come from the results.
    if (p.card_result && !(p.metrics?.length && p.metrics_caveat)) {
      errors.push(`projects.${p.id}: a result on the card needs results and their caveat`);
    }
    p.screenshots.forEach((shot, i) => {
      if (!isMedia(shot.src)) errors.push(`projects.${p.id}: screenshot ${i + 1} needs a file from the media library`);
      if (!shot.alt.trim()) errors.push(`projects.${p.id}: screenshot ${i + 1} needs alt text`);
    });
    Object.entries(p.videos ?? {}).forEach(([lang, video]) => {
      const where = `projects.${p.id}: the video (${lang})`;
      if (!(LOCALES as readonly string[]).includes(lang)) errors.push(`${where} has an unknown language`);
      if (!isMedia(video.src) || !video.src.endsWith(".mp4")) errors.push(`${where} needs an MP4 file`);
      if (!isMedia(video.poster)) errors.push(`${where} needs a preview picture`);
      if (!(video.width > 0 && video.height > 0)) errors.push(`${where} needs its width and height`);
    });
  });

  // The featured lists are code (lib/featured.ts). A project that is not
  // published is skipped there, so unpublishing one stays possible.
  Object.entries(FEATURED_BY_LENS).forEach(([lens, ids]) => {
    if (new Set(ids).size !== ids.length) errors.push(`featured.${lens}: a project is listed twice`);
  });

  data.experience.forEach((e) => {
    checkCards(`experience.${e.org}`, e.cards);
    if (e.project && !projectIds.has(e.project)) {
      errors.push(`experience.${e.org}: unknown project "${e.project}"`);
    }
    if (e.logo !== undefined && !isMedia(e.logo)) {
      errors.push(`experience.${e.org}: the logo needs a file from the media library`);
    }
    if (!parseJobDates(e.dates)) {
      errors.push(`experience.${e.org}: dates must read "Mon YYYY - Mon YYYY" (e.g. "Jan 2024 - Jun 2024"), got "${e.dates}"`);
    }
  });
  data.certifications.forEach((c) => {
    if (!parseCertDates(c.dates)) {
      errors.push(`certifications.${c.name}: dates must read "Mon - Mon YYYY" or "Mon YYYY - Mon YYYY", got "${c.dates}"`);
    }
  });
  data.clubs.forEach((c) => {
    if (!parseClubDates(c.dates)) errors.push(`clubs.${c.name}: dates must read "YYYY - YYYY", got "${c.dates}"`);
  });

  const allSkills = new Set(Object.values(data.skills).flat());
  Object.entries(data.skill_lenses.groups).forEach(([group, cards]) => {
    if (!(group in data.skills)) errors.push(`skill_lenses.groups: unknown skill group "${group}"`);
    checkCards(`skill_lenses.groups.${group}`, cards);
  });
  Object.entries(data.skill_lenses.skills).forEach(([skill, cards]) => {
    if (!allSkills.has(skill)) errors.push(`skill_lenses.skills: unknown skill "${skill}"`);
    checkCards(`skill_lenses.skills.${skill}`, cards);
  });

  Object.entries(data.cv).forEach(([lang, url]) => {
    if (url && !(isMedia(url) && url.endsWith(".pdf"))) errors.push(`cv.${lang}: needs a PDF from the media library`);
  });

  data.person.languages.forEach((lang) => {
    if (!(CEFR_LEVELS as readonly string[]).includes(lang.level)) {
      errors.push(`languages.${lang.name}: level must be one of ${CEFR_LEVELS.join(", ")}`);
    }
  });
  if (!/^https:\/\//.test(data.person.linkedin)) errors.push("person.linkedin: must be an https:// URL");

  if (data.site.url && !/^https:\/\/[^/]+$/.test(data.site.url)) {
    errors.push("site.url: must be https://host, with no path or trailing slash");
  }
  return errors;
}

/**
 * Fields inside items that are the same in every language: a translation must
 * not set them. (Top-level "cards" is the hand itself and is translated.)
 */
const NOT_TRANSLATED = new Set([
  "cards", "project", "logo", "src", "url", "email", "phone", "linkedin", "level", "github_url", "kaggle_url", "live_url", "icon", "featured", "videos",
]);

/**
 * Lays a translation over the English content: same keys, same array lengths.
 * A missing field keeps the English value. Problems go to `errors`.
 */
function overlay(base: unknown, over: unknown, path: string, errors: string[]): unknown {
  if (over === undefined) return base;

  if (Array.isArray(base)) {
    if (!Array.isArray(over)) {
      errors.push(`${path}: must be a list`);
      return base;
    }
    if (over.length !== base.length) {
      errors.push(`${path}: needs ${base.length} items in the same order as English, has ${over.length}`);
      return base;
    }
    return base.map((item, i) => overlay(item, over[i], `${path}[${i}]`, errors));
  }

  if (base !== null && typeof base === "object") {
    if (over === null || typeof over !== "object" || Array.isArray(over)) {
      errors.push(`${path}: must be an object`);
      return base;
    }
    const baseObj = base as Record<string, unknown>;
    const out: Record<string, unknown> = { ...baseObj };
    for (const [key, value] of Object.entries(over)) {
      const where = `${path}.${key}`;
      if (key.startsWith("_")) continue;
      if (!(key in baseObj)) errors.push(`${where}: not in the English content`);
      else if (key === "id") {
        if (value !== baseObj.id) errors.push(`${where}: must be "${String(baseObj.id)}" (same order as English)`);
      } else if (path !== "fr" && NOT_TRANSLATED.has(key)) errors.push(`${where}: same in every language, leave it out`);
      else out[key] = overlay(baseObj[key], value, where, errors);
    }
    return out;
  }

  if (typeof over !== typeof base) {
    errors.push(`${path}: must be a ${typeof base}`);
    return base;
  }
  return over;
}

/** Renames skill groups and skills (object keys in English) with the translation's maps. */
function renameSkills(profile: Profile, t: Translation, errors: string[]): Profile {
  const groups = t.skill_group_names ?? {};
  const names = t.skill_names ?? {};
  const allSkills = new Set(Object.values(profile.skills).flat());
  Object.keys(groups).forEach((g) => {
    if (!(g in profile.skills)) errors.push(`fr.skill_group_names: unknown skill group "${g}"`);
  });
  Object.keys(names).forEach((s) => {
    if (!allSkills.has(s)) errors.push(`fr.skill_names: unknown skill "${s}"`);
  });

  const renameKeys = <V>(record: Record<string, V>, map: Record<string, string>) =>
    Object.fromEntries(Object.entries(record).map(([key, value]) => [map[key] ?? key, value]));

  return {
    ...profile,
    skills: Object.fromEntries(
      Object.entries(profile.skills).map(([group, list]) => [
        groups[group] ?? group,
        list.map((skill) => names[skill] ?? skill),
      ]),
    ),
    skill_lenses: {
      ...profile.skill_lenses,
      groups: renameKeys(profile.skill_lenses.groups, groups),
      skills: renameKeys(profile.skill_lenses.skills, names),
    },
  };
}

/**
 * Checks the content and builds both languages. Returns the problems instead
 * when there are any: the admin shows them and keeps the old version.
 */
export function buildProfiles(data: ProfileFile): { profiles: Record<Locale, Profile> } | { errors: string[] } {
  const errors = check(data);
  // Drop internal fields: unconfirmed facts must not appear on the site.
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { _note, unconfirmed, fr, ...en } = data;
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { _note: _frNote, skill_group_names, skill_names, ...frText } = fr;
  const french = renameSkills(overlay(en, frText, "fr", errors) as Profile, fr, errors);
  return errors.length ? { errors } : { profiles: { en, fr: french } };
}

async function loadProfiles(): Promise<Record<Locale, Profile>> {
  "use cache";
  cacheTag(CONTENT_TAG);
  cacheLife("max");
  const result = buildProfiles(await fetchProfileFile(publicClient()));
  if ("errors" in result) throw new Error(`Site content is invalid:\n- ${result.errors.join("\n- ")}`);
  return result.profiles;
}

/** The site content in one language. */
export async function getProfile(locale: Locale): Promise<Profile> {
  return (await loadProfiles())[locale];
}

/**
 * Absolute site address for metadata, Open Graph and the sitemap:
 * site.url from the content, else the Vercel production domain, else localhost.
 */
export async function siteUrl(): Promise<string> {
  const { site } = await getProfile("en");
  if (site.url) return site.url;
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  return vercel ? `https://${vercel}` : "http://localhost:3000";
}
