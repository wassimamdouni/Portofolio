-- Private notes (phone number, facts waiting for confirmation) for the admin
-- Settings page. The private schema is not exposed by the API, so these two
-- functions are the only way in, and only for admins.

create or replace function public.admin_notes()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not private.is_admin() then
    raise exception 'Admins only.' using errcode = '42501';
  end if;
  return coalesce((select jsonb_object_agg(key, value) from private.notes), '{}'::jsonb);
end;
$$;

create or replace function public.set_admin_note(p_key text, p_value jsonb)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not private.is_admin() then
    raise exception 'Admins only.' using errcode = '42501';
  end if;
  if p_key not in ('phone', 'unconfirmed') then
    raise exception 'Unknown note %', p_key;
  end if;
  insert into private.notes (key, value, updated_at) values (p_key, p_value, now())
  on conflict (key) do update set value = excluded.value, updated_at = now();
end;
$$;

revoke all on function public.admin_notes() from public, anon;
revoke all on function public.set_admin_note(text, jsonb) from public, anon;
grant execute on function public.admin_notes() to authenticated;
grant execute on function public.set_admin_note(text, jsonb) to authenticated;
