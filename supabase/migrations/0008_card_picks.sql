-- Counts which hero card visitors pick. The card is in events.lens; no new
-- data about the visitor. Additive only.

alter table public.events drop constraint events_type_check;
alter table public.events add constraint events_type_check
  check (type in ('pageview', 'project_open', 'contact', 'card_pick'));

-- For the admin dashboard. Runs as the caller: RLS lets only admins read events.
create or replace function public.card_picks(p_from timestamptz, p_to timestamptz)
returns table (name text, n bigint)
language sql
stable
set search_path = ''
as $$
  select lens, count(*) from public.events
  where type = 'card_pick' and lens is not null and created_at >= p_from and created_at < p_to
  group by lens
  order by 2 desc;
$$;

revoke all on function public.card_picks(timestamptz, timestamptz) from public, anon;
grant execute on function public.card_picks(timestamptz, timestamptz) to authenticated;
