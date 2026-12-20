-- The Joker's story: first sentence chosen by Wassim (2026-12-20). Only that
-- sentence changes; the migration stops if the text is no longer the draft.
do $$
begin
  update public.cards set
    story = replace(story, 'because a good idea rarely fits in one field.', 'because I like to learn how every part works.'),
    fr = fr || jsonb_build_object('story', replace(fr->>'story', 'car une bonne idée tient rarement dans un seul domaine.', 'car j’aime comprendre comment chaque partie fonctionne.'))
  where id = 'joker'
    and story like '%because a good idea rarely fits in one field.%'
    and fr->>'story' like '%car une bonne idée tient rarement dans un seul domaine.%';
  if not found then
    raise exception 'The Joker story was edited: change its first sentence in the admin.';
  end if;
end $$;
