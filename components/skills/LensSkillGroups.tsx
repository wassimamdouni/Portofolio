"use client";

import { useState, type ComponentProps } from "react";
import { TechIcon } from "@/components/TechIcon";
import { useLens } from "@/lib/lens";
import type { CardId } from "@/lib/types";
import { SkillGroups } from "./SkillGroups";

export interface MainSkill {
  name: string;
  /** Sprite symbol id (lib/skill-icons.ts). */
  logo: string;
}

type Props = Omit<ComponentProps<typeof SkillGroups>, "lens"> & {
  /** The short list of each card, picked on the server (Skills.tsx). */
  main: Record<CardId, MainSkill[]>;
};

/**
 * The main skills of the active card (?lens= in the URL), and a button that
 * opens the full list by group. The full list is built only while open, so
 * it costs nothing when the page loads.
 */
export function LensSkillGroups({ main, ...props }: Props) {
  const { copy, cards } = props;
  const [lens] = useLens(cards.map((card) => card.id));
  const [all, setAll] = useState(false);
  const activeCard = cards.find((card) => card.id === lens);

  return (
    <>
      <p className="mx-auto mt-3 max-w-[68ch] text-center text-lg text-muted">{all ? copy.intro : copy.main_intro}</p>
      <div id="skill-list">
        {all ? (
          <SkillGroups {...props} lens={lens} />
        ) : (
          <div className="skill-groups main-skills" data-lens={lens}>
            {activeCard && <h3 className="list-heading justify-center"><span className="lens-chip">{activeCard.short}</span></h3>}
            <ul role="list" className="main-skill-list">
              {main[lens].map((skill) => (
                <li key={skill.name} className="main-skill">
                  <TechIcon id={skill.logo} className="main-skill-logo" />
                  {skill.name}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
      <div className="mt-8 text-center">
        <button type="button" className="details-button" aria-expanded={all} aria-controls="skill-list" onClick={() => setAll(!all)}>
          {all ? copy.show_main : copy.show_all}
        </button>
      </div>
    </>
  );
}
