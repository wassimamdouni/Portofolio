-- Optional project texts (disclaimer, impact), the Joker's story and the new
-- labels. Additive only, so the version of the site before it keeps working.
-- Impact stays empty: Wassim writes it in the admin (see "_impact_todo" in
-- supabase/seed/profile.json).

alter table public.projects add column disclaimer text;
alter table public.projects add column impact text;
alter table public.cards add column story text;

update public.projects set
  disclaimer = 'Academic research prototype, not a certified medical device.',
  fr = fr || jsonb_build_object('disclaimer', 'Prototype de recherche universitaire, pas un dispositif médical certifié.'::text)
where id = 'chest-xray';

-- Draft by Claude from facts on the site, for Wassim to review.
update public.cards set
  story = 'I studied embedded and mobile systems first, then data science, because a good idea rarely fits in one field. My Smart Room needs an app, an API and an ESP32 board; my chest X-ray models run behind a Django API, inside a Flutter app. Hands-on jobs in printing, calibration and telecom taught me to check quality and learn new tools fast. So I work across data, mobile, IoT and web for one reason: I build things end to end.',
  fr = fr || jsonb_build_object('story', 'J’ai d’abord étudié les systèmes embarqués et mobiles, puis la data science, car une bonne idée tient rarement dans un seul domaine. Ma Smart Room a besoin d’une application, d’une API et d’une carte ESP32 ; mes modèles de radiographie thoracique tournent derrière une API Django, dans une application Flutter. Mes emplois de terrain dans l’impression, l’étalonnage et les télécoms m’ont appris à contrôler la qualité et à apprendre vite de nouveaux outils. Si je travaille à la fois sur la data, le mobile, l’IoT et le web, c’est pour une raison : je construis de bout en bout.'::text)
where id = 'joker';

-- New labels. A value already in the table wins over the one here.
update public.sections set
  en = '{"more_heading":"More projects","impact_heading":"Impact"}'::jsonb || en,
  fr = '{"more_heading":"Plus de projets","impact_heading":"Impact"}'::jsonb || fr
where key = 'work';

update public.sections set
  en = '{"earlier_heading":"Earlier experience"}'::jsonb || en,
  fr = '{"earlier_heading":"Expériences précédentes"}'::jsonb || fr
where key = 'experience_section';

update public.sections set
  en = '{"form_error_name":"Please write your name.","form_error_email":"Please write a full email address, like name@example.com.","form_error_message":"Please write a message (5,000 characters at most)."}'::jsonb || en,
  fr = '{"form_error_name":"Écrivez votre nom.","form_error_email":"Écrivez une adresse e-mail complète, comme nom@exemple.com.","form_error_message":"Écrivez un message (5 000 caractères au maximum)."}'::jsonb || fr
where key = 'contact_section';
