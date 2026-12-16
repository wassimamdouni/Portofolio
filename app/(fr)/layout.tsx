import type { ReactNode } from "react";
import { RootShell, rootMetadata, rootViewport } from "@/components/RootShell";

// Root layout of the French page (/fr).
export const generateMetadata = () => rootMetadata("fr");
export const viewport = rootViewport;

export default function FrenchLayout({ children }: { children: ReactNode }) {
  return <RootShell locale="fr">{children}</RootShell>;
}
