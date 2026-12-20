import { skillMatchesLens, splitByLens } from "@/lib/lens-match";
import { getProfile } from "@/lib/profile";
import { groupIcon, softIcon, techIcon, type GroupIcon, type SoftIcon } from "@/lib/skill-icons";
import type { CardId, Locale, Profile } from "@/lib/types";
import { LensSkillGroups, type MainSkill } from "./LensSkillGroups";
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

/** Most skills in the short list of a card. */
const MAIN_SKILLS = 12;

/**
 * Skills that open a card's short list whatever the count says, in this order
 * (chosen by Wassim; for Data & AI, the whole list). English names; one that
 * is no longer in the content is skipped and the count fills its place.
 */
const LEAD_SKILLS: Partial<Record<CardId, string[]>> = {
  "data-ai": [
    "Machine Learning", "Deep Learning", "NLP", "Python", "TensorFlow", "Scikit-learn",
    "Keras", "Pandas", "NumPy", "PyTorch", "SQL", "Power BI",
  ],
};

/**
 * The short list of each card: its lead skills, then the ones used in the most projects of that
 * card first (counted from the project stacks), then in content order.
 * English names match the stacks; the names shown are in the page language.
 */
function mainSkills(en: Profile, profile: Profile, meta: GroupMeta[]): Record<CardId, MainSkill[]> {
  const names = Object.values(profile.skills);
  const skills = Object.entries(en.skills).flatMap(([group, items], g) =>
    items.map((skill, s) => ({ group, skill, name: names[g][s], logo: meta[g].logos[s] })),
  );
  const pick = (id: CardId): MainSkill[] => {
    const projects = splitByLens(en.projects, id).matching;
    const uses = (skill: string) => projects.filter((project) => project.stack.includes(skill)).length;
    const lead = LEAD_SKILLS[id] ?? [];
    // Lead skills rank above any count, in the order they are listed.
    const rank = (skill: string) => (lead.includes(skill) ? Infinity : uses(skill));
    const byRank = (a: string, b: string) =>
      lead.includes(a) && lead.includes(b) ? lead.indexOf(a) - lead.indexOf(b) : rank(b) - rank(a);
    return skills
      .filter(({ group, skill }) => skillMatchesLens(group, skill, id, en.skill_lenses))
      .sort((a, b) => byRank(a.skill, b.skill))
      .slice(0, MAIN_SKILLS)
      .map(({ name, logo }) => ({ name, logo }));
  };
  return Object.fromEntries(en.cards.map(({ id }) => [id, pick(id)])) as Record<CardId, MainSkill[]>;
}

/** Icon of each soft skill, by position (English names, like groupMeta). */
function softIcons(en: Profile): SoftIcon[] {
  return en.soft_skills.map((s) => softIcon(en.icons.soft[s], s));
}

/** "Skills": the main ones of the active card, the full list on demand, then the soft skills. */
export async function Skills({ locale }: { locale: Locale }) {
  const [profile, en] = await Promise.all([getProfile(locale), getProfile("en")]);
  const { skills_section, cards, skills, skill_lenses, soft_skills } = profile;
  const meta = groupMeta(en);
  const groupProps = {
    main: mainSkills(en, profile, meta),
    copy: skills_section,
    cards,
    skills,
    skillLenses: skill_lenses,
    meta,
  };

  return (
    <section
      id="skills"
      aria-labelledby="skills-title"
      className="mx-auto w-full max-w-6xl scroll-mt-8 px-6 py-10 md:py-14"
    >
      <div className="eyebrow">
        <h2 id="skills-title" className="eyebrow-pill">
          {skills_section.title}
        </h2>
      </div>

      <LensSkillGroups {...groupProps} />

      {/* Soft skills belong to every card, so they are never filtered. */}
      <SoftSkills copy={skills_section} skills={soft_skills} icons={softIcons(en)} />
    </section>
  );
}
