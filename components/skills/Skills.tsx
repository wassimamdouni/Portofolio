import { getProfile } from "@/lib/profile";
import { GROUP_ICONS, TECH_ICONS } from "@/lib/skill-icons";
import type { Locale } from "@/lib/types";
import { LensSkillGroups } from "./LensSkillGroups";
import type { GroupMeta } from "./SkillGroups";

/**
 * Icons per group, by position: French groups and skills are renamed but keep
 * the English order, so the English names find the icons in both languages.
 * Fails the build if a group or skill has no icon, or if an icon map names
 * something that is neither a skill nor a project stack item.
 */
function groupMeta(): GroupMeta[] {
  const en = getProfile("en");
  const english = Object.entries(en.skills);
  const groups = new Set(english.map(([group]) => group));
  const names = new Set([...english.flatMap(([, items]) => items), ...en.projects.flatMap((p) => p.stack)]);
  const errors = [
    ...Object.keys(GROUP_ICONS).filter((g) => !groups.has(g)).map((g) => `unknown group "${g}"`),
    ...Object.keys(TECH_ICONS).filter((s) => !names.has(s)).map((s) => `unknown name "${s}"`),
    ...english.filter(([g]) => !GROUP_ICONS[g]).map(([g]) => `no icon for group "${g}"`),
    ...english.flatMap(([, items]) => items).filter((s) => !TECH_ICONS[s]).map((s) => `no icon for "${s}"`),
  ];
  if (errors.length) throw new Error(`lib/skill-icons.ts: ${errors.join("; ")}`);
  return english.map(([group, items]) => ({
    icon: GROUP_ICONS[group],
    logos: items.map((skill) => TECH_ICONS[skill]),
  }));
}

/** "Skills": grouped by area; skills that match the active lens are marked. */
export function Skills({ locale }: { locale: Locale }) {
  const { skills_section, cards, skills, skill_lenses, soft_skills } = getProfile(locale);
  const groupProps = { copy: skills_section, cards, skills, skillLenses: skill_lenses, meta: groupMeta() };

  return (
    <section
      id="skills"
      aria-labelledby="skills-title"
      className="mx-auto w-full max-w-6xl scroll-mt-8 px-6 py-16 md:py-24"
    >
      <div className="eyebrow">
        <h2 id="skills-title" className="eyebrow-pill">
          {skills_section.title}
        </h2>
      </div>
      <p className="mx-auto mt-3 max-w-[68ch] text-center text-base text-muted md:text-lg">
        {skills_section.intro}
      </p>

      <LensSkillGroups {...groupProps} />

      {/* Soft skills belong to every card, so they are never filtered. */}
      <div className="mt-12 md:mt-16">
        <h3 className="font-mono text-sm tracking-wider text-muted uppercase">
          {skills_section.soft_heading}
        </h3>
        <ul role="list" className="mt-4 flex flex-wrap gap-2">
          {soft_skills.map((skill) => (
            <li key={skill} className="soft-skill">
              {skill}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
