-- The Joker's hero paragraph repeated a sentence of the Joker story shown
-- beside it. New second sentence chosen by Wassim (2026-12-22); the first
-- stays. Only changes the text if it is still the one from 0011.

update public.cards set
  intro = 'I work across data, mobile, IoT and web, and I build things end to end. This card shows all my work: every project and every job, including the hands-on ones outside tech.',
  fr = fr || jsonb_build_object('intro', 'Je travaille sur la data, le mobile, l’IoT et le web, et je construis de bout en bout. Cette carte montre tout mon travail : chaque projet et chaque poste, y compris les emplois de terrain hors de la tech.'::text)
where id = 'joker'
  and intro = 'I work across data, mobile, IoT and web, and I build things end to end. Hands-on jobs in printing, calibration and telecom taught me to check quality and learn new tools fast.'
  and fr->>'intro' = 'Je travaille sur la data, le mobile, l’IoT et le web, et je construis de bout en bout. Mes emplois de terrain dans l’impression, l’étalonnage et les télécoms m’ont appris à contrôler la qualité et à apprendre vite de nouveaux outils.';
