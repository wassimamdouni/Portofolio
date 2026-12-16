// The active lens lives in the URL (?lens=data-ai), which makes it shareable
// and lets every section read the same value with useLens().
// Client-only: call from "use client" components.
//
// Not useSearchParams: on this static page it forces a <Suspense> fallback,
// so the browser rebuilt every lens section on load (slow on phones). Here
// the server renders the default lens, React only hydrates it, and a ?lens=
// in a shared link is applied right after.

import { useCallback, useSyncExternalStore } from "react";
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

const listeners = new Set<() => void>();

function subscribe(onChange: () => void) {
  listeners.add(onChange);
  window.addEventListener("popstate", onChange);
  return () => {
    listeners.delete(onChange);
    window.removeEventListener("popstate", onChange);
  };
}

const getLensParam = () => new URLSearchParams(window.location.search).get(LENS_PARAM);
// The prerendered HTML has no URL: it shows the default lens.
const getServerLensParam = () => null;

export function useLens(lensIds: readonly CardId[]): [CardId, (id: CardId) => void] {
  const value = useSyncExternalStore(subscribe, getLensParam, getServerLensParam);
  const lens = parseLens(value, lensIds);

  const setLens = useCallback((id: CardId) => {
    const next = new URLSearchParams(window.location.search);
    next.set(LENS_PARAM, id);
    // replaceState: no server round trip, no scroll jump, and the Back
    // button is not filled with lens changes. Then tell every reader.
    window.history.replaceState(null, "", `?${next.toString()}${window.location.hash}`);
    listeners.forEach((listener) => listener());
  }, []);

  return [lens, setLens];
}
