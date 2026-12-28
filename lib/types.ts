// Types for the site content. It lives in Supabase (supabase/migrations);
// lib/content-source.ts rebuilds this shape from the tables, and
// supabase/seed/profile.json holds the first version of it.

/**
 * Lens ids used to tag projects and experience, and the hero cards.
 * "joker" (the wild card) also tags the hands-on jobs outside tech.
 */
export const CARD_IDS = ["data-ai", "mobile", "iot", "web", "joker"] as const;
export type CardId = (typeof CARD_IDS)[number];

/** Safe to use in client code: this file never imports the JSON. */
export function isCardId(value: unknown): value is CardId {
  return typeof value === "string" && (CARD_IDS as readonly string[]).includes(value);
}

/** Lens selected when the site opens. */
export const DEFAULT_CARD: CardId = "joker";

/** Site languages. English is the base content; French comes from the `fr` key. */
export const LOCALES = ["en", "fr"] as const;
export type Locale = (typeof LOCALES)[number];

/** Home page of each language. English stays at the root. */
export const LOCALE_PATHS: Record<Locale, string> = { en: "/", fr: "/fr" };

/** Open Graph locale of each language. */
export const OG_LOCALES: Record<Locale, string> = { en: "en_US", fr: "fr_FR" };

/** CEFR levels, lowest first. */
export const CEFR_LEVELS = ["A1", "A2", "B1", "B2", "C1", "C2"] as const;

export interface Language {
  name: string;
  /** CEFR level, one of CEFR_LEVELS, e.g. "B1". */
  level: string;
}

export interface Person {
  name: string;
  location: string;
  email: string;
  linkedin: string;
  languages: Language[];
}

/** Site address and search / social metadata. */
export interface Site {
  _note?: string;
  /** Final https:// address. Empty: see siteUrl() in lib/profile.ts. */
  url: string;
  title: string;
  description: string;
  /** Alt text of the Open Graph image. */
  og_alt: string;
}

/** Site-wide UI copy. */
export interface Ui {
  /** First link of the page, for keyboard users. */
  skip_link: string;
  /** Accessible name of the section menu. */
  nav_label: string;
  /** Menu name of the projects section (the others use their section title). */
  nav_work: string;
  /** Same for the education section: its full title is too long for the menu. */
  nav_education: string;
  /** Button that opens the menu on small screens. */
  menu_button: string;
  cv_button: string;
  /** Label of the light/dark switch. */
  theme_toggle: string;
  /** Label of the EN / FR switch. */
  language_switch: string;
  /** Each language's name, written in that language, e.g. "Français". */
  language_names: Record<Locale, string>;
}

/** UI copy for the hero section. */
export interface Hero {
  /** One line under the name. */
  headline: string;
  intro: string;
  cta_contact: string;
  cta_work: string;
  /** Visible label for the card hand. */
  cards_label: string;
  cards_hint: string;
  /** Prefix read before the active card's tagline, e.g. "Now showing". */
  active_label: string;
  /** Words next to the numbers on the back of a card (one / many). */
  back_project: string;
  back_projects: string;
  back_job: string;
  back_jobs: string;
  back_skills: string;
}

/** UI copy for the "Selected work" section. */
export interface Work {
  title: string;
  intro: string;
  /** Heading above the large cards. */
  featured_heading: string;
  /** Heading above the projects that match the active lens. */
  match_heading: string;
  /** Not shown any more: the other projects are under `more_heading`. */
  other_heading: string;
  /** Button that opens the projects outside the active lens. */
  more_heading: string;
  stack_label: string;
  status_label: string;
  details_button: string;
  close_button: string;
  highlights_heading: string;
  metrics_heading: string;
  impact_heading: string;
  overview_heading: string;
  timeline_heading: string;
  video_heading: string;
  screenshots_heading: string;
  /** The line shown while a project has no screenshots. */
  screenshot_placeholder: string;
  /** Read aloud before the alt text: the button that opens a screenshot in a large view. */
  screenshot_open: string;
  /** Read aloud: the arrows of the large view. */
  screenshot_previous: string;
  screenshot_next: string;
  /** Name (read aloud) and labels of a project's GitHub / Kaggle / live demo buttons, shown only when set. */
  links_heading: string;
  github_link: string;
  kaggle_link: string;
  live_link: string;
}

/** The short "How I work" section: a title and three sentences. */
export interface HowIWork {
  title: string;
  points: string[];
}

/** UI copy for the "Experience" section. */
export interface ExperienceSection {
  title: string;
  intro: string;
  match_heading: string;
  other_heading: string;
  /** Button that opens the hands-on jobs outside tech. */
  hands_on_heading: string;
  /** Link from a job to its project card. */
  project_link: string;
  /** Opens / closes the details of a job. */
  show_more: string;
  show_less: string;
  /** Words after the numbers in the summary line: "8 roles · 5 in tech · 3 hands-on". */
  stat_roles: string;
  stat_tech: string;
  stat_hands_on: string;
  /** Job length, counted from the dates (one / many). */
  month: string;
  months: string;
}

/** UI copy for the "Skills" section. */
export interface SkillsSection {
  title: string;
  intro: string;
  /** Shown instead of `intro` while only the main skills are listed. */
  main_intro: string;
  show_all: string;
  show_main: string;
  /** Screen-reader text after a skill that matches the active lens. */
  match_label: string;
  /** Small label above the soft skills, e.g. "Soft skills". */
  soft_heading: string;
  soft_title: string;
  soft_intro: string;
}

/** UI copy for the "Education & certifications" section. */
export interface EducationSection {
  title: string;
  intro: string;
  education_heading: string;
  /** Read before the grade, e.g. "Final grade". */
  grade_label: string;
  certifications_heading: string;
  clubs_heading: string;
  languages_heading: string;
  /** Screen-reader prefix for a language level, e.g. "Level". */
  level_label: string;
  /** Heading of the line with the certifications and clubs by year. */
  path_heading: string;
  /** Kind of each item on the learning path. */
  cert_label: string;
  club_label: string;
  /** Words after the numbers in the summary line. */
  stat_degrees: string;
  stat_certifications: string;
  stat_clubs: string;
  stat_languages: string;
}

/** UI copy for the "Contact" section: email, LinkedIn and the contact form. */
export interface ContactSection {
  title: string;
  heading: string;
  intro: string;
  email_label: string;
  linkedin_label: string;
  /** Visible text of the LinkedIn link. */
  linkedin_text: string;
  /** Screen-reader note on links that open a new tab. */
  new_tab: string;
  form_heading: string;
  form_name: string;
  form_email: string;
  form_message: string;
  form_send: string;
  form_sending: string;
  form_sent: string;
  form_invalid: string;
  /** What to fix, under each field. */
  form_error_name: string;
  form_error_email: string;
  form_error_message: string;
  form_error: string;
  form_too_many: string;
  /** Short note under the form: what the name and email are used for. */
  form_privacy: string;
}

/** Sections the admin can hide. The hero is always shown. */
export interface Visibility {
  work: boolean;
  how_i_work: boolean;
  experience: boolean;
  skills: boolean;
  education: boolean;
  contact: boolean;
}

/**
 * Icons picked in the admin, keyed by the English names (French names map
 * back by position). Missing: the lib/skill-icons.ts maps, then a generic icon.
 */
export interface Icons {
  groups: Record<string, string>;
  skills: Record<string, string>;
  soft: Record<string, string>;
}

/** UI copy for the site footer. */
export interface Footer {
  back_to_top: string;
  built_with: string;
}

/** Copy of the 404 page, shown in every language at once. */
export interface NotFound {
  title: string;
  text: string;
  home_link: string;
}

export interface Card {
  id: CardId;
  /** Short name for the card's corner index, e.g. "IoT". */
  short: string;
  label: string;
  /** Optional line printed on the card face, e.g. the Joker's "Wild card. Hands-on." */
  note?: string;
  /** Optional statement shown after the label under the hand, e.g. the Joker's. */
  motto?: string;
  tagline: string;
  /** Optional short text shown instead of the tagline, e.g. the Joker's personal story. */
  story?: string;
  /** Optional hero paragraph while this card is picked. Missing: the hero's own intro. */
  intro?: string;
}

/** Facts printed on the back of a hero card, counted from the JSON. */
export interface CardBack {
  projects: number;
  jobs: number;
  /** Skills of this lens, in JSON order (the Joker: every skill). */
  skills: string[];
}

/** Skill group name -> list of skills, e.g. "Mobile": ["Flutter", ...]. */
export type Skills = Record<string, string[]>;

/**
 * Which lenses each skill belongs to. A skill matches a lens when its group
 * or the skill itself lists that lens.
 */
export interface SkillLenses {
  _note?: string;
  groups: Record<string, CardId[]>;
  skills: Record<string, CardId[]>;
}

export interface Metric {
  label: string;
  value: string;
}

/** A video of a project: files in public/ ("/projects/...") or in the videos bucket (https://...). */
export interface ProjectVideo {
  src: string;
  poster: string;
  width: number;
  height: number;
}

/** One video per language; a language without one is left out (lib/videos.ts). */
export type ProjectVideos = Partial<Record<Locale, ProjectVideo>>;

/** A project screenshot: a file in public/ ("/projects/...") or in the media bucket (https://...). */
export interface Screenshot {
  src: string;
  alt: string;
}

export interface Project {
  id: string;
  title: string;
  /** Lenses this project belongs to. */
  cards: CardId[];
  /** Leave out when the dates are not confirmed: the site then shows none. */
  date?: string;
  context?: string;
  summary: string;
  highlights?: string[];
  metrics?: Metric[];
  /** Required whenever `metrics` is present; must be shown next to them. */
  metrics_caveat?: string;
  /** What the project is not, shown under the results, e.g. "... not a certified medical device." */
  disclaimer?: string;
  /** One real outcome for the people who used it. Left out until Wassim writes it. */
  impact?: string;
  /** Optional result printed on the project card, taken from `metrics`; the caveat shows with it. */
  card_result?: string;
  /** Honest release status, e.g. "Prototype. Not published...". */
  status?: string;
  stack: string[];
  videos?: ProjectVideos;
  /** The one of `videos` for the page's language, picked in Work.tsx; not in the content. */
  video?: ProjectVideo;
  /** Empty until real screenshots exist; the scroll then shows one placeholder line. */
  screenshots: Screenshot[];
  github_url?: string;
  kaggle_url?: string;
  live_url?: string;
}

export interface Experience {
  role: string;
  org: string;
  dates: string;
  cards: CardId[];
  summary: string;
  /** Id of the related project, linked from the timeline. */
  project?: string;
  /** Company logo: a file in public/ or in the media bucket. Empty: a placeholder tile. */
  logo?: string;
}

export interface Education {
  degree: string;
  school: string;
  dates: string;
  /** Final grade as written on the diploma, e.g. "15/20 (Assez bien)". */
  grade?: string;
}

export interface Certification {
  name: string;
  issuer: string;
  dates: string;
}

export interface Club {
  name: string;
  org: string;
  dates: string;
}

/** The whole content, as rebuilt from the tables (and as in the seed file). */
export interface ProfileFile {
  _note: string;
  site: Site;
  person: Person;
  ui: Ui;
  hero: Hero;
  work: Work;
  how_i_work: HowIWork;
  experience_section: ExperienceSection;
  skills_section: SkillsSection;
  education_section: EducationSection;
  contact_section: ContactSection;
  footer: Footer;
  not_found: NotFound;
  visibility: Visibility;
  /** CV address per language, "" when there is none (lib/cv.ts). */
  cv: Record<Locale, string>;
  cards: Card[];
  skills: Skills;
  soft_skills: string[];
  skill_lenses: SkillLenses;
  icons: Icons;
  projects: Project[];
  experience: Experience[];
  education: Education[];
  certifications: Certification[];
  clubs: Club[];
  /** French text, laid over the English content (see Translation). */
  fr: Translation;
  /** Facts waiting for confirmation. Must never be rendered on the site. */
  unconfirmed: string[];
}

type DeepPartial<T> = T extends (infer U)[]
  ? DeepPartial<U>[]
  : T extends object
    ? { [K in keyof T]?: DeepPartial<T[K]> }
    : T;

/**
 * Another language, laid over the English content: same keys, same array
 * lengths and order. A field left out stays in English (tech names, stack...).
 * Skill groups and skill names are object keys in English, so they are
 * renamed with the two maps instead.
 */
export type Translation = DeepPartial<
  Omit<ProfileFile, "_note" | "unconfirmed" | "fr" | "skills" | "skill_lenses" | "icons" | "visibility" | "cv">
> & {
  _note?: string;
  /** English group name -> translated name, e.g. "Databases": "Bases de données". */
  skill_group_names?: Record<string, string>;
  /** English skill name -> translated name. Tech names stay as they are. */
  skill_names?: Record<string, string>;
};

/** What components get: one language, minus internal notes and unconfirmed items. */
export type Profile = Omit<ProfileFile, "_note" | "unconfirmed" | "fr">;
