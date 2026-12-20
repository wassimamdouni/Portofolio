-- Copy changes of the portfolio polish. Text only, no schema change.

-- 1. Draft notes out of the public results footnotes.
-- TODO (internal, still to do; also kept as "_metrics_todo" in supabase/seed/profile.json):
--   chest-xray: Reported project results, not independently verified. The exact data split (reported as 70/15/15) is still to be checked against the thesis.
--   crop-classification: Reported project results on a 211-sample evaluation set, not independently verified. The exact split protocol is still to be confirmed.
--   arabic-hate-speech: Reported project results on 5,573 evaluation samples, not independently verified. The other classifiers scored 80-83%; SimpleRNN final metrics are not available.
update public.projects set
  metrics_caveat = 'Results as reported in the thesis.',
  fr = fr || jsonb_build_object('metrics_caveat', 'Résultats tels que présentés dans le mémoire.'::text)
where id = 'chest-xray';
update public.projects set
  metrics_caveat = 'Results as reported in the project, on a 211-sample evaluation set.',
  fr = fr || jsonb_build_object('metrics_caveat', 'Résultats tels que présentés dans le projet, sur un jeu d’évaluation de 211 échantillons.'::text)
where id = 'crop-classification';
update public.projects set
  metrics_caveat = 'Results as reported in the project, on 5,573 evaluation samples. The other classifiers scored 80-83%; SimpleRNN final metrics are not available.',
  fr = fr || jsonb_build_object('metrics_caveat', 'Résultats tels que présentés dans le projet, sur 5 573 échantillons d’évaluation. Les autres classifieurs ont obtenu 80 à 83 % ; les métriques finales du SimpleRNN ne sont pas disponibles.'::text)
where id = 'arabic-hate-speech';

-- 2. Project button and the one-line screenshots placeholder.
update public.sections set
  en = en || '{"details_button":"View details","screenshot_placeholder":"Screenshots coming soon"}'::jsonb,
  fr = fr || '{"details_button":"Voir les détails","screenshot_placeholder":"Captures d’écran bientôt disponibles"}'::jsonb
where key = 'work';

-- 3. Menu link to the education section. A value already in the table wins.
update public.sections set
  en = '{"nav_education":"Education"}'::jsonb || en,
  fr = '{"nav_education":"Formation"}'::jsonb || fr
where key = 'ui';

-- 4. Hero: lead with machine learning in a real mobile app.
update public.sections set
  en = en || '{"intro":"I put machine learning models to work in real mobile apps, like my chest X-ray project: deep learning served through a Django API and used in a Flutter app."}'::jsonb,
  fr = fr || '{"intro":"Je mets des modèles de machine learning au service de vraies applications mobiles, comme dans mon projet de radiographies thoraciques : du deep learning servi par une API Django et utilisé dans une application Flutter."}'::jsonb
where key = 'hero';
