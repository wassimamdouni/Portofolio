-- Icons chosen in the admin. Empty: the site falls back to the name maps in
-- lib/skill-icons.ts, then to a generic icon, so a new skill never breaks a page.

-- Sprite symbol id, e.g. "python", "dv-java", "lu-table-2".
alter table public.skills add column icon text check (icon ~ '^[a-z0-9-]+$');

-- Lucide icon of the group header (GroupIcon in lib/skill-icons.ts).
alter table public.skill_groups add column icon text
  check (icon in ('code', 'brain', 'data-engineering', 'smartphone', 'globe', 'database',
                  'cpu', 'cloud', 'wrench', 'monitor', 'palette'));

-- Lucide icon of the soft-skill tile (SoftIcon in lib/skill-icons.ts).
alter table public.soft_skills add column icon text
  check (icon in ('puzzle', 'users', 'shuffle', 'hourglass', 'lightbulb', 'book', 'messages'));
