-- Label (read aloud) of the button that opens a screenshot in a large view.
-- Additive only: until it runs, the site takes the label from the seed file.
update public.sections set
  en = '{"screenshot_open":"Open larger"}'::jsonb || en,
  fr = '{"screenshot_open":"Agrandir"}'::jsonb || fr
where key = 'work';
