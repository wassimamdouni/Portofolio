import { BadgeCheck, GraduationCap, Languages, Users, type LucideIcon } from "lucide-react";
import { StarIcon } from "@/components/hero/CardIcon";
import type { CSSProperties } from "react";
import { getProfile } from "@/lib/profile";
import { CEFR_LEVELS, type Locale } from "@/lib/types";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

interface PathItem {
  kind: "cert" | "club";
  name: string;
  org: string;
  dates: string;
  year: number;
  /** Start month 0-11, or 12 when only the year is known (sorted last in its year). */
  month: number;
}

/**
 * Certifications and clubs grouped by start year, read from the English
 * dates (French dates are translated, the order is the same). Certifications
 * read "Mon - Mon YYYY" or "Mon YYYY - Mon YYYY", clubs "YYYY - YYYY"; the
 * build fails on any other form. Clubs have no month, so they come last in
 * their year: the site never claims a month it does not know.
 */
function learningPath(locale: Locale): [number, PathItem[]][] {
  const en = getProfile("en");
  const { certifications, clubs } = getProfile(locale);

  const certs = en.certifications.map(({ name, dates }, i): PathItem => {
    const m = /^([A-Z][a-z]{2})(?: (\d{4}))? - ([A-Z][a-z]{2}) (\d{4})$/.exec(dates);
    if (!m || MONTHS.indexOf(m[1]) < 0) {
      throw new Error(`certifications.${name}: dates must read "Mon - Mon YYYY", got "${dates}"`);
    }
    const c = certifications[i];
    return { kind: "cert", name: c.name, org: c.issuer, dates: c.dates, year: Number(m[2] ?? m[4]), month: MONTHS.indexOf(m[1]) };
  });
  const clubItems = en.clubs.map(({ name, dates }, i): PathItem => {
    const m = /^(\d{4}) - (\d{4})$/.exec(dates);
    if (!m) throw new Error(`clubs.${name}: dates must read "YYYY - YYYY", got "${dates}"`);
    const c = clubs[i];
    return { kind: "club", name: c.name, org: c.org, dates: c.dates, year: Number(m[1]), month: 12 };
  });

  const items = [...certs, ...clubItems].sort((a, b) => a.year - b.year || a.month - b.month);
  const years = [...new Set(items.map((item) => item.year))];
  return years.map((year) => [year, items.filter((item) => item.year === year)]);
}

/** "15/20 (Assez bien)" -> ["15/20", "Assez bien"]; no brackets: the whole grade. */
function splitGrade(grade: string): [string, string | null] {
  const m = /^(.*?)\s*\((.*)\)$/.exec(grade);
  return m ? [m[1], m[2]] : [grade, null];
}

/**
 * "Education & certifications": the degrees as framed diplomas with the
 * final grade in a gold seal, then a learning path (certifications and clubs
 * by year) and the languages on a CEFR scale. Same for every lens, so no
 * client code.
 */
export function Education({ locale }: { locale: Locale }) {
  const { education_section: copy, education, certifications, clubs, person } = getProfile(locale);
  const path = learningPath(locale);
  const kinds: Record<PathItem["kind"], { icon: LucideIcon; label: string }> = {
    cert: { icon: BadgeCheck, label: copy.cert_label },
    club: { icon: Users, label: copy.club_label },
  };
  const stats = [
    { n: education.length, label: copy.stat_degrees },
    { n: certifications.length, label: copy.stat_certifications },
    { n: clubs.length, label: copy.stat_clubs },
    { n: person.languages.length, label: copy.stat_languages },
  ];

  return (
    <section
      id="education"
      aria-labelledby="education-title"
      className="mx-auto w-full max-w-6xl scroll-mt-8 px-6 py-16 md:py-24"
    >
      <div className="eyebrow">
        <h2 id="education-title" className="eyebrow-pill">
          {copy.title}
        </h2>
      </div>
      <p className="mx-auto mt-3 max-w-[68ch] text-center text-base text-balance text-muted md:text-lg">
        {copy.intro}
      </p>
      <ul role="list" className="stat-line">
        {stats.map((s) => (
          <li key={s.label} className="stat-item">
            <span className="stat-num">{s.n}</span> {s.label}
          </li>
        ))}
      </ul>

      <h3 className="mt-12 font-mono text-sm tracking-wider text-muted uppercase md:mt-16">
        {copy.education_heading}
      </h3>
      <ul role="list" className="mt-6 grid gap-6 md:grid-cols-2">
        {education.map((item) => {
          const [score, mention] = item.grade ? splitGrade(item.grade) : [null, null];
          return (
            <li key={item.degree} className="diploma-wrap">
              {/* The wrapper is the size container: the seal moves beside the text on wide diplomas. */}
              <div className="diploma">
                {/* Gold corner ornaments, like a printed diploma. */}
                <span className="diploma-corners" aria-hidden="true" />
                <div className="flex items-center gap-3">
                  <span className="diploma-icon" aria-hidden="true">
                    <GraduationCap size={20} strokeWidth={1.75} />
                  </span>
                  <p className="font-mono text-xs tracking-wider text-muted uppercase">{item.dates}</p>
                </div>
                <p className="mt-4 font-display text-lg leading-snug font-bold text-balance md:text-xl">
                  {item.degree}
                </p>
                <p className="mt-1 text-muted">{item.school}</p>
                {score && (
                  <p className="diploma-seal">
                    <span className="diploma-seal-label">{copy.grade_label}</span>
                    <span className="diploma-seal-score">{score}</span>
                    {mention && <span className="diploma-seal-mention">{mention}</span>}
                  </p>
                )}
              </div>
            </li>
          );
        })}
      </ul>

      <div className="mt-14 grid gap-6 md:mt-16 lg:grid-cols-[2fr_1fr]">
        <div>
          <h3 className="font-mono text-sm tracking-wider text-muted uppercase">{copy.path_heading}</h3>
          <ol role="list" className="learning-path mt-6" style={{ "--years": path.length } as CSSProperties}>
            {path.map(([year, items]) => (
              <li key={year} className="path-year">
                <span className="path-year-label">{year}</span>
                <ul role="list" className="path-items">
                  {items.map((item) => {
                    const { icon: Icon, label } = kinds[item.kind];
                    return (
                      <li key={item.name} className="path-item" data-kind={item.kind}>
                        <p className="path-kind">
                          <Icon size={14} strokeWidth={2} aria-hidden="true" />
                          {label}
                        </p>
                        <p className="mt-1.5 font-display leading-snug font-bold">{item.name}</p>
                        <p className="mt-0.5 text-sm text-muted">
                          {item.org} · <span className="whitespace-nowrap">{item.dates}</span>
                        </p>
                      </li>
                    );
                  })}
                </ul>
              </li>
            ))}
          </ol>
        </div>

        <div className="lang-card">
          <h3 className="flex items-center gap-3 font-mono text-sm tracking-wider text-muted uppercase">
            <span className="diploma-icon" aria-hidden="true">
              <Languages size={18} strokeWidth={1.75} />
            </span>
            {copy.languages_heading}
          </h3>
          {/* The CEFR scale, A1 to C2, printed once above the tracks. */}
          <div className="cefr-head" aria-hidden="true">
            {CEFR_LEVELS.map((level) => (
              <span key={level}>{level}</span>
            ))}
          </div>
          <ul role="list" className="mt-2 space-y-4">
            {person.languages.map((lang) => {
              const rank = CEFR_LEVELS.indexOf(lang.level as (typeof CEFR_LEVELS)[number]) + 1;
              return (
                <li key={lang.name}>
                  <p className="flex items-baseline justify-between gap-4">
                    <span className="font-display font-bold">{lang.name}</span>
                    <span className="font-mono text-sm">
                      <span className="sr-only">{copy.level_label} </span>
                      {lang.level}
                    </span>
                  </p>
                  {/* Decoration only: the level is in the text above. */}
                  <span className="cefr-track" aria-hidden="true">
                    {CEFR_LEVELS.map((level, i) => (
                      <span key={level} data-on={i < rank || undefined} data-here={i === rank - 1 || undefined}>
                        {i === rank - 1 && (
                          <span className="cefr-marker">
                            <StarIcon className="cefr-star" />
                          </span>
                        )}
                      </span>
                    ))}
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}
