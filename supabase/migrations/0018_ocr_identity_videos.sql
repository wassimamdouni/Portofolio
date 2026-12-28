-- Demo videos of ID Card Check with OCR, one per language; approved by Wassim
-- (2026-12-28). Files of the site (public/projects/ocr-identity). A video already
-- uploaded in the admin wins.
update public.projects set videos = '{
  "en": {
    "src": "/projects/ocr-identity/video-en.mp4",
    "poster": "/projects/ocr-identity/video-en.webp",
    "width": 1920,
    "height": 1080
  },
  "fr": {
    "src": "/projects/ocr-identity/video-fr.mp4",
    "poster": "/projects/ocr-identity/video-fr.webp",
    "width": 1920,
    "height": 1080
  }
}'::jsonb
where id = 'ocr-identity' and videos = '{}'::jsonb;
