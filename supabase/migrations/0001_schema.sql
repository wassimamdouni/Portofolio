-- Portfolio schema: site content, contact inbox, privacy-friendly analytics,
-- media storage and the admin role.
--
-- Content: English lives in typed columns. `fr` holds the French overlay of
-- the same row (same keys; a missing key stays English), so lib/content.ts can
-- rebuild the profile the site has always used and run the same checks.
--
-- Security model:
-- - Anyone (anon key) may read published content. Nothing else.
-- - Only users listed in private.admins may write content, read messages,
--   read analytics and change media (checked by private.is_admin()).
-- - Contact messages and analytics events are inserted on the server with
--   the secret key after validation; visitors have no direct access.

create schema if not exists private;

-- ---------------------------------------------------------------- admins

create table private.admins (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

create or replace function private.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from private.admins where user_id = (select auth.uid()));
$$;

grant usage on schema private to anon, authenticated;
revoke all on function private.is_admin() from public;
grant execute on function private.is_admin() to anon, authenticated;

-- Lets the app ask "am I an admin?" without exposing the admins table.
create or replace function public.am_i_admin()
returns boolean
language sql
stable
set search_path = ''
as $$ select private.is_admin(); $$;

-- Facts and contact details that must never reach the public site.
create table private.notes (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now()
);

-- Lens ids. Kept in sync with CARD_IDS in lib/types.ts.
create domain public.card_id as text
  check (value in ('data-ai', 'mobile', 'iot', 'web', 'joker'));

-- Keeps updated_at current on every content row.
create or replace function private.touch()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

-- -------------------------------------------------------------- content

-- Site-wide copy and settings, one JSON object per key:
-- site, person, ui, hero, work, how_i_work, experience_section,
-- skills_section, education_section, contact_section, footer, not_found,
-- visibility.
create table public.sections (
  key text primary key,
  en jsonb not null,
  fr jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

create table public.cards (
  id public.card_id primary key,
  position int not null,
  short text not null,
  label text not null,
  note text,
  motto text,
  tagline text not null,
  fr jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

create table public.projects (
  id text primary key check (id ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  position int not null,
  published boolean not null default true,
  title text not null,
  cards public.card_id[] not null default '{}',
  date text,
  context text,
  summary text not null,
  highlights text[] not null default '{}',
  -- [{ "label": "...", "value": "..." }]
  metrics jsonb not null default '[]'::jsonb,
  metrics_caveat text,
  status text,
  stack text[] not null default '{}',
  -- [{ "src": "https://... or /...", "alt": "..." }]
  screenshots jsonb not null default '[]'::jsonb,
  github_url text check (github_url ~ '^https://'),
  live_url text check (live_url ~ '^https://'),
  fr jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.experience (
  id uuid primary key default gen_random_uuid(),
  position int not null,
  published boolean not null default true,
  role text not null,
  org text not null,
  dates text not null,
  cards public.card_id[] not null default '{}',
  summary text not null,
  project_id text references public.projects (id) on update cascade on delete set null,
  logo text,
  fr jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
create index experience_project_id_idx on public.experience (project_id);

create table public.skill_groups (
  id uuid primary key default gen_random_uuid(),
  position int not null,
  name text not null unique,
  cards public.card_id[] not null default '{}',
  fr jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

create table public.skills (
  id uuid primary key default gen_random_uuid(),
  group_id uuid not null references public.skill_groups (id) on delete cascade,
  position int not null,
  name text not null unique,
  cards public.card_id[] not null default '{}',
  fr jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
create index skills_group_id_idx on public.skills (group_id, position);

create table public.soft_skills (
  id uuid primary key default gen_random_uuid(),
  position int not null,
  name text not null,
  fr jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

create table public.education (
  id uuid primary key default gen_random_uuid(),
  position int not null,
  degree text not null,
  school text not null,
  dates text not null,
  grade text,
  fr jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

create table public.certifications (
  id uuid primary key default gen_random_uuid(),
  position int not null,
  name text not null,
  issuer text not null,
  dates text not null,
  fr jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

create table public.clubs (
  id uuid primary key default gen_random_uuid(),
  position int not null,
  name text not null,
  org text not null,
  dates text not null,
  fr jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

create table public.languages (
  id uuid primary key default gen_random_uuid(),
  position int not null,
  name text not null,
  level text not null check (level in ('A1', 'A2', 'B1', 'B2', 'C1', 'C2')),
  fr jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

do $$
declare t text;
begin
  foreach t in array array['sections', 'cards', 'projects', 'experience', 'skill_groups', 'skills',
                           'soft_skills', 'education', 'certifications', 'clubs', 'languages']
  loop
    execute format('create trigger touch before update on public.%I for each row execute function private.touch()', t);
    execute format('alter table public.%I enable row level security', t);
    execute format('create policy "admins write" on public.%I for all to authenticated using (private.is_admin()) with check (private.is_admin())', t);
  end loop;
end $$;

-- Public read. Projects and jobs can be hidden with `published`.
create policy "public read" on public.sections for select to anon, authenticated using (true);
create policy "public read" on public.cards for select to anon, authenticated using (true);
create policy "public read" on public.projects for select to anon, authenticated using (published or private.is_admin());
create policy "public read" on public.experience for select to anon, authenticated using (published or private.is_admin());
create policy "public read" on public.skill_groups for select to anon, authenticated using (true);
create policy "public read" on public.skills for select to anon, authenticated using (true);
create policy "public read" on public.soft_skills for select to anon, authenticated using (true);
create policy "public read" on public.education for select to anon, authenticated using (true);
create policy "public read" on public.certifications for select to anon, authenticated using (true);
create policy "public read" on public.clubs for select to anon, authenticated using (true);
create policy "public read" on public.languages for select to anon, authenticated using (true);

alter table private.notes enable row level security;
alter table private.admins enable row level security;

-- ------------------------------------------------------------- messages

create table public.messages (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  name text not null check (char_length(name) between 1 and 120),
  email text not null check (char_length(email) between 3 and 254),
  body text not null check (char_length(body) between 1 and 5000),
  locale text not null default 'en' check (locale in ('en', 'fr')),
  status text not null default 'unread' check (status in ('unread', 'read', 'archived')),
  -- Daily-rotating hash used only to limit how often one sender can write.
  sender text not null
);
create index messages_created_at_idx on public.messages (created_at desc);
create index messages_status_idx on public.messages (status, created_at desc);
create index messages_sender_idx on public.messages (sender, created_at desc);

alter table public.messages enable row level security;
create policy "admins read" on public.messages for select to authenticated using (private.is_admin());
create policy "admins update" on public.messages for update to authenticated using (private.is_admin()) with check (private.is_admin());
create policy "admins delete" on public.messages for delete to authenticated using (private.is_admin());

-- ---------------------------------------------------------------- events

-- Privacy-friendly analytics: no cookies, no IP address, no full user agent.
-- `visitor` is a hash of (secret salt, day, IP, user agent): it changes every
-- day and cannot be turned back into an IP.
create table public.events (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  type text not null check (type in ('pageview', 'project_open', 'contact')),
  path text not null check (char_length(path) <= 200),
  locale text check (locale in ('en', 'fr')),
  lens text,
  project_id text,
  referrer text check (char_length(referrer) <= 200),
  device text check (device in ('desktop', 'mobile', 'tablet')),
  browser text check (char_length(browser) <= 40),
  os text check (char_length(os) <= 40),
  country text check (char_length(country) <= 2),
  visitor text not null
);
create index events_created_at_idx on public.events (created_at desc);
create index events_type_created_at_idx on public.events (type, created_at desc);

alter table public.events enable row level security;
create policy "admins read" on public.events for select to authenticated using (private.is_admin());
create policy "admins delete" on public.events for delete to authenticated using (private.is_admin());

-- ----------------------------------------------------------------- media

-- Public bucket: files are served by URL to everyone. Only admins can list,
-- upload, replace or delete.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('media', 'media', true, 10485760,
        array['image/png', 'image/jpeg', 'image/webp', 'image/gif', 'image/svg+xml', 'image/avif', 'application/pdf'])
on conflict (id) do nothing;

create policy "media admins read" on storage.objects for select to authenticated
  using (bucket_id = 'media' and private.is_admin());
create policy "media admins insert" on storage.objects for insert to authenticated
  with check (bucket_id = 'media' and private.is_admin());
create policy "media admins update" on storage.objects for update to authenticated
  using (bucket_id = 'media' and private.is_admin()) with check (bucket_id = 'media' and private.is_admin());
create policy "media admins delete" on storage.objects for delete to authenticated
  using (bucket_id = 'media' and private.is_admin());
