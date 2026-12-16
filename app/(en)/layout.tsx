import type { ReactNode } from "react";
import { RootShell, rootMetadata, rootViewport } from "@/components/RootShell";

// Root layout of the English page (/).
export const generateMetadata = () => rootMetadata("en");
export const viewport = rootViewport;

export default function EnglishLayout({ children }: { children: ReactNode }) {
  return <RootShell locale="en">{children}</RootShell>;
}
