"use client";

import type { ComponentProps } from "react";
import { useLens } from "@/lib/lens";
import { SkillGroups } from "./SkillGroups";

type Props = Omit<ComponentProps<typeof SkillGroups>, "lens">;

/** The skill groups wired to the ?lens= URL param. Render inside <Suspense>. */
export function LensSkillGroups(props: Props) {
  const [lens] = useLens(props.cards.map((card) => card.id));
  return <SkillGroups {...props} lens={lens} />;
}
