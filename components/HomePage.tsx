import { Contact } from "@/components/contact/Contact";
import { Education } from "@/components/education/Education";
import { Experience } from "@/components/experience/Experience";
import { Hero } from "@/components/hero/Hero";
import { HowIWork } from "@/components/HowIWork";
import { Skills } from "@/components/skills/Skills";
import { Work } from "@/components/work/Work";
import { getProfile } from "@/lib/profile";
import type { Locale } from "@/lib/types";

/**
 * The one-page portfolio, in one language: app/(en)/page.tsx and
 * app/(fr)/fr/page.tsx. Sections can be hidden in the admin (Settings);
 * the hero is always shown.
 */
export async function HomePage({ locale }: { locale: Locale }) {
  const { visibility: show } = await getProfile(locale);
  return (
    <main id="content" tabIndex={-1} className="flex-1 outline-none">
      <Hero locale={locale} />
      {show.work && <Work locale={locale} />}
      {show.how_i_work && <HowIWork locale={locale} />}
      {show.experience && <Experience locale={locale} />}
      {show.skills && <Skills locale={locale} />}
      {show.education && <Education locale={locale} />}
      {show.contact && <Contact locale={locale} />}
    </main>
  );
}
