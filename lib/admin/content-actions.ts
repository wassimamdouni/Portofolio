"use server";
// Content changes from the admin. Each one:
// 1. checks the admin on the server (requireAdmin),
// 2. applies the change to a copy of all rows and runs the site's own checks
//    on the result (buildProfiles): a change that would break the site is
//    refused with the reasons, and nothing is written,
// 3. writes with the admin's session (RLS checks the admin again),
// 4. expires the "content" cache tag so both pages rebuild with it.

import { updateTag } from "next/cache";
import { BUNDLED_CV, isCvPath, mediaPath, type CvFiles } from "@/lib/cv";
import { LOCALES, type Locale, type ProjectVideo, type ProjectVideos } from "@/lib/types";
import { isVideoPath, VIDEO_BUCKET, videoPath } from "@/lib/videos";
import { buildFile, type Row, type Rows, type RowTable, type SectionRow } from "@/lib/content-source";
import { fetchRows } from "@/lib/content-source";
import { buildProfiles, CONTENT_TAG } from "@/lib/profile";
import { requireAdmin } from "./auth";
import { entitySpec, type EntitySpec } from "./entities";
import { parseEntityForm, type FieldErrors } from "./parse";

export interface SaveState {
  ok?: boolean;
  /** Set after a create: the new row's id, for the edit page. */
  id?: string;
  message?: string;
  fieldErrors?: FieldErrors;
  /** Problems the site's checks found in the result. */
  problems?: string[];
}

type Mutation =
  | { kind: "upsert"; table: RowTable; id: string; isNew: boolean; values: Record<string, unknown> }
  | { kind: "delete"; table: RowTable; id: string }
  | { kind: "positions"; table: RowTable; changes: { id: string; position: number }[] }
  | { kind: "section"; key: string; en: Record<string, unknown>; fr: Record<string, unknown> };

/** Section keys with no French version (lib/profile.ts refuses one). */
const SAME_IN_EVERY_LANGUAGE = new Set(["email", "linkedin", "url"]);

const nextPosition = (rows: Row[]) => rows.reduce((max, r) => Math.max(max, (r.position as number) + 1), 0);

/** The rows after a change, without touching the database. */
function simulate(rows: Rows, m: Mutation): Rows {
  const next = { ...rows } as Rows;
  if (m.kind === "section") {
    const row: SectionRow = { key: m.key, en: m.en, fr: m.fr };
    next.sections = rows.sections.some((s) => s.key === m.key)
      ? rows.sections.map((s) => (s.key === m.key ? { ...s, ...row } : s))
      : [...rows.sections, row];
    return next;
  }
  const list = rows[m.table];
  if (m.kind === "upsert") {
    next[m.table] = m.isNew
      ? [...list, { ...m.values } as Row]
      : list.map((r) => (r.id === m.id ? ({ ...r, ...m.values } as Row) : r));
    // A renamed project keeps its jobs linked (the database cascades too).
    if (m.table === "projects" && !m.isNew && m.values.id !== m.id) {
      next.experience = rows.experience.map((e) => (e.project_id === m.id ? { ...e, project_id: m.values.id } : e));
    }
  } else if (m.kind === "delete") {
    next[m.table] = list.filter((r) => r.id !== m.id);
    if (m.table === "skill_groups") next.skills = rows.skills.filter((s) => s.group_id !== m.id);
    if (m.table === "projects") {
      next.experience = rows.experience.map((e) => (e.project_id === m.id ? { ...e, project_id: null } : e));
    }
  } else {
    const moved = new Map(m.changes.map((c) => [c.id, c.position]));
    next[m.table] = list.map((r) => (moved.has(r.id as string) ? { ...r, position: moved.get(r.id as string) } : r));
  }
  return next;
}

/** Runs the site's checks on the changed rows. Null when the change is fine. */
async function refuse(db: Awaited<ReturnType<typeof requireAdmin>>["db"], m: Mutation): Promise<string[] | null> {
  const rows = await fetchRows(db);
  const result = buildProfiles(buildFile(simulate(rows, m)));
  return "errors" in result ? result.errors : null;
}

function done(message: string, extra: Partial<SaveState> = {}): SaveState {
  updateTag(CONTENT_TAG);
  return { ok: true, message, ...extra };
}

function dbError(error: { message: string; code?: string }): SaveState {
  if (error.code === "23505") return { message: "That name or id is already used. Pick another one." };
  if (error.code === "42501") return { message: "The database refused the change: you are not signed in as the admin." };
  return { message: `The database refused the change: ${error.message}` };
}

function getSpec(key: string): EntitySpec {
  const spec = entitySpec(key);
  if (!spec) throw new Error(`Unknown content type "${key}"`);
  return spec;
}

/** Create (id = null) or update one row from its form. */
export async function saveEntity(entity: string, id: string | null, _prev: SaveState, form: FormData): Promise<SaveState> {
  const { db } = await requireAdmin();
  const spec = getSpec(entity);
  if (!id && !spec.canCreate) return { message: `New ${spec.singular}s cannot be added.` };

  const { values, errors } = parseEntityForm(spec, form);
  if (Object.keys(errors).length) return { message: "Please fix the fields in red.", fieldErrors: errors };

  const rows = await fetchRows(db);
  const list = rows[spec.table];
  const current = id ? list.find((r) => r.id === id) : undefined;
  if (id && !current) return { message: `This ${spec.singular} no longer exists. Reload the list.` };

  const newId = spec.slugId ? String(values.id) : (id ?? crypto.randomUUID());
  if (spec.slugId && newId !== id && list.some((r) => r.id === newId)) {
    return { message: "Please fix the fields in red.", fieldErrors: { "en.id": "Another project already uses this id." } };
  }
  // A new row goes last; a skill moved to another group goes last there.
  const scopeChanged = spec.scope && current && current[spec.scope] !== values[spec.scope];
  if (!current || scopeChanged) {
    const peers = spec.scope ? list.filter((r) => r[spec.scope!] === values[spec.scope!]) : list;
    values.position = nextPosition(peers);
  }
  values.id = newId;

  const mutation: Mutation = { kind: "upsert", table: spec.table, id: id ?? newId, isNew: !current, values };
  const problems = buildProfiles(buildFile(simulate(rows, mutation)));
  if ("errors" in problems) return { message: "Not saved: the site would break with this change.", problems: problems.errors };

  const { error } = current
    ? await db.from(spec.table).update(values).eq("id", id!)
    : await db.from(spec.table).insert(values);
  if (error) return dbError(error);
  return done(current ? "Saved. The site is updated." : `The ${spec.singular} is added.`, { id: newId });
}

export async function deleteEntity(entity: string, id: string): Promise<SaveState> {
  const { db } = await requireAdmin();
  const spec = getSpec(entity);
  if (!spec.canDelete) return { message: `${spec.title} cannot be deleted.` };
  const rows = await fetchRows(db);
  const problems = buildProfiles(buildFile(simulate(rows, { kind: "delete", table: spec.table, id })));
  if ("errors" in problems) return { message: "Not deleted: the site would break.", problems: problems.errors };
  const { error } = await db.from(spec.table).delete().eq("id", id);
  if (error) return dbError(error);
  if (spec.table === "projects") {
    const videos = (rows.projects.find((r) => r.id === id)?.videos ?? {}) as ProjectVideos;
    const files = Object.values(videos).flatMap((v) => [videoPath(v.src), videoPath(v.poster)]).filter((f) => f !== null);
    if (files.length && (await db.storage.from(VIDEO_BUCKET).remove(files)).error) {
      return done("The project is deleted, but its video files are still in Supabase Storage (bucket “videos”).");
    }
  }
  return done(`The ${spec.singular} is deleted.`);
}

/** Moves a row one place up or down (inside its group for skills). */
export async function moveEntity(entity: string, id: string, direction: "up" | "down"): Promise<SaveState> {
  const { db } = await requireAdmin();
  const spec = getSpec(entity);
  const rows = await fetchRows(db);
  const row = rows[spec.table].find((r) => r.id === id);
  if (!row) return { message: "Not found. Reload the list." };
  const peers = rows[spec.table]
    .filter((r) => !spec.scope || r[spec.scope] === row[spec.scope])
    .sort((a, b) => (a.position as number) - (b.position as number));
  const at = peers.indexOf(row);
  const other = peers[direction === "up" ? at - 1 : at + 1];
  if (!other) return { ok: true };

  // Renumber the whole group so equal positions can never block a move.
  const order = peers.map((r) => r.id as string);
  order.splice(at, 1);
  order.splice(direction === "up" ? at - 1 : at + 1, 0, id);
  const changes = order.map((rid, position) => ({ id: rid, position }));

  const m: Mutation = { kind: "positions", table: spec.table, changes };
  const result = buildProfiles(buildFile(simulate(rows, m)));
  if ("errors" in result) return { message: "Not moved: the site would break.", problems: result.errors };
  for (const c of changes) {
    const { error } = await db.from(spec.table).update({ position: c.position }).eq("id", c.id);
    if (error) return dbError(error);
  }
  return done("Order saved.");
}

export async function setPublished(entity: string, id: string, published: boolean): Promise<SaveState> {
  const { db } = await requireAdmin();
  const spec = getSpec(entity);
  if (!spec.hasPublished) return { message: "This content is always shown." };
  const problems = await refuse(db, { kind: "upsert", table: spec.table, id, isNew: false, values: { published } });
  if (problems) return { message: "Not changed: the site would break.", problems };
  const { error } = await db.from(spec.table).update({ published }).eq("id", id);
  if (error) return dbError(error);
  return done(published ? "Published: it is on the site now." : "Hidden from the site.");
}

/**
 * Site text and settings (the sections table). The form sends "en.<path>"
 * and "fr.<path>" for every text in the section; paths use dots for nested
 * keys (ui.language_names.fr) and [] for lists.
 */
export async function saveSection(key: string, _prev: SaveState, form: FormData): Promise<SaveState> {
  const { db } = await requireAdmin();
  const rows = await fetchRows(db);
  const current = rows.sections.find((s) => s.key === key);
  if (!current) return { message: "Unknown section." };

  const fieldErrors: FieldErrors = {};
  const read = (lang: "en" | "fr", base: Record<string, unknown>, prefix = ""): Record<string, unknown> => {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(base)) {
      if (k.startsWith("_") || (lang === "fr" && SAME_IN_EVERY_LANGUAGE.has(k))) continue;
      const path = prefix ? `${prefix}.${k}` : k;
      const name = `${lang}.${path}`;
      if (typeof v === "boolean") {
        if (lang === "en") out[k] = form.get(name) !== null;
      } else if (Array.isArray(v)) {
        const list = String(form.get(name) ?? "").split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
        if (lang === "en" && !list.length) fieldErrors[name] = "Required.";
        if (list.length) out[k] = list;
      } else if (v && typeof v === "object") {
        const inner = read(lang, v as Record<string, unknown>, path);
        if (Object.keys(inner).length) out[k] = inner;
      } else {
        const text = String(form.get(name) ?? "").trim();
        // site.url may stay empty (the Vercel address is used then).
        if (lang === "en" && !text && path !== "url") fieldErrors[name] = "Required.";
        if (text || (lang === "en" && path === "url")) out[k] = text;
      }
    }
    return out;
  };
  const en = read("en", current.en);
  const fr = read("fr", current.en);
  // Keep internal notes ("_note") as they were.
  for (const [k, v] of Object.entries(current.en)) if (k.startsWith("_")) en[k] = v;
  if (key === "person" && en.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(en.email))) fieldErrors["en.email"] = "Not a valid email.";
  if (Object.keys(fieldErrors).length) return { message: "Please fix the fields in red.", fieldErrors };

  const problems = await refuse(db, { kind: "section", key, en, fr });
  if (problems) return { message: "Not saved: the site would break with this change.", problems };
  const { error } = await db.from("sections").update({ en, fr }).eq("key", key);
  if (error) return dbError(error);
  return done("Saved. The site is updated.");
}

/**
 * The CV of one language: a PDF the browser just uploaded to the media
 * bucket, or null to remove it. The file it replaces is deleted (only files
 * uploaded from Settings): a CV holds personal details, so no old copy stays.
 */
export async function saveCv(lang: Locale, path: string | null): Promise<SaveState> {
  const { db } = await requireAdmin();
  if (!LOCALES.includes(lang) || (path !== null && !isCvPath(path, lang))) return { message: "Unknown file." };
  const bucket = db.storage.from("media");
  // A refused upload must not stay online either.
  const refused = async (state: SaveState) => {
    if (path) await bucket.remove([path]);
    return state;
  };

  if (path) {
    const { data, error } = await bucket.info(path);
    if (error || !data) return { message: "The file did not arrive. Please try again." };
    if (data.contentType !== "application/pdf") return refused({ message: "The CV must be a PDF." });
  }

  const row = (await fetchRows(db)).sections.find((s) => s.key === "cv");
  const current: CvFiles = { ...BUNDLED_CV, ...(row?.en as Partial<CvFiles> | undefined) };
  const en = { ...current, [lang]: path ? bucket.getPublicUrl(path).data.publicUrl : "" };
  const problems = await refuse(db, { kind: "section", key: "cv", en, fr: {} });
  if (problems) return refused({ message: "Not saved: the site would break with this change.", problems });
  const { error } = await db.from("sections").upsert({ key: "cv", en, fr: {} });
  if (error) return refused(dbError(error));

  const old = mediaPath(current[lang]);
  const kept = old && old !== path && isCvPath(old, lang) ? (await bucket.remove([old])).error : null;
  const saved = path ? "CV saved. The site is updated." : "CV removed from the site.";
  return done(kept ? `${saved} The old file could not be deleted: delete it in Media, folder "documents".` : saved);
}

/** Files the browser just uploaded to the videos bucket: a whole video, or only a new preview. */
export type VideoChange = ProjectVideo | { poster: string };

/**
 * The video of a project in one language (paths in the videos bucket), or
 * null to remove it. Files it replaces are deleted; files of the site
 * (public/projects) are only unlinked.
 */
export async function saveProjectVideo(id: string, lang: Locale, change: VideoChange | null): Promise<SaveState> {
  const { db } = await requireAdmin();
  const sent = change ? ("src" in change ? [change.src, change.poster] : [change.poster]) : [];
  if (!LOCALES.includes(lang) || !sent.every((p) => isVideoPath(p, lang, p === change?.poster ? "jpg" : "mp4"))) {
    return { message: "Unknown file." };
  }
  const bucket = db.storage.from(VIDEO_BUCKET);
  // Files of a refused change must not stay online.
  const refused = async (state: SaveState) => {
    if (sent.length) await bucket.remove(sent);
    return state;
  };

  for (const path of sent) {
    const { data, error } = await bucket.info(path);
    if (error || !data) return refused({ message: "The file did not arrive. Please try again." });
  }

  const project = (await fetchRows(db)).projects.find((r) => r.id === id);
  if (!project) return refused({ message: "This project no longer exists. Reload the list." });
  const videos: ProjectVideos = { ...(project.videos as ProjectVideos | undefined) };
  const old = videos[lang];
  const url = (path: string) => bucket.getPublicUrl(path).data.publicUrl;
  if (!change) delete videos[lang];
  else if ("src" in change) {
    videos[lang] = { src: url(change.src), poster: url(change.poster), width: Number(change.width), height: Number(change.height) };
  } else if (old) videos[lang] = { ...old, poster: url(change.poster) };
  else return refused({ message: "Upload the video first." });

  const problems = await refuse(db, { kind: "upsert", table: "projects", id, isNew: false, values: { videos } });
  if (problems) return refused({ message: "Not saved: the site would break with this change.", problems });
  const { error } = await db.from("projects").update({ videos }).eq("id", id);
  if (error) return refused(dbError(error));

  const kept = new Set(Object.values(videos).flatMap((v) => [v.src, v.poster]));
  const unused = old ? [old.src, old.poster].filter((u) => !kept.has(u)).map(videoPath).filter((p) => p !== null) : [];
  const failed = unused.length ? (await bucket.remove(unused)).error : null;
  const saved = !change ? "Video removed from the site." : "src" in change ? "Video saved. The site is updated." : "Preview saved. The site is updated.";
  return done(failed ? `${saved} The old file could not be deleted: it is still in Supabase Storage (bucket “videos”).` : saved);
}
