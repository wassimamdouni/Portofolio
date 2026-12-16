-- 1. No public registration.
-- The Auth API still accepts sign-ups by default; this trigger refuses any
-- new account whose email is not on private.allowed_emails, so only the
-- admin created with scripts/db.mjs create-admin can ever exist.

create table private.allowed_emails (
  email text primary key check (email = lower(email))
);
alter table private.allowed_emails enable row level security;

create or replace function private.only_allowed_signups()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not exists (select 1 from private.allowed_emails where email = lower(new.email)) then
    raise exception 'Sign-ups are closed.' using errcode = '42501';
  end if;
  return new;
end;
$$;

create trigger only_allowed_signups
  before insert on auth.users
  for each row execute function private.only_allowed_signups();

-- 2. Analytics for the admin dashboard, in one call.
-- Times are bucketed in Tunis time. Raises unless the caller is an admin
-- (RLS on events would return nothing anyway).
-- `visitors` counts distinct daily hashes: one person on two days counts
-- twice, by design (no lasting id is kept).

create or replace function public.analytics(p_from timestamptz, p_to timestamptz, p_bucket text default 'day')
returns jsonb
language plpgsql
stable
set search_path = ''
as $$
declare
  tz constant text := 'Africa/Tunis';
  result jsonb;
begin
  if not private.is_admin() then
    raise exception 'Admins only.' using errcode = '42501';
  end if;
  if p_bucket not in ('hour', 'day', 'week', 'month') then
    raise exception 'Unknown bucket %', p_bucket;
  end if;

  with ev as (
    select * from public.events where created_at >= p_from and created_at < p_to
  ),
  views as (select * from ev where type = 'pageview'),
  prev as (
    select * from public.events
    where created_at >= p_from - (p_to - p_from) and created_at < p_from
  ),
  buckets as (
    select generate_series(
      date_trunc(p_bucket, p_from at time zone tz),
      date_trunc(p_bucket, (p_to - interval '1 second') at time zone tz),
      ('1 ' || p_bucket)::interval
    ) as t
  ),
  series as (
    select b.t,
           count(v.id) as views,
           count(distinct v.visitor) as visitors
    from buckets b
    left join views v on date_trunc(p_bucket, v.created_at at time zone tz) = b.t
    group by b.t
    order by b.t
  )
  select jsonb_build_object(
    'totals', jsonb_build_object(
      'views', (select count(*) from views),
      'visitors', (select count(distinct visitor) from views),
      'project_opens', (select count(*) from ev where type = 'project_open'),
      'contacts', (select count(*) from ev where type = 'contact'),
      'messages', (select count(*) from public.messages where created_at >= p_from and created_at < p_to)
    ),
    'previous', jsonb_build_object(
      'views', (select count(*) from prev where type = 'pageview'),
      'visitors', (select count(distinct visitor) from prev where type = 'pageview'),
      'project_opens', (select count(*) from prev where type = 'project_open'),
      'contacts', (select count(*) from prev where type = 'contact')
    ),
    'series', coalesce((select jsonb_agg(jsonb_build_object('t', to_char(t, 'YYYY-MM-DD"T"HH24:MI'), 'views', views, 'visitors', visitors)) from series), '[]'::jsonb),
    'pages', coalesce((select jsonb_agg(x) from (select path as name, count(*) as n from views group by path order by n desc limit 10) x), '[]'::jsonb),
    'referrers', coalesce((select jsonb_agg(x) from (select coalesce(referrer, '') as name, count(*) as n from views group by referrer order by n desc limit 10) x), '[]'::jsonb),
    'devices', coalesce((select jsonb_agg(x) from (select coalesce(device, 'unknown') as name, count(*) as n from views group by device order by n desc) x), '[]'::jsonb),
    'browsers', coalesce((select jsonb_agg(x) from (select coalesce(browser, 'Other') as name, count(*) as n from views group by browser order by n desc limit 8) x), '[]'::jsonb),
    'os', coalesce((select jsonb_agg(x) from (select coalesce(os, 'Other') as name, count(*) as n from views group by os order by n desc limit 8) x), '[]'::jsonb),
    'countries', coalesce((select jsonb_agg(x) from (select coalesce(country, '') as name, count(*) as n from views group by country order by n desc limit 12) x), '[]'::jsonb),
    'locales', coalesce((select jsonb_agg(x) from (select coalesce(locale, 'en') as name, count(*) as n from views group by locale order by n desc) x), '[]'::jsonb),
    'lenses', coalesce((select jsonb_agg(x) from (select lens as name, count(*) as n from views where lens is not null group by lens order by n desc) x), '[]'::jsonb),
    'projects', coalesce((select jsonb_agg(x) from (select project_id as name, count(*) as n from ev where type = 'project_open' group by project_id order by n desc limit 10) x), '[]'::jsonb)
  ) into result;

  return result;
end;
$$;

revoke all on function public.analytics(timestamptz, timestamptz, text) from public, anon;
grant execute on function public.analytics(timestamptz, timestamptz, text) to authenticated;
