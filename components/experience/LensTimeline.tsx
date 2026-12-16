"use client";

import type { ComponentProps } from "react";
import { useLens } from "@/lib/lens";
import { Timeline } from "./Timeline";

type Props = Omit<ComponentProps<typeof Timeline>, "lens">;

/** The timeline wired to the ?lens= URL param. Render inside <Suspense>. */
export function LensTimeline(props: Props) {
  const [lens] = useLens(props.cards.map((card) => card.id));
  return <Timeline {...props} lens={lens} />;
}
