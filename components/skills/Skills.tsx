import { getProfile } from "@/lib/profile";
import { groupIcon, softIcon, techIcon, type GroupIcon, type SoftIcon } from "@/lib/skill-icons";
import type { Locale, Profile } from "@/lib/types";
import { LensSkillGroups } from "./LensSkillGroups";
import type { GroupMeta } from "./SkillGroups";
import { SoftSkills } from "./SoftSkills";

/**
 * Icons per group, by position: French groups and skills are renamed but keep
 * the English order, so the English names find the icons in both languages.
 * The icon picked in the admin wins; then the name maps; then a generic icon,
 * so a new skill never breaks the page.
 */
function groupMeta(en: Profile): GroupMeta[] {
  return Object.entries(en.skills).map(([group, items]) => ({
    icon: groupIcon(en.icons.groups[group], group) as GroupIcon,
    logos: items.map((skill) => techIcon(en.icons.skills[skill], skill)),
  }));
}

/** Icon of each soft skill, by position (English names, like groupMeta). */
function softIcons(en: Profile): SoftIcon[] {
  return en.soft_skills.map((s) => softIcon(en.icons.soft[s], s));
}

/** "Skills": grouped by area; skills that match the active lens are marked. */
export async function Skills({ locale }: { locale: Locale }) {
  const [profile, en] = await Promise.all([getProfile(locale), getProfile("en")]);
  const { skills_section, cards, skills, skill_lenses, soft_skills } = profile;
  const groupProps = { copy: skills_section, cards, skills, skillLenses: skill_lenses, meta: groupMeta(en) };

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
      <SoftSkills copy={skills_section} skills={soft_skills} icons={softIcons(en)} />
    </section>
  );
}
