"use client";

import type { ComponentProps } from "react";
import { useLens } from "@/lib/lens";
import { ProjectList } from "./ProjectList";

type Props = Omit<ComponentProps<typeof ProjectList>, "lens">;

/** The project list wired to the ?lens= URL param. Render inside <Suspense>. */
export function LensProjectList(props: Props) {
  const [lens] = useLens(props.cards.map((card) => card.id));
  return <ProjectList {...props} lens={lens} />;
}
