-- Demo videos of the chest X-ray project, one per language; approved by Wassim
-- (2026-12-28). Files of the site (public/projects/chest-xray). A video already
-- uploaded in the admin wins.
update public.projects set videos = '{
  "en": {
    "src": "/projects/chest-xray/video-en.mp4",
    "poster": "/projects/chest-xray/video-en.webp",
    "width": 1920,
    "height": 1080
  },
  "fr": {
    "src": "/projects/chest-xray/video-fr.mp4",
    "poster": "/projects/chest-xray/video-fr.webp",
    "width": 1920,
    "height": 1080
  }
}'::jsonb
where id = 'chest-xray' and videos = '{}'::jsonb;
