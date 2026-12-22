-- Hero paragraph per card, a result printed on a project card, and the hero's
-- second button. Approved by Wassim (2026-12-22); every sentence comes from
-- facts already on the site. Additive only: the site before it keeps working.
-- Text already written in the admin wins.

alter table public.cards add column intro text;
alter table public.projects add column card_result text;

update public.cards set
  intro = 'I build deep learning, computer vision and NLP models. My master''s project classifies chest X-rays and segments the lungs; the models run behind a Django API, inside a Flutter app.',
  fr = fr || jsonb_build_object('intro', 'Je construis des modèles de deep learning, de vision par ordinateur et de NLP. Mon projet de master classe des radiographies thoraciques et segmente les poumons ; les modèles tournent derrière une API Django, dans une application Flutter.'::text)
where id = 'data-ai' and intro is null;

update public.cards set
  intro = 'I build Flutter and Android apps for real clients, with Firebase or Django backends. For Neapolis Car, I built the admin app on my own; the customer app is on Google Play.',
  fr = fr || jsonb_build_object('intro', 'Je développe des applications Flutter et Android pour de vrais clients, avec Firebase ou Django. Pour Neapolis Car, j’ai construit seul l’application administrateur ; l’application client est sur Google Play.'::text)
where id = 'mobile' and intro is null;

update public.cards set
  intro = 'I work across data, mobile, IoT and web, and I build things end to end. Hands-on jobs in printing, calibration and telecom taught me to check quality and learn new tools fast.',
  fr = fr || jsonb_build_object('intro', 'Je travaille sur la data, le mobile, l’IoT et le web, et je construis de bout en bout. Mes emplois de terrain dans l’impression, l’étalonnage et les télécoms m’ont appris à contrôler la qualité et à apprendre vite de nouveaux outils.'::text)
where id = 'joker' and intro is null;

update public.cards set
  intro = 'I connect ESP32 boards, sensors and RFID readers to mobile apps and REST APIs. In my Smart Room, a Flutter app sends commands through a Django API to an ESP32 that controls the lights and appliances.',
  fr = fr || jsonb_build_object('intro', 'Je relie des cartes ESP32, des capteurs et des lecteurs RFID à des applications mobiles et à des API REST. Dans ma Smart Room, une application Flutter envoie des commandes par une API Django à un ESP32 qui contrôle les lumières et les appareils.'::text)
where id = 'iot' and intro is null;

update public.cards set
  intro = 'I build Django sites and REST APIs, deployed on Heroku and Railway. My APIs serve Flutter apps for conference management and my chest X-ray models.',
  fr = fr || jsonb_build_object('intro', 'Je construis des sites Django et des API REST, déployés sur Heroku et Railway. Mes API servent des applications Flutter de gestion de conférences et mes modèles de radiographie thoracique.'::text)
where id = 'web' and intro is null;

-- The EfficientNetB0 accuracy already in the project's results.
update public.projects set
  card_result = '92.57% classification accuracy',
  fr = fr || jsonb_build_object('card_result', '92,57 % d’accuracy en classification'::text)
where id = 'chest-xray' and card_result is null;

-- The hero's second button always leads to the projects (the CV stays in the header).
update public.sections set
  en = en || '{"cta_work":"View projects"}'::jsonb
where key = 'hero' and en->>'cta_work' = 'View work';
