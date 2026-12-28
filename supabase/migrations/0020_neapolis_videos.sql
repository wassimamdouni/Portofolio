-- Demo videos of Neapolis Car, one per language (2026-12-28).
-- Files of the site (public/projects/neapolis-car). A video already
-- uploaded in the admin wins.
update public.projects set videos = '{
  "en": {
    "src": "/projects/neapolis-car/video-en.mp4",
    "poster": "/projects/neapolis-car/video-en.webp",
    "width": 1920,
    "height": 1080
  },
  "fr": {
    "src": "/projects/neapolis-car/video-fr.mp4",
    "poster": "/projects/neapolis-car/video-fr.webp",
    "width": 1920,
    "height": 1080
  }
}'::jsonb
where id = 'neapolis-car' and videos = '{}'::jsonb;
