-- Impact lines approved by Wassim (2026-12-20), from facts already on the site.
-- The five other app projects stay empty. Text written in the admin wins.

update public.projects set
  impact = 'The owner, staff and clients accepted the working prototype.',
  fr = fr || jsonb_build_object('impact', 'Le propriétaire, l’équipe et les clients ont accepté le prototype fonctionnel.'::text)
where id = 'body-gym' and impact is null;

update public.projects set
  impact = 'The customer app is on Google Play, and the owner and staff use the admin app to manage reservations.',
  fr = fr || jsonb_build_object('impact', 'L’application client est sur Google Play, et le propriétaire et l’équipe utilisent l’application administrateur pour gérer les réservations.'::text)
where id = 'neapolis-car' and impact is null;

update public.projects set
  impact = 'Both apps were completed and demonstrated to the company and the conference organizers.',
  fr = fr || jsonb_build_object('impact', 'Les deux applications ont été terminées et présentées à l’entreprise et aux organisateurs des conférences.'::text)
where id = 'sbc-conferences' and impact is null;
