// Typed loader for content/profile.json.
// The JSON is imported at build time, checked once, and exposed without the
// `_note` and `unconfirmed` fields so they can never reach the UI.
// Server-only: never import this from a "use client" file, or the whole JSON
// (including `unconfirmed`) ends up in the browser bundle.

import "server-only";
import raw from "@/content/profile.json";
import { CEFR_LEVELS, DEFAULT_CARD, isCardId, type CardId, type Profile, type ProfileFile } from "./types";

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

function load(): Profile {
  const data = raw as ProfileFile;
  validate(data);
  // Drop internal fields: unconfirmed facts must not appear on the site.
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { _note, unconfirmed, ...profile } = data;
  return profile;
}

const profile: Profile = load();

export function getProfile(): Profile {
  return profile;
}

/**
 * Absolute site address for metadata, Open Graph and the sitemap:
 * site.url from the JSON, else the Vercel production domain, else localhost.
 */
export function siteUrl(): string {
  if (profile.site.url) return profile.site.url;
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  return vercel ? `https://${vercel}` : "http://localhost:3000";
}

export function getCard(id: CardId) {
  return profile.cards.find((c) => c.id === id);
}

export function getProjectsByCard(id: CardId) {
  return profile.projects.filter((p) => p.cards.includes(id));
}

export function getExperienceByCard(id: CardId) {
  return profile.experience.filter((e) => e.cards.includes(id));
}
