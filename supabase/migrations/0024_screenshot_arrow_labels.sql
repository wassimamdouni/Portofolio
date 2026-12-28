-- Labels (read aloud) of the arrows in the large view of a screenshot.
-- Additive only: until it runs, the site takes the labels from the seed file.
update public.sections set
  en = '{"screenshot_previous":"Previous screenshot","screenshot_next":"Next screenshot"}'::jsonb || en,
  fr = '{"screenshot_previous":"Capture précédente","screenshot_next":"Capture suivante"}'::jsonb || fr
where key = 'work';
