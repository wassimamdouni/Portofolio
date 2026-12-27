-- Optional Kaggle notebook link per project, shown next to GitHub / live demo.
-- Additive only: the site before it keeps working. Text written in the admin wins.
alter table public.projects add column kaggle_url text check (kaggle_url ~ '^https://');

update public.sections set
  en = '{"kaggle_link":"Notebook on Kaggle"}'::jsonb || en,
  fr = '{"kaggle_link":"Notebook sur Kaggle"}'::jsonb || fr
where key = 'work';
