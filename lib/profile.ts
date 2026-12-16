// Typed loader for content/profile.json.
// The JSON is imported at build time, checked once, and exposed without the
// `_note` and `unconfirmed` fields so they can never reach the UI.
// French = the English content with the `fr` key laid over it.
// Server-only: never import this from a "use client" file, or the whole JSON
// (including `unconfirmed`) ends up in the browser bundle.

import "server-only";
import raw from "@/content/profile.json";
import {
  CEFR_LEVELS,
  DEFAULT_CARD,
  isCardId,
  type Locale,
  type Profile,
  type ProfileFile,
  type Translation,
} from "./types";

/** Fails the build early if the JSON breaks the rules the UI relies on. */
function validate(data: ProfileFile): void {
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
    errors.push(`cards: "joker" must be the middle card (index ${Math.floor(data.cards.length / 2)})`);
  }

  const checkCards = (where: string, cards: unknown[]) => {
    cards.forEach((id) => {
      if (!isCardId(id)) errors.push(`${where}: unknown card id "${String(id)}"`);
    });
  };

  const projectIds = new Set<string>();
  data.projects.forEach((p) => {
    if (projectIds.has(p.id)) errors.push(`projects: duplicate id "${p.id}"`);
    projectIds.add(p.id);
    checkCards(`projects.${p.id}`, p.cards);
    if (p.metrics?.length && !p.metrics_caveat) {
      errors.push(`projects.${p.id}: metrics need a metrics_caveat`);
    }
    p.screenshots.forEach((shot, i) => {
      if (!shot.src.startsWith("/")) errors.push(`projects.${p.id}.screenshots[${i}]: src must start with "/" (a file in public/)`);
      if (!shot.alt.trim()) errors.push(`projects.${p.id}.screenshots[${i}]: alt text is required`);
    });
  });

  data.experience.forEach((e) => {
    checkCards(`experience.${e.org}`, e.cards);
    if (e.project && !projectIds.has(e.project)) {
      errors.push(`experience.${e.org}: unknown project "${e.project}"`);
    }
    if (e.logo !== undefined && !e.logo.startsWith("/")) {
      errors.push(`experience.${e.org}: logo must start with "/" (a file in public/)`);
    }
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

  data.person.languages.forEach((lang) => {
    if (!(CEFR_LEVELS as readonly string[]).includes(lang.level)) {
      errors.push(`person.languages.${lang.name}: level must be one of ${CEFR_LEVELS.join(", ")}`);
    }
  });
  if (!/^https:\/\//.test(data.person.linkedin)) errors.push("person.linkedin: must be an https:// URL");

  if (data.site.url && !/^https:\/\/[^/]+$/.test(data.site.url)) {
    errors.push("site.url: must be https://host, with no path or trailing slash");
  }

  if (errors.length) {
    throw new Error(`content/profile.json is invalid:\n- ${errors.join("\n- ")}`);
  }
}

/**
 * Fields inside items that are the same in every language: a translation must
 * not set them. (Top-level "cards" is the hand itself and is translated.)
 */
const NOT_TRANSLATED = new Set(["cards", "project", "logo", "src", "url", "email", "phone", "linkedin", "level"]);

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

function load(): Record<Locale, Profile> {
  const data = raw as ProfileFile;
  validate(data);
  // Drop internal fields: unconfirmed facts must not appear on the site.
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { _note, unconfirmed, fr, ...en } = data;

  const errors: string[] = [];
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { _note: _frNote, skill_group_names, skill_names, ...frText } = fr;
  const french = renameSkills(overlay(en, frText, "fr", errors) as Profile, fr, errors);
  if (errors.length) {
    throw new Error(`content/profile.json "fr" is invalid:\n- ${errors.join("\n- ")}`);
  }

  return { en, fr: french };
}

const profiles = load();

/** The site content in one language. */
export function getProfile(locale: Locale): Profile {
  return profiles[locale];
}

/**
 * Absolute site address for metadata, Open Graph and the sitemap:
 * site.url from the JSON, else the Vercel production domain, else localhost.
 */
export function siteUrl(): string {
  if (profiles.en.site.url) return profiles.en.site.url;
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  return vercel ? `https://${vercel}` : "http://localhost:3000";
}
