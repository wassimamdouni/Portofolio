-- Layout redesign: the projects shown as large cards, and the new labels.
-- Additive only, so the version of the site without the redesign keeps working.

alter table public.projects add column featured boolean not null default false;

update public.projects set featured = true where id in ('chest-xray', 'neapolis-car', 'smart-room');

-- New text. A value already in the table wins over the one here.
update public.sections set
  en = '{"skip_link":"Skip to content","nav_label":"Main menu","nav_work":"Projects","menu_button":"Menu","cv_button":"Download CV"}'::jsonb || en,
  fr = '{"skip_link":"Aller au contenu","nav_label":"Menu principal","nav_work":"Projets","menu_button":"Menu","cv_button":"Télécharger le CV"}'::jsonb || fr
where key = 'ui';

update public.sections set
  en = '{"headline":"Data & AI, Mobile, IoT and Web Developer"}'::jsonb || en,
  fr = '{"headline":"Développeur Data & IA, mobile, IoT et web"}'::jsonb || fr
where key = 'hero';

update public.sections set
  en = '{"featured_heading":"Featured projects"}'::jsonb || en,
  fr = '{"featured_heading":"Projets phares"}'::jsonb || fr
where key = 'work';

update public.sections set
  en = '{"show_more":"Show more","show_less":"Show less"}'::jsonb || en,
  fr = '{"show_more":"Voir plus","show_less":"Voir moins"}'::jsonb || fr
where key = 'experience_section';

update public.sections set
  en = '{"main_intro":"The main skills for the card you picked.","show_all":"Show all skills","show_main":"Show main skills only"}'::jsonb || en,
  fr = '{"main_intro":"Les principales compétences de la carte choisie.","show_all":"Voir toutes les compétences","show_main":"Voir seulement les principales"}'::jsonb || fr
where key = 'skills_section';
