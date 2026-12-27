// What the admin can edit, one spec per content table. The same spec draws
// the form (components/admin/EntityForm.tsx) and parses it on the server
// (lib/admin/parse.ts), so the two can never disagree.
// Safe on the client: plain data, no server code.

import { CARD_IDS, CEFR_LEVELS } from "@/lib/types";
import type { RowTable } from "@/lib/content-source";

export type FieldType =
  | "text"
  | "textarea"
  | "url"
  | "slug"
  | "list"
  | "metrics"
  | "screenshots"
  | "media"
  | "cards"
  | "select"
  | "boolean"
  | "project"
  | "group"
  | "icon-tech"
  | "icon-group"
  | "icon-soft";

export interface Field {
  name: string;
  label: string;
  type: FieldType;
  required?: boolean;
  /** Has a French version (stored in the row's `fr`). Empty French: English is shown. */
  translate?: boolean;
  help?: string;
  options?: readonly string[];
  rows?: number;
  max?: number;
  /** Booleans: unchecked on a new item (the others start checked). */
  startsOff?: boolean;
}

export interface EntitySpec {
  table: RowTable;
  /** Plural, for the list page and the menu. */
  title: string;
  singular: string;
  description: string;
  /** Field shown as the row's name in lists. */
  nameField: string;
  /** Second line in lists. */
  detailField?: string;
  fields: Field[];
  canCreate: boolean;
  canDelete: boolean;
  hasPublished: boolean;
  /** Ids are typed by the admin (projects) instead of generated. */
  slugId?: boolean;
  /** Reordering happens inside each group (skills). */
  scope?: "group_id";
}

const cards: Field = {
  name: "cards",
  label: "Cards (lenses)",
  type: "cards",
  options: CARD_IDS,
  help: "Which hero cards show this item. The Joker shows everything anyway; use it alone for hands-on jobs outside tech.",
};

export const ENTITIES: Record<string, EntitySpec> = {
  projects: {
    table: "projects",
    title: "Projects",
    singular: "project",
    description: "The cards in “Selected work” and their holographic scrolls.",
    nameField: "title",
    detailField: "date",
    canCreate: true,
    canDelete: true,
    hasPublished: true,
    slugId: true,
    fields: [
      { name: "title", label: "Title", type: "text", required: true, translate: true, max: 160 },
      { name: "id", label: "Link id", type: "slug", required: true, help: "Lowercase letters, numbers and dashes, e.g. smart-room. Jobs link to the project with it." },
      { name: "published", label: "Published (visible on the site)", type: "boolean" },
      cards,
      { name: "date", label: "Dates", type: "text", translate: true, help: "e.g. “Feb - Jun 2024”. Leave empty while the dates are not confirmed: the site then shows none." },
      { name: "context", label: "Context", type: "textarea", translate: true, rows: 2 },
      { name: "summary", label: "Summary", type: "textarea", required: true, translate: true, rows: 4 },
      { name: "highlights", label: "What I did", type: "list", translate: true, help: "One point per line. French: the same number of lines, in the same order." },
      { name: "metrics", label: "Results", type: "metrics", translate: true, help: "One per line: label | value, e.g. “Accuracy | 92.57%”. Never invent numbers." },
      { name: "metrics_caveat", label: "Results caveat", type: "textarea", translate: true, rows: 2, help: "Required when there are results. Shown right under the numbers." },
      { name: "disclaimer", label: "Disclaimer", type: "textarea", translate: true, rows: 2, help: "Optional. Shown under the results, e.g. “not a certified medical device”." },
      { name: "card_result", label: "Result on the card", type: "text", translate: true, help: "Optional. One result from Results above, printed on the project card with the caveat, e.g. “92.57% classification accuracy”." },
      { name: "impact", label: "Impact", type: "textarea", translate: true, rows: 2, help: "Optional. One real outcome, e.g. what changed for the people who used it. Never invent numbers. Empty: the scroll shows nothing." },
      { name: "status", label: "Status", type: "textarea", translate: true, rows: 2, help: "Be honest, e.g. “Prototype. Not published.”" },
      { name: "stack", label: "Stack", type: "list", help: "One per line. Tech names stay the same in French." },
      { name: "screenshots", label: "Screenshots", type: "screenshots", help: "Pick images from the media library. Each needs alt text." },
      { name: "github_url", label: "GitHub link", type: "url", help: "Optional. Shown in the scroll only when set." },
      { name: "kaggle_url", label: "Kaggle link", type: "url", help: "Optional. Shown in the scroll only when set." },
      { name: "live_url", label: "Live demo link", type: "url", help: "Optional. Shown in the scroll only when set." },
    ],
  },
  experience: {
    table: "experience",
    title: "Experience",
    singular: "job",
    description: "The jobs on the Experience timeline, newest first.",
    nameField: "role",
    detailField: "org",
    canCreate: true,
    canDelete: true,
    hasPublished: true,
    fields: [
      { name: "role", label: "Role", type: "text", required: true, translate: true, max: 160 },
      { name: "org", label: "Company", type: "text", required: true, max: 160 },
      { name: "dates", label: "Dates", type: "text", required: true, translate: true, help: "English must read “Mon YYYY - Mon YYYY” (e.g. “Jan 2024 - Jun 2024”): the site counts the months from it. French is free text, e.g. “janv. 2024 - juin 2024”." },
      { name: "published", label: "Published (visible on the site)", type: "boolean" },
      cards,
      { name: "summary", label: "Summary", type: "textarea", required: true, translate: true, rows: 4 },
      { name: "project_id", label: "Related project", type: "project", help: "Optional: the job then links to the project card." },
      { name: "logo", label: "Company logo", type: "media", help: "Optional. Without it the timeline shows the initials." },
    ],
  },
  skill_groups: {
    table: "skill_groups",
    title: "Skill groups",
    singular: "skill group",
    description: "The printed cards in the Skills section.",
    nameField: "name",
    canCreate: true,
    canDelete: true,
    hasPublished: false,
    fields: [
      { name: "name", label: "Name", type: "text", required: true, translate: true, max: 80 },
      { ...cards, help: "The card that owns the group gives it its color. No card: the Joker’s gold." },
      { name: "icon", label: "Icon", type: "icon-group" },
    ],
  },
  skills: {
    table: "skills",
    title: "Skills",
    singular: "skill",
    description: "The badges inside each skill group.",
    nameField: "name",
    canCreate: true,
    canDelete: true,
    hasPublished: false,
    scope: "group_id",
    fields: [
      { name: "name", label: "Name", type: "text", required: true, translate: true, max: 80, help: "Tech names usually stay the same in French: leave French empty." },
      { name: "group_id", label: "Group", type: "group", required: true },
      { ...cards, help: "Extra cards for this skill, on top of its group’s." },
      { name: "icon", label: "Icon", type: "icon-tech", help: "Empty: the default icon for this name, or a generic one." },
    ],
  },
  soft_skills: {
    table: "soft_skills",
    title: "Soft skills",
    singular: "soft skill",
    description: "The gold tiles under “The Human Side of My Work”.",
    nameField: "name",
    canCreate: true,
    canDelete: true,
    hasPublished: false,
    fields: [
      { name: "name", label: "Name", type: "text", required: true, translate: true, max: 80 },
      { name: "icon", label: "Icon", type: "icon-soft" },
    ],
  },
  education: {
    table: "education",
    title: "Degrees",
    singular: "degree",
    description: "The framed diplomas in Education.",
    nameField: "degree",
    detailField: "school",
    canCreate: true,
    canDelete: true,
    hasPublished: false,
    fields: [
      { name: "degree", label: "Degree", type: "text", required: true, translate: true },
      { name: "school", label: "School", type: "text", required: true, translate: true },
      { name: "dates", label: "Dates", type: "text", required: true, translate: true },
      { name: "grade", label: "Final grade", type: "text", translate: true, help: "As on the diploma, e.g. “15/20 (Assez bien)”." },
    ],
  },
  certifications: {
    table: "certifications",
    title: "Certifications",
    singular: "certification",
    description: "On the learning path in Education.",
    nameField: "name",
    detailField: "issuer",
    canCreate: true,
    canDelete: true,
    hasPublished: false,
    fields: [
      { name: "name", label: "Name", type: "text", required: true, translate: true },
      { name: "issuer", label: "Issuer", type: "text", required: true, translate: true },
      { name: "dates", label: "Dates", type: "text", required: true, translate: true, help: "English must read “Mon - Mon YYYY” or “Mon YYYY - Mon YYYY”." },
    ],
  },
  clubs: {
    table: "clubs",
    title: "Clubs",
    singular: "club",
    description: "On the learning path in Education.",
    nameField: "name",
    detailField: "org",
    canCreate: true,
    canDelete: true,
    hasPublished: false,
    fields: [
      { name: "name", label: "Name", type: "text", required: true, translate: true },
      { name: "org", label: "Organization", type: "text", required: true, translate: true },
      { name: "dates", label: "Dates", type: "text", required: true, translate: true, help: "English must read “YYYY - YYYY”." },
    ],
  },
  languages: {
    table: "languages",
    title: "Languages",
    singular: "language",
    description: "The CEFR tracks in Education.",
    nameField: "name",
    detailField: "level",
    canCreate: true,
    canDelete: true,
    hasPublished: false,
    fields: [
      { name: "name", label: "Language", type: "text", required: true, translate: true },
      { name: "level", label: "Level (CEFR)", type: "select", required: true, options: CEFR_LEVELS },
    ],
  },
  cards: {
    table: "cards",
    title: "Hero cards",
    singular: "card",
    description: "The hand of cards at the top. The Joker stays in the middle.",
    nameField: "label",
    detailField: "id",
    canCreate: false,
    canDelete: false,
    hasPublished: false,
    fields: [
      { name: "label", label: "Name", type: "text", required: true, translate: true },
      { name: "short", label: "Short name (printed on the card)", type: "text", required: true, translate: true, max: 16 },
      { name: "tagline", label: "Tagline (under the hand)", type: "textarea", required: true, translate: true, rows: 3 },
      { name: "intro", label: "Hero paragraph (while this card is picked)", type: "textarea", translate: true, rows: 3, help: "Optional, 1 or 2 sentences, only facts already on the site. Empty: the hero's main intro shows." },
      { name: "story", label: "Story (instead of the tagline)", type: "textarea", translate: true, rows: 6, help: "Optional, 3 or 4 sentences. Only the Joker uses it today. Empty: the tagline shows." },
      { name: "note", label: "Note on the card face", type: "text", translate: true, help: "Only the Joker uses it today." },
      { name: "motto", label: "Motto (after the name)", type: "text", translate: true, help: "Only the Joker uses it today." },
    ],
  },
};

export function entitySpec(key: string): EntitySpec | undefined {
  return Object.hasOwn(ENTITIES, key) ? ENTITIES[key] : undefined;
}

/** Card names for the admin (English labels from the lenses, not the content). */
export const CARD_NAMES: Record<string, string> = {
  "data-ai": "Data & AI",
  mobile: "Mobile",
  joker: "Joker",
  iot: "IoT",
  web: "Web",
};
