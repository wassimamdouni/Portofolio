import { getProfile } from "@/lib/profile";
import type { Locale } from "@/lib/types";
import { LensTimeline } from "./LensTimeline";
import type { JobFacts } from "./Timeline";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/**
 * Start year and length of each job, read from the English dates (French
 * dates are translated, the order is the same). Months are counted like a
 * CV: both ends included, so "Jan 2020 - Feb 2020" is 2 months.
 * Fails the build if a date does not read "Mon YYYY - Mon YYYY".
 */
function jobFacts(): JobFacts[] {
  return getProfile("en").experience.map(({ org, dates }) => {
    const match = /^([A-Z][a-z]{2}) (\d{4}) - ([A-Z][a-z]{2}) (\d{4})$/.exec(dates);
    const start = match ? MONTHS.indexOf(match[1]) : -1;
    const end = match ? MONTHS.indexOf(match[3]) : -1;
    if (!match || start < 0 || end < 0) {
      throw new Error(`experience.${org}: dates must read "Mon YYYY - Mon YYYY", got "${dates}"`);
    }
    const months = (Number(match[4]) - Number(match[2])) * 12 + end - start + 1;
    if (months < 1) throw new Error(`experience.${org}: dates end before they start`);
    return { year: Number(match[2]), months };
  });
}

/** "Experience": every job on a timeline, re-sorted around the active lens. */
export function Experience({ locale }: { locale: Locale }) {
  const { experience_section: copy, cards, experience } = getProfile(locale);
  const timelineProps = { copy, cards, experience, facts: jobFacts() };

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

      <ul role="list" className="career-stats">
        {stats.map((s) => (
          <li key={s.kind} className="career-stat" data-kind={s.kind}>
            <span className="career-stat-num">{s.n}</span> {s.label}
          </li>
        ))}
      </ul>

      <LensTimeline {...timelineProps} />
    </section>
  );
}
