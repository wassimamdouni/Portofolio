"use client";

import type { ComponentProps } from "react";
import { useLens } from "@/lib/lens";
import { CardHand } from "./CardHand";

type Props = Omit<ComponentProps<typeof CardHand>, "active" | "onSelect">;

/** The card hand wired to the ?lens= URL param. Render inside <Suspense>. */
export function LensCardHand(props: Props) {
  const [lens, setLens] = useLens(props.cards.map((card) => card.id));
  return <CardHand {...props} active={lens} onSelect={setLens} />;
}
