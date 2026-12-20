// Which items belong to a lens. Pure functions: safe on the server and in the
// browser (lib/lens.ts holds the client-only hook).

import type { CardId, SkillLenses } from "./types";

/**
 * Splits items into those that match the lens and the rest, keeping JSON order.
 * The Joker lens shows the full picture: everything matches.
 */
export function splitByLens<T extends { cards: CardId[] }>(items: T[], lens: CardId) {
  if (lens === "joker") return { matching: items, others: [] as T[] };
  return {
    matching: items.filter((item) => item.cards.includes(lens)),
    others: items.filter((item) => !item.cards.includes(lens)),
  };
}

/** A hands-on job outside tech: it carries only the Joker tag. */
export const isHandsOn = (job: { cards: CardId[] }) => job.cards.every((id) => id === "joker");

/** True if a skill belongs to the lens. The Joker lens matches every skill. */
export function skillMatchesLens(
  group: string,
  skill: string,
  lens: CardId,
  skillLenses: SkillLenses,
): boolean {
  if (lens === "joker") return true;
  return Boolean(
    skillLenses.groups[group]?.includes(lens) || skillLenses.skills[skill]?.includes(lens),
  );
}
