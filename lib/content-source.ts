// Rebuilds the site content (ProfileFile) from the Supabase tables.
// English comes from the typed columns, French from each row's `fr` overlay,
// so lib/profile.ts can check and merge it exactly as it did the old JSON.
// Only published projects and jobs are read, whoever asks: the admin's
// checks then see the same content as a visitor.
import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Card, CardId, ProfileFile, Translation } from "./types";

type Fr = Record<string, unknown>;
type Row = Record<string, unknown> & { fr: Fr };

/** Drops null and undefined values, so optional fields stay absent. */
function compact<T extends Record<string, unknown>>(obj: T): T {
  return Object.fromEntries(Object.entries(obj).filter(([, v]) => v !== null && v !== undefined)) as T;
}

/** An empty list means "none": leave the field out, as the JSON did. */
const listOrNothing = <T,>(list: T[] | null | undefined) => (list && list.length ? list : undefined);

async function all(db: SupabaseClient, table: string, published = false): Promise<Row[]> {
  let query = db.from(table).select("*").order("position");
  if (published) query = query.eq("published", true);
  const { data, error } = await query;
  if (error) throw new Error(`Could not read ${table}: ${error.message}`);
  return (data ?? []) as Row[];
}

export async function fetchProfileFile(db: SupabaseClient): Promise<ProfileFile> {
  const [sectionRows, cards, projects, experience, groups, skills, soft, education, certifications, clubs, languages] =
    await Promise.all([
      db.from("sections").select("key, en, fr"),
      all(db, "cards"),
      all(db, "projects", true),
      all(db, "experience", true),
      all(db, "skill_groups"),
      all(db, "skills"),
      all(db, "soft_skills"),
      all(db, "education"),
      all(db, "certifications"),
      all(db, "clubs"),
      all(db, "languages"),
    ]);
  if (sectionRows.error) throw new Error(`Could not read sections: ${sectionRows.error.message}`);

  const sections = new Map((sectionRows.data ?? []).map((r) => [r.key as string, { en: r.en as Fr, fr: (r.fr ?? {}) as Fr }]));
  const section = (key: string) => {
    const s = sections.get(key);
    if (!s) throw new Error(`sections: the "${key}" row is missing`);
    return s;
  };
  const en = (key: string) => section(key).en;
  const fr = (key: string) => section(key).fr;

  const projectIds = new Set(projects.map((p) => p.id as string));
  const skillsOf = (groupId: unknown) => skills.filter((s) => s.group_id === groupId);
  const lensMap = (rows: Row[]) =>
    Object.fromEntries(rows.filter((r) => (r.cards as CardId[]).length).map((r) => [r.name as string, r.cards as CardId[]]));
  const iconMap = (rows: Row[]) =>
    Object.fromEntries(rows.filter((r) => r.icon).map((r) => [r.name as string, r.icon as string]));
  const nameMap = (rows: Row[]) =>
    Object.fromEntries(rows.filter((r) => r.fr.name).map((r) => [r.name as string, r.fr.name as string]));
  const sectionKeys = ["site", "ui", "hero", "work", "how_i_work", "experience_section", "skills_section",
    "education_section", "contact_section", "footer", "not_found"] as const;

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
    cards: cards.map((c) =>
      compact({ id: c.id, short: c.short, label: c.label, note: c.note, motto: c.motto, tagline: c.tagline }) as unknown as Card,
    ),
    skills: Object.fromEntries(groups.map((g) => [g.name as string, skillsOf(g.id).map((s) => s.name as string)])),
    soft_skills: soft.map((s) => s.name as string),
    skill_lenses: { groups: lensMap(groups), skills: lensMap(skills) },
    icons: { groups: iconMap(groups), skills: iconMap(skills), soft: iconMap(soft) },
    projects: projects.map((p) =>
      compact({
        id: p.id as string,
        title: p.title as string,
        cards: p.cards as CardId[],
        date: p.date as string | undefined,
        context: p.context as string | undefined,
        summary: p.summary as string,
        highlights: listOrNothing(p.highlights as string[]),
        metrics: listOrNothing(p.metrics as { label: string; value: string }[]),
        metrics_caveat: p.metrics_caveat as string | undefined,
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
