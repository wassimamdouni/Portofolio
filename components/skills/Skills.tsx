import { Suspense } from "react";
import { getProfile } from "@/lib/profile";
import { DEFAULT_CARD } from "@/lib/types";
import { LensSkillGroups } from "./LensSkillGroups";
import { SkillGroups } from "./SkillGroups";

/** "Skills": grouped by area; skills that match the active lens are marked. */
export function Skills() {
  const { skills_section, cards, skills, skill_lenses, soft_skills } = getProfile();
  const groupProps = { copy: skills_section, cards, skills, skillLenses: skill_lenses };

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

      {/* useSearchParams needs a Suspense boundary. The fallback is the same
          groups on the default lens, so the static HTML already shows every skill. */}
      <Suspense fallback={<SkillGroups {...groupProps} lens={DEFAULT_CARD} />}>
        <LensSkillGroups {...groupProps} />
      </Suspense>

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
