-- React, TypeScript and Tailwind CSS (used in Tamrino) join the Web & Backend
-- skills. Same names in French. A skill already added in the admin is kept.
insert into public.skills (group_id, position, name, icon)
select g.id, (select coalesce(max(s.position), -1) from public.skills s where s.group_id = g.id) + v.n, v.name, v.icon
from public.skill_groups g
cross join (values (1, 'React', 'react'), (2, 'TypeScript', 'typescript'), (3, 'Tailwind CSS', 'tailwindcss')) as v (n, name, icon)
where g.name = 'Web & Backend'
on conflict (name) do nothing;
