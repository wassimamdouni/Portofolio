"use client";

import { skillMatchesLens } from "@/lib/lens";
import type { Card, CardId, SkillLenses, Skills, SkillsSection } from "@/lib/types";

interface SkillGroupsProps {
  copy: SkillsSection;
  cards: Card[];
  skills: Skills;
  skillLenses: SkillLenses;
  lens: CardId;
}

/**
 * Skill groups in JSON order. Skills that match the active lens get its color;
 * the rest stay readable but quieter. The Joker lens marks every skill.
 */
export function SkillGroups({ copy, cards, skills, skillLenses, lens }: SkillGroupsProps) {
  const activeCard = cards.find((card) => card.id === lens);
  // The Joker matches everything, so the screen-reader note would only be noise.
  const announce = lens !== "joker";

  return (
    <div className="skill-groups mt-12 md:mt-16" data-lens={lens}>
      {activeCard && (
        <p className="flex items-center gap-3 font-mono text-sm tracking-wider text-muted uppercase">
          <span className="lens-chip">{activeCard.short}</span>
        </p>
      )}
      <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {Object.entries(skills).map(([group, items]) => {
          const matchCount = items.filter((skill) =>
            skillMatchesLens(group, skill, lens, skillLenses),
          ).length;
          return (
            <div
              key={group}
              className="skill-group"
              data-dimmed={matchCount === 0 || undefined}
            >
              <h3 className="font-display text-base font-bold">{group}</h3>
              <ul role="list" className="mt-3 flex flex-wrap gap-1.5">
                {items.map((skill) => {
                  const match = skillMatchesLens(group, skill, lens, skillLenses);
                  return (
                    <li key={skill} className="skill-tag" data-match={match || undefined}>
                      {skill}
                      {announce && match && <span className="sr-only"> ({copy.match_label})</span>}
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })}
      </div>
    </div>
  );
}
