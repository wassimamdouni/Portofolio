// The active lens lives in the URL (?lens=data-ai), which makes it shareable
// and lets every section read the same value with useLens().
// Client-only: call from "use client" components inside a <Suspense> boundary.

import { useSearchParams } from "next/navigation";
import { useCallback } from "react";
import { DEFAULT_CARD, type CardId, type SkillLenses } from "./types";

export const LENS_PARAM = "lens";

/** A lens is valid only if it has a card in the hero. */
export function parseLens(value: string | null, lensIds: readonly CardId[]): CardId {
  return lensIds.find((id) => id === value) ?? DEFAULT_CARD;
}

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

export function useLens(lensIds: readonly CardId[]): [CardId, (id: CardId) => void] {
  const searchParams = useSearchParams();
  const lens = parseLens(searchParams.get(LENS_PARAM), lensIds);

  const setLens = useCallback(
    (id: CardId) => {
      const next = new URLSearchParams(searchParams.toString());
      next.set(LENS_PARAM, id);
      // replaceState: no server round trip, no scroll jump, and the Back
      // button is not filled with lens changes. Next.js syncs it into
      // useSearchParams, so every reader re-renders.
      window.history.replaceState(null, "", `?${next.toString()}${window.location.hash}`);
    },
    [searchParams],
  );

  return [lens, setLens];
}
