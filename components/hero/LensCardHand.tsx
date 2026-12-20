"use client";

import { useRef, type ComponentProps } from "react";
import { useLens } from "@/lib/lens";
import { track } from "@/lib/track";
import type { CardId } from "@/lib/types";
import { CardHand } from "./CardHand";

type Props = Omit<ComponentProps<typeof CardHand>, "active" | "onSelect">;

/** The card hand wired to the ?lens= URL param. */
export function LensCardHand(props: Props) {
  const [lens, setLens] = useLens(props.cards.map((card) => card.id));
  // Counted once per choice: turning the same card over again is not a new one.
  const picked = useRef<CardId | null>(null);
  function onSelect(id: CardId) {
    setLens(id);
    if (picked.current === id) return;
    picked.current = id;
    track({ type: "card_pick", lens: id });
  }
  return <CardHand {...props} active={lens} onSelect={onSelect} />;
}
