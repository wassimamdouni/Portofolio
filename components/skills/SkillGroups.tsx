"use client";

import {
  BrainCircuit, Cloud, CodeXml, Cpu, Database, DatabaseZap, Globe, Monitor, Palette,
  Smartphone, Wrench, type LucideIcon,
} from "lucide-react";
import { StarIcon, SuitIcon } from "@/components/hero/CardIcon";
import { TechIcon } from "@/components/TechIcon";
import { skillMatchesLens } from "@/lib/lens";
import type { GroupIcon } from "@/lib/skill-icons";
import type { Card, CardId, SkillLenses, Skills, SkillsSection } from "@/lib/types";

const ICONS: Record<GroupIcon, LucideIcon> = {
  code: CodeXml,
  brain: BrainCircuit,
  "data-engineering": DatabaseZap,
  smartphone: Smartphone,
  globe: Globe,
  database: Database,
  cpu: Cpu,
  cloud: Cloud,
  wrench: Wrench,
  monitor: Monitor,
  palette: Palette,
};

/** Icons for one group, in the same order as the skills. */
export interface GroupMeta {
  icon: GroupIcon;
  /** Sprite symbol id per skill (lib/skill-icons.ts). */
  logos: string[];
}

interface SkillGroupsProps {
  copy: SkillsSection;
  cards: Card[];
  skills: Skills;
  skillLenses: SkillLenses;
  meta: GroupMeta[];
  lens: CardId;
}

/**
 * Skill groups in JSON order, printed like cards from the hero hand: each
 * group wears the color and suit of the card it belongs to (groups that
 * belong to no card are the Joker's: gold and a star). Skills that match the
 * active lens get its color; the rest stay readable but quieter. The Joker
 * lens marks every skill.
 */
export function SkillGroups({ copy, cards, skills, skillLenses, meta, lens }: SkillGroupsProps) {
  const activeCard = cards.find((card) => card.id === lens);
  // The Joker matches everything, so the screen-reader note would only be noise.
  const announce = lens !== "joker";
  // Same suits as the hero: ranked among the lens cards only.
  const rankOf = (id: CardId) => cards.filter((c) => c.id !== "joker").findIndex((c) => c.id === id);

  const groups = Object.entries(skills);
  // Balanced grid: on 3 columns the biggest group spans two when that fills
  // every row; on 2 columns an odd last group spans the full width.
  const sizes = groups.map(([, items]) => items.length);
  const wide = (groups.length + 1) % 3 === 0 ? sizes.indexOf(Math.max(...sizes)) : -1;
  const lastFull = groups.length % 2 === 1 ? groups.length - 1 : -1;

  return (
    <div className="skill-groups mt-12 md:mt-16" data-lens={lens}>
      {activeCard && (
        <p className="flex items-center gap-3 font-mono text-sm tracking-wider text-muted uppercase">
          <span className="lens-chip">{activeCard.short}</span>
        </p>
      )}
      <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {groups.map(([group, items], g) => {
          const owner = skillLenses.groups[group]?.[0] ?? "joker";
          const Icon = ICONS[meta[g]?.icon ?? "code"];
          const matchCount = items.filter((skill) =>
            skillMatchesLens(group, skill, lens, skillLenses),
          ).length;
          const span = [
            g === wide && "lg:col-span-2",
            g === lastFull && "sm:col-span-2 lg:col-span-1",
          ].filter(Boolean).join(" ");
          return (
            <div
              key={group}
              className={`skill-group ${span}`}
              data-owner={owner}
              data-dimmed={matchCount === 0 || undefined}
            >
              <div className="flex items-center gap-3">
                <span className="skill-group-icon" aria-hidden="true">
                  <Icon size={20} strokeWidth={1.9} />
                </span>
                <h3 className="min-w-0 flex-1 font-display text-base leading-snug font-bold">{group}</h3>
                {/* Corner index, like a printed card: suit and skill count. */}
                <span className="skill-group-index" aria-hidden="true">
                  {owner === "joker" ? (
                    <StarIcon className="size-3" />
                  ) : (
                    <SuitIcon index={rankOf(owner)} className="size-3" />
                  )}
                  {String(items.length).padStart(2, "0")}
                </span>
              </div>
              <ul role="list" className="mt-4 flex flex-wrap gap-2">
                {items.map((skill, s) => {
                  const match = skillMatchesLens(group, skill, lens, skillLenses);
                  return (
                    <li key={skill} className="skill-tag" data-match={match || undefined}>
                      <TechIcon id={meta[g]?.logos[s]} className="skill-logo" />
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
