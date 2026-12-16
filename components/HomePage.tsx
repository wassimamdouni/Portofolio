import { Contact } from "@/components/contact/Contact";
import { Education } from "@/components/education/Education";
import { Experience } from "@/components/experience/Experience";
import { Hero } from "@/components/hero/Hero";
import { HowIWork } from "@/components/HowIWork";
import { Skills } from "@/components/skills/Skills";
import { Work } from "@/components/work/Work";
import type { Locale } from "@/lib/types";

/** The one-page portfolio, in one language: app/(en)/page.tsx and app/(fr)/fr/page.tsx. */
export function HomePage({ locale }: { locale: Locale }) {
  return (
    <main className="flex-1">
      <Hero locale={locale} />
      <Work locale={locale} />
      <HowIWork locale={locale} />
      <Experience locale={locale} />
      <Skills locale={locale} />
      <Education locale={locale} />
      <Contact locale={locale} />
    </main>
  );
}
