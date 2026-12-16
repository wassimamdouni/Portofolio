"use client";

import { useState, type CSSProperties } from "react";
import {
  BookOpen, Hourglass, Lightbulb, MessagesSquare, Puzzle, Shuffle, Users, type LucideIcon,
} from "lucide-react";
import { StarIcon } from "@/components/hero/CardIcon";
import type { SoftIcon } from "@/lib/skill-icons";
import type { SkillsSection } from "@/lib/types";

const ICONS: Record<SoftIcon, LucideIcon> = {
  puzzle: Puzzle,
  users: Users,
  shuffle: Shuffle,
  hourglass: Hourglass,
  lightbulb: Lightbulb,
  book: BookOpen,
  messages: MessagesSquare,
};

interface SoftSkillsProps {
  copy: Pick<SkillsSection, "soft_heading" | "soft_title" | "soft_intro">;
  skills: string[];
  /** Icon per skill, same order as `skills`. */
  icons: SoftIcon[];
}

/** Where tile i of n sits (percent of the sky): an oval, the first at the top. */
function place(i: number, n: number) {
  const angle = -Math.PI / 2 + (i * 2 * Math.PI) / n;
  return { x: 50 + 38 * Math.cos(angle), y: 50 + 40 * Math.sin(angle) };
}

const round = (v: number) => Math.round(v * 100) / 100;

/**
 * Soft skills as a constellation: printed tiles of the same size around a
 * gold star, joined by thin gold lines (large screens). On smaller screens
 * the tiles wrap in centered rows and the lines are hidden. Every skill has
 * the same size: the JSON has no ranking. They belong to every card, so they
 * are never filtered by the lens.
 */
export function SoftSkills({ copy, skills, icons }: SoftSkillsProps) {
  // The tile under the mouse: its line to the star lights up.
  const [lit, setLit] = useState<number | null>(null);
  const points = skills.map((_, i) => place(i, skills.length));
  const ring = points.map((p) => `${round(p.x)},${round(p.y)}`).join(" ");

  return (
    <div className="soft-section">
      <p className="soft-kicker">{copy.soft_heading}</p>
      <h3 className="mt-3 text-center font-display text-3xl font-bold tracking-tight text-balance md:text-4xl">
        {copy.soft_title}
      </h3>
      <p className="mx-auto mt-3 max-w-[52ch] text-center text-balance text-muted md:text-lg">{copy.soft_intro}</p>

      <div className="soft-sky">
        <svg className="soft-lines" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" focusable="false">
          <ellipse className="soft-orbit" cx="50" cy="50" rx="24" ry="26" />
          <polygon className="soft-ring" points={ring} />
          {points.map((p, i) => (
            <line
              key={i}
              className="soft-spoke"
              data-lit={lit === i || undefined}
              x1="50"
              y1="50"
              x2={round(p.x)}
              y2={round(p.y)}
            />
          ))}
        </svg>

        <span className="soft-core" aria-hidden="true">
          <StarIcon className="soft-core-star" />
        </span>

        <ul role="list" className="soft-list">
          {skills.map((skill, i) => {
            const Icon = ICONS[icons[i]];
            const style = { "--x": round(points[i].x), "--y": round(points[i].y) } as CSSProperties;
            return (
              <li
                key={skill}
                className="soft-tile"
                style={style}
                onMouseEnter={() => setLit(i)}
                onMouseLeave={() => setLit(null)}
              >
                <span className="soft-icon" aria-hidden="true">
                  <Icon size={20} strokeWidth={1.75} />
                </span>
                <span className="soft-name">{skill}</span>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
