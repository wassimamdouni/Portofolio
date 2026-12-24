-- Project videos, uploaded in the admin on the page of each project:
-- { "en": { "src", "poster", "width", "height" }, "fr": { ... } }. A language
-- without a video is left out (lib/videos.ts).
alter table public.projects add column videos jsonb not null default '{}'
  check (jsonb_typeof(videos) = 'object');

-- The Tamrino videos stay files of the site.
update public.projects set videos = '{
  "en": {"src": "/projects/tamrino/video-en.mp4", "poster": "/projects/tamrino/video-en.webp", "width": 1920, "height": 1080},
  "fr": {"src": "/projects/tamrino/video-fr.mp4", "poster": "/projects/tamrino/video-fr.webp", "width": 1920, "height": 1080}
}'::jsonb
where id = 'tamrino';

-- Their own public bucket, so the "media" bucket keeps its 10 MB limit.
-- 50 MB is the most the free plan takes. JPEG: the preview pictures.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('videos', 'videos', true, 52428800, array['video/mp4', 'image/jpeg'])
on conflict (id) do nothing;

create policy "videos admins read" on storage.objects for select to authenticated
  using (bucket_id = 'videos' and private.is_admin());
create policy "videos admins insert" on storage.objects for insert to authenticated
  with check (bucket_id = 'videos' and private.is_admin());
create policy "videos admins update" on storage.objects for update to authenticated
  using (bucket_id = 'videos' and private.is_admin()) with check (bucket_id = 'videos' and private.is_admin());
create policy "videos admins delete" on storage.objects for delete to authenticated
  using (bucket_id = 'videos' and private.is_admin());
