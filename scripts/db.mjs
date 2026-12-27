// Database tasks for the Supabase project (Postgres). Reads .env.local.
//
//   node scripts/db.mjs migrate              apply new files in supabase/migrations
//   node scripts/db.mjs seed [--force]       load supabase/seed/profile.json into the tables
//   node scripts/db.mjs create-admin         make ADMIN_EMAIL an admin (creates the user
//                                            with ADMIN_PASSWORD if it does not exist)
//   node scripts/db.mjs status               list tables with their row counts
//
// Uses the direct (non-pooling) Postgres URL, so it bypasses RLS: keep it to
// your own machine. Never commit .env.local.

import { readdirSync, readFileSync, existsSync } from "node:fs";
import { createHash } from "node:crypto";
import path from "node:path";
import { fileURLToPath } from "node:url";
import pg from "pg";
import { GROUP_ICONS, SOFT_ICONS, TECH_ICONS } from "../lib/skill-icons.ts";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
if (existsSync(path.join(root, ".env.local"))) process.loadEnvFile(path.join(root, ".env.local"));

function connect() {
  const url = process.env.POSTGRES_URL_NON_POOLING;
  if (!url) throw new Error("POSTGRES_URL_NON_POOLING is missing: run `vercel env pull` first.");
  // Supabase uses its own CA; the connection is still encrypted.
  return new pg.Client({ connectionString: url.replace(/[?&]sslmode=[^&]*/, ""), ssl: { rejectUnauthorized: false } });
}

async function migrate(db) {
  await db.query("create schema if not exists private");
  await db.query(
    "create table if not exists private.migrations (name text primary key, checksum text not null, applied_at timestamptz not null default now())",
  );
  const done = new Map((await db.query("select name, checksum from private.migrations")).rows.map((r) => [r.name, r.checksum]));
  const dir = path.join(root, "supabase", "migrations");
  const files = readdirSync(dir).filter((f) => f.endsWith(".sql")).sort();
  for (const file of files) {
    // Git on Windows may rewrite the line endings: that is not a change.
    const sql = readFileSync(path.join(dir, file), "utf8").replace(/\r\n/g, "\n");
    const checksum = createHash("sha256").update(sql).digest("hex");
    if (done.has(file)) {
      if (done.get(file) !== checksum) throw new Error(`${file} changed after it was applied: add a new migration instead.`);
      continue;
    }
    await db.query("begin");
    try {
      await db.query(sql);
      await db.query("insert into private.migrations (name, checksum) values ($1, $2)", [file, checksum]);
      await db.query("commit");
      console.log(`applied ${file}`);
    } catch (error) {
      await db.query("rollback");
      throw new Error(`${file} failed: ${error.message}`);
    }
  }
  console.log("migrations up to date");
}

/** Drops keys whose value is undefined, so `fr` only holds real translations. */
const clean = (obj) => Object.fromEntries(Object.entries(obj ?? {}).filter(([k, v]) => v !== undefined && !k.startsWith("_")));

async function seed(db, force) {
  const file = path.join(root, "supabase", "seed", "profile.json");
  const data = JSON.parse(readFileSync(file, "utf8"));
  const fr = data.fr;

  const { rows } = await db.query("select count(*)::int as n from public.projects");
  if (rows[0].n > 0 && !force) throw new Error("The tables already hold content. Run with --force to replace it.");

  await db.query("begin");
  try {
    await db.query(
      "truncate public.sections, public.cards, public.experience, public.projects, public.skills, public.skill_groups, public.soft_skills, public.education, public.certifications, public.clubs, public.languages, private.notes",
    );

    // Site-wide copy. person.languages becomes its own table; the phone number
    // and the unconfirmed facts go to private.notes, never to a public table.
    const { phone, languages, ...person } = data.person;
    const { languages: frLanguages, ...frPerson } = fr.person ?? {};
    const sectionKeys = ["site", "ui", "hero", "work", "how_i_work", "experience_section", "skills_section",
      "education_section", "contact_section", "footer", "not_found", "visibility"];
    await db.query("insert into public.sections (key, en, fr) values ($1, $2, $3)", ["person", person, clean(frPerson)]);
    for (const key of sectionKeys) {
      if (!data[key]) throw new Error(`profile.json has no "${key}"`);
      await db.query("insert into public.sections (key, en, fr) values ($1, $2, $3)", [key, clean(data[key]), clean(fr[key])]);
    }
    await db.query("insert into private.notes (key, value) values ('phone', $1), ('unconfirmed', $2)", [
      JSON.stringify(phone ?? ""),
      JSON.stringify(data.unconfirmed ?? []),
    ]);

    for (const [i, c] of data.cards.entries()) {
      const t = { ...fr.cards?.[i] };
      delete t.id;
      await db.query(
        "insert into public.cards (id, position, short, label, note, motto, tagline, fr, story, intro) values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)",
        [c.id, i, c.short, c.label, c.note ?? null, c.motto ?? null, c.tagline, clean(t), c.story ?? null, c.intro ?? null],
      );
    }

    for (const [i, p] of data.projects.entries()) {
      const t = { ...fr.projects?.[i] };
      delete t.id;
      await db.query(
        `insert into public.projects (id, position, title, cards, date, context, summary, highlights, metrics,
           metrics_caveat, status, stack, screenshots, github_url, live_url, fr, featured, disclaimer, impact, card_result, videos, kaggle_url)
         values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21,$22)`,
        [p.id, i, p.title, p.cards, p.date ?? null, p.context ?? null, p.summary, p.highlights ?? [],
          JSON.stringify(p.metrics ?? []), p.metrics_caveat ?? null, p.status ?? null, p.stack,
          JSON.stringify(p.screenshots ?? []), p.github_url ?? null, p.live_url ?? null, clean(t), p.featured ?? false,
          p.disclaimer ?? null, p.impact ?? null, p.card_result ?? null, JSON.stringify(p.videos ?? {}), p.kaggle_url ?? null],
      );
    }

    for (const [i, e] of data.experience.entries()) {
      await db.query(
        `insert into public.experience (position, role, org, dates, cards, summary, project_id, logo, fr)
         values ($1,$2,$3,$4,$5,$6,$7,$8,$9)`,
        [i, e.role, e.org, e.dates, e.cards, e.summary, e.project ?? null, e.logo ?? null, clean(fr.experience?.[i])],
      );
    }

    const groupNames = fr.skill_group_names ?? {};
    const skillNames = fr.skill_names ?? {};
    for (const [gi, [group, skills]] of Object.entries(data.skills).entries()) {
      const g = await db.query(
        "insert into public.skill_groups (position, name, cards, icon, fr) values ($1,$2,$3,$4,$5) returning id",
        [gi, group, data.skill_lenses.groups[group] ?? [], GROUP_ICONS[group] ?? null, clean({ name: groupNames[group] })],
      );
      for (const [si, skill] of skills.entries()) {
        await db.query(
          "insert into public.skills (group_id, position, name, cards, icon, fr) values ($1,$2,$3,$4,$5,$6)",
          [g.rows[0].id, si, skill, data.skill_lenses.skills[skill] ?? [], TECH_ICONS[skill] ?? null, clean({ name: skillNames[skill] })],
        );
      }
    }

    for (const [i, s] of data.soft_skills.entries()) {
      await db.query("insert into public.soft_skills (position, name, icon, fr) values ($1,$2,$3,$4)", [i, s, SOFT_ICONS[s] ?? null, clean({ name: fr.soft_skills?.[i] })]);
    }
    for (const [i, e] of data.education.entries()) {
      await db.query(
        "insert into public.education (position, degree, school, dates, grade, fr) values ($1,$2,$3,$4,$5,$6)",
        [i, e.degree, e.school, e.dates, e.grade ?? null, clean(fr.education?.[i])],
      );
    }
    for (const [i, c] of data.certifications.entries()) {
      await db.query(
        "insert into public.certifications (position, name, issuer, dates, fr) values ($1,$2,$3,$4,$5)",
        [i, c.name, c.issuer, c.dates, clean(fr.certifications?.[i])],
      );
    }
    for (const [i, c] of data.clubs.entries()) {
      await db.query("insert into public.clubs (position, name, org, dates, fr) values ($1,$2,$3,$4,$5)", [
        i, c.name, c.org, c.dates, clean(fr.clubs?.[i]),
      ]);
    }
    for (const [i, l] of languages.entries()) {
      await db.query("insert into public.languages (position, name, level, fr) values ($1,$2,$3,$4)", [
        i, l.name, l.level, clean(frLanguages?.[i]),
      ]);
    }

    await db.query("commit");
    console.log("seeded content from supabase/seed/profile.json");
  } catch (error) {
    await db.query("rollback");
    throw error;
  }
}

async function createAdmin(db) {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  if (!email) throw new Error("Set ADMIN_EMAIL (and ADMIN_PASSWORD for a new user).");

  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY ?? process.env.SUPABASE_SERVICE_ROLE_KEY;
  // Sign-ups are closed to every email not on this list (migration 0003).
  await db.query("insert into private.allowed_emails (email) values ($1) on conflict do nothing", [email]);
  let user = (await db.query("select id from auth.users where lower(email) = $1", [email])).rows[0];
  if (!user) {
    if (!password || password.length < 12) throw new Error("New admin: ADMIN_PASSWORD needs at least 12 characters.");
    // The Auth API hashes the password and fills every auth field correctly.
    const res = await fetch(`${url}/auth/v1/admin/users`, {
      method: "POST",
      headers: { apikey: key, Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ email, password, email_confirm: true }),
    });
    const body = await res.json();
    if (!res.ok) throw new Error(`Could not create the user: ${body.msg ?? body.message ?? res.status}`);
    user = { id: body.id };
    console.log(`created user ${email}`);
  }
  await db.query("insert into private.admins (user_id) values ($1) on conflict do nothing", [user.id]);
  console.log(`${email} is an admin`);
}

async function status(db) {
  const { rows } = await db.query(`
    select table_schema || '.' || table_name as t from information_schema.tables
    where table_schema in ('public', 'private') and table_type = 'BASE TABLE' order by 1`);
  for (const { t } of rows) {
    const [schema, name] = t.split(".");
    const n = (await db.query(`select count(*)::int as n from "${schema}"."${name}"`)).rows[0].n;
    console.log(`${t.padEnd(28)} ${n}`);
  }
}

const [command, ...args] = process.argv.slice(2);
const tasks = { migrate, seed: (db) => seed(db, args.includes("--force")), "create-admin": createAdmin, status };
if (!tasks[command]) {
  console.log("Usage: node scripts/db.mjs <migrate|seed [--force]|create-admin|status>");
  process.exit(1);
}
const db = connect();
await db.connect();
try {
  await tasks[command](db);
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
} finally {
  await db.end();
}
