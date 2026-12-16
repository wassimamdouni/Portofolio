import { parseJobDates } from "@/lib/dates";
import { getProfile } from "@/lib/profile";
import type { Experience as Job, Locale } from "@/lib/types";
import { LensTimeline } from "./LensTimeline";
import type { JobFacts } from "./Timeline";

/**
 * Start year and length of each job, read from the English dates (French
 * dates are translated, the order is the same). Months are counted like a
 * CV: both ends included, so "Jan 2020 - Feb 2020" is 2 months.
 * lib/profile.ts refuses content whose dates do not read "Mon YYYY - Mon YYYY".
 */
function jobFacts(english: Job[]): JobFacts[] {
  return english.map(({ org, dates }) => {
    const facts = parseJobDates(dates);
    if (!facts) throw new Error(`experience.${org}: dates must read "Mon YYYY - Mon YYYY", got "${dates}"`);
    return facts;
  });
}

/** "Experience": every job on a timeline, re-sorted around the active lens. */
export async function Experience({ locale }: { locale: Locale }) {
  const [{ experience_section: copy, cards, experience }, en] = await Promise.all([getProfile(locale), getProfile("en")]);
  const timelineProps = { copy, cards, experience, facts: jobFacts(en.experience) };

  // The whole career, whatever the lens: hands-on jobs carry only the Joker tag.
  const handsOn = experience.filter((job) => job.cards.every((id) => id === "joker")).length;
  const stats = [
    { n: experience.length, label: copy.stat_roles, kind: "all" },
    { n: experience.length - handsOn, label: copy.stat_tech, kind: "tech" },
    { n: handsOn, label: copy.stat_hands_on, kind: "hands-on" },
  ];

  return (
    <section
      id="experience"
      aria-labelledby="experience-title"
      className="mx-auto w-full max-w-6xl scroll-mt-8 px-6 py-16 md:py-24"
    >
      <div className="eyebrow">
        <h2 id="experience-title" className="eyebrow-pill">
          {copy.title}
        </h2>
      </div>
      <p className="mx-auto mt-3 max-w-[68ch] text-center text-base text-balance text-muted md:text-lg">
        {copy.intro}
      </p>

      <ul role="list" className="stat-line">
        {stats.map((s) => (
          <li key={s.kind} className="stat-item" data-kind={s.kind}>
            <span className="stat-num">{s.n}</span> {s.label}
          </li>
        ))}
      </ul>

      <LensTimeline {...timelineProps} />
    </section>
  );
}
