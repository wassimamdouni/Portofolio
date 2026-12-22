"use client";

import { useLens } from "@/lib/lens";
import type { CardId } from "@/lib/types";

interface HeroIntroProps {
  /** Every card in the hand, in order: the valid lenses. */
  lensIds: CardId[];
  /** The paragraph of each card that has one. */
  intros: Partial<Record<CardId, string>>;
  /** The hero's own intro, for a card without one. */
  fallback: string;
}

/**
 * The hero paragraph of the picked card. The server renders the default
 * card's text; a ?lens= in the URL or a click swaps it, with no motion.
 */
export function HeroIntro({ lensIds, intros, fallback }: HeroIntroProps) {
  const [lens] = useLens(lensIds);
  return <p className="mt-4 text-lg text-muted">{intros[lens] ?? fallback}</p>;
}
