-- Heading above a project's video (lib/videos.ts). Text written in the admin wins.
update public.sections set
  en = '{"video_heading":"Video"}'::jsonb || en,
  fr = '{"video_heading":"Vidéo"}'::jsonb || fr
where key = 'work';
