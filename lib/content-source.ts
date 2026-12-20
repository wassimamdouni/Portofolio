// Rebuilds the site content (ProfileFile) from the Supabase tables.
// English comes from the typed columns, French from each row's `fr` overlay,
// so lib/profile.ts can check and merge it exactly as it did the old JSON.
// Two steps: fetchRows() reads the raw rows, buildFile() turns them into the
// content. The admin applies a change to the rows in memory and checks the
// result with buildFile() before it writes anything.
// Only published projects and jobs reach the content, whoever asks: the
// admin's checks see the same content as a visitor.
import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import seed from "@/supabase/seed/profile.json";
import { BUNDLED_CV, type CvFiles } from "./cv";
import type { Card, CardId, ProfileFile, Translation } from "./types";

export type Fr = Record<string, unknown>;
export type Row = Record<string, unknown> & { fr: Fr };

/** Tables ordered by `position`. */
export const ROW_TABLES = [
  "cards", "projects", "experience", "skill_groups", "skills", "soft_skills",
  "education", "certifications", "clubs", "languages",
] as const;
export type RowTable = (typeof ROW_TABLES)[number];

export interface SectionRow {
  key: string;
  en: Fr;
  fr: Fr;
}

export type Rows = Record<RowTable, Row[]> & { sections: SectionRow[] };

export async function fetchRows(db: SupabaseClient): Promise<Rows> {
  const [sectionRows, ...tables] = await Promise.all([
    db.from("sections").select("key, en, fr"),
    ...ROW_TABLES.map((t) => db.from(t).select("*").order("position")),
  ]);
  if (sectionRows.error) throw new Error(`Could not read sections: ${sectionRows.error.message}`);
  const rows = { sections: (sectionRows.data ?? []) as SectionRow[] } as Rows;
  ROW_TABLES.forEach((t, i) => {
    const { data, error } = tables[i];
    if (error) throw new Error(`Could not read ${t}: ${error.message}`);
    rows[t] = (data ?? []) as Row[];
  });
  return rows;
}

export async function fetchProfileFile(db: SupabaseClient): Promise<ProfileFile> {
  return buildFile(await fetchRows(db));
}

/**
 * Text added to the code after the database was filled (a new label) comes
 * from the seed until its migration runs, in both languages. Only keys the
 * row does not have: text edited in the admin always wins.
 */
function withNewKeys(key: string, row: { en: Fr; fr: Fr }): { en: Fr; fr: Fr } {
  const en = (seed as Record<string, unknown>)[key] as Fr;
  const fr = ((seed.fr as Record<string, unknown>)[key] ?? {}) as Fr;
  const missing = Object.keys(en).filter((k) => !(k in row.en) && !k.startsWith("_"));
  const pick = (from: Fr) => Object.fromEntries(missing.filter((k) => k in from).map((k) => [k, from[k]]));
  return { en: { ...row.en, ...pick(en) }, fr: { ...row.fr, ...pick(fr) } };
}

/** Same for the "featured" column (migration 0005). */
const SEED_FEATURED = new Set(seed.projects.filter((p) => "featured" in p).map((p) => p.id));
const isFeatured = (row: Row) => (row.featured as boolean | undefined) ?? SEED_FEATURED.has(row.id as string);

/**
 * Same for the text columns of migration 0007: until it runs, the rows have
 * no such column and the seed file fills in, in both languages.
 */
function withNewColumns(row: Row, table: "projects" | "cards", columns: string[]): Row {
  const find = (list: { id: string }[]) => (list.find((item) => item.id === row.id) ?? {}) as Fr;
  const missing = columns.filter((c) => !(c in row));
  if (!missing.length) return row;
  const pick = (from: Fr) => Object.fromEntries(missing.filter((c) => c in from).map((c) => [c, from[c]]));
  return { ...row, ...pick(find(seed[table])), fr: { ...row.fr, ...pick(find(seed.fr[table])) } };
}

/** Drops null and undefined values, so optional fields stay absent. */
function compact<T extends Record<string, unknown>>(obj: T): T {
  return Object.fromEntries(Object.entries(obj).filter(([, v]) => v !== null && v !== undefined)) as T;
}

/** An empty list means "none": leave the field out, as the JSON did. */
const listOrNothing = <T,>(list: T[] | null | undefined) => (list && list.length ? list : undefined);

/** The content from the rows: pure, so the admin can run it on a changed copy. */
export function buildFile(rows: Rows): ProfileFile {
  const byPosition = (list: Row[]) => [...list].sort((a, b) => (a.position as number) - (b.position as number));
  const [cards, groups, skills, soft, education, certifications, clubs, languages] = (
    ["cards", "skill_groups", "skills", "soft_skills", "education", "certifications", "clubs", "languages"] as const
  ).map((t) => (t === "cards" ? byPosition(rows[t]).map((c) => withNewColumns(c, "cards", ["story"])) : byPosition(rows[t])));
  const projects = byPosition(rows.projects)
    .filter((p) => p.published)
    .map((p) => withNewColumns(p, "projects", ["disclaimer", "impact"]));
  const experience = byPosition(rows.experience).filter((e) => e.published);

  const sectionKeys = ["site", "ui", "hero", "work", "how_i_work", "experience_section", "skills_section",
    "education_section", "contact_section", "footer", "not_found"] as const;
  const sections = new Map(rows.sections.map((r) => [r.key, { en: r.en, fr: r.fr ?? {} }]));
  const section = (key: string) => {
    const s = sections.get(key);
    if (!s) throw new Error(`sections: the "${key}" row is missing`);
    return s;
  };
  const siteText = new Map(sectionKeys.map((k) => [k as string, withNewKeys(k, section(k))]));
  const en = (key: string) => (siteText.get(key) ?? section(key)).en;
  const fr = (key: string) => (siteText.get(key) ?? section(key)).fr;

  const projectIds = new Set(projects.map((p) => p.id as string));
  const skillsOf = (groupId: unknown) => skills.filter((s) => s.group_id === groupId);
  const lensMap = (rows: Row[]) =>
    Object.fromEntries(rows.filter((r) => (r.cards as CardId[]).length).map((r) => [r.name as string, r.cards as CardId[]]));
  const iconMap = (rows: Row[]) =>
    Object.fromEntries(rows.filter((r) => r.icon).map((r) => [r.name as string, r.icon as string]));
  const nameMap = (rows: Row[]) =>
    Object.fromEntries(rows.filter((r) => r.fr.name).map((r) => [r.name as string, r.fr.name as string]));
  const translation = {
    ...Object.fromEntries(sectionKeys.map((k) => [k, fr(k)])),
    person: { ...fr("person"), languages: languages.map((l) => l.fr) },
    cards: cards.map((c) => ({ ...c.fr, id: c.id })),
    projects: projects.map((p) => ({ ...p.fr, id: p.id })),
    experience: experience.map((e) => e.fr),
    education: education.map((e) => e.fr),
    certifications: certifications.map((c) => c.fr),
    clubs: clubs.map((c) => c.fr),
    soft_skills: soft.map((s) => (s.fr.name as string | undefined) ?? (s.name as string)),
    skill_group_names: nameMap(groups),
    skill_names: nameMap(skills),
  } as Translation;

  return {
    _note: "",
    unconfirmed: [],
    ...(Object.fromEntries(sectionKeys.map((k) => [k, en(k)])) as unknown as Pick<ProfileFile, (typeof sectionKeys)[number]>),
    person: {
      ...(en("person") as Omit<ProfileFile["person"], "languages">),
      languages: languages.map((l) => ({ name: l.name as string, level: l.level as string })),
    },
    visibility: en("visibility") as unknown as ProfileFile["visibility"],
    // No row until the first CV is saved in the admin.
    cv: { ...BUNDLED_CV, ...(sections.get("cv")?.en as Partial<CvFiles> | undefined) },
    cards: cards.map((c) =>
      compact({ id: c.id, short: c.short, label: c.label, note: c.note, motto: c.motto, tagline: c.tagline, story: c.story }) as unknown as Card,
    ),
    skills: Object.fromEntries(groups.map((g) => [g.name as string, skillsOf(g.id).map((s) => s.name as string)])),
    soft_skills: soft.map((s) => s.name as string),
    skill_lenses: { groups: lensMap(groups), skills: lensMap(skills) },
    icons: { groups: iconMap(groups), skills: iconMap(skills), soft: iconMap(soft) },
    projects: projects.map((p) =>
      compact({
        id: p.id as string,
        title: p.title as string,
        featured: isFeatured(p) || undefined,
        cards: p.cards as CardId[],
        date: p.date as string | undefined,
        context: p.context as string | undefined,
        summary: p.summary as string,
        highlights: listOrNothing(p.highlights as string[]),
        metrics: listOrNothing(p.metrics as { label: string; value: string }[]),
        metrics_caveat: p.metrics_caveat as string | undefined,
        disclaimer: p.disclaimer as string | undefined,
        impact: p.impact as string | undefined,
        status: p.status as string | undefined,
        stack: p.stack as string[],
        screenshots: (p.screenshots ?? []) as { src: string; alt: string }[],
        github_url: p.github_url as string | undefined,
        live_url: p.live_url as string | undefined,
      }),
    ),
    experience: experience.map((e) =>
      compact({
        role: e.role as string,
        org: e.org as string,
        dates: e.dates as string,
        cards: e.cards as CardId[],
        summary: e.summary as string,
        // A link to a hidden project would lead nowhere: drop it.
        project: projectIds.has(e.project_id as string) ? (e.project_id as string) : undefined,
        logo: e.logo as string | undefined,
      }),
    ),
    education: education.map((e) =>
      compact({ degree: e.degree as string, school: e.school as string, dates: e.dates as string, grade: e.grade as string | undefined }),
    ),
    certifications: certifications.map((c) => ({ name: c.name as string, issuer: c.issuer as string, dates: c.dates as string })),
    clubs: clubs.map((c) => ({ name: c.name as string, org: c.org as string, dates: c.dates as string })),
    fr: translation,
  };
}
