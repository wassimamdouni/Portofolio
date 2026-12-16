import { getProfile } from "@/lib/profile";
import { CEFR_LEVELS, type Locale } from "@/lib/types";

/**
 * "Education & certifications": degrees with their final grades, then
 * certifications, clubs and languages. Same for every lens, so no client code.
 */
export function Education({ locale }: { locale: Locale }) {
  const { education_section: copy, education, certifications, clubs, person } = getProfile(locale);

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
      <p className="mx-auto mt-3 max-w-[68ch] text-center text-base text-muted md:text-lg">
        {copy.intro}
      </p>

      <h3 className="mt-12 font-mono text-sm tracking-wider text-muted uppercase md:mt-16">
        {copy.education_heading}
      </h3>
      <ul role="list" className="mt-6 grid gap-5 md:grid-cols-2">
        {education.map((item) => (
          <li key={item.degree} className="edu-card">
            <p className="font-mono text-xs tracking-wider text-muted uppercase">{item.dates}</p>
            <p className="mt-2 font-display text-lg font-bold text-balance md:text-xl">{item.degree}</p>
            <p className="mt-1 text-muted">{item.school}</p>
            {item.grade && (
              <p className="mt-auto flex flex-wrap items-center gap-2 pt-5 text-sm">
                <span className="text-muted">{copy.grade_label}</span>
                <span className="grade-pill">{item.grade}</span>
              </p>
            )}
          </li>
        ))}
      </ul>

      <div className="mt-12 grid gap-5 md:mt-16 lg:grid-cols-3">
        <div className="info-panel">
          <h3 className="font-mono text-sm tracking-wider text-muted uppercase">
            {copy.certifications_heading}
          </h3>
          <ul role="list" className="mt-4 space-y-4">
            {certifications.map((cert) => (
              <li key={cert.name}>
                <p className="font-display font-bold">{cert.name}</p>
                <p className="text-sm text-muted">
                  {cert.issuer} · <span className="whitespace-nowrap">{cert.dates}</span>
                </p>
              </li>
            ))}
          </ul>
        </div>

        <div className="info-panel">
          <h3 className="font-mono text-sm tracking-wider text-muted uppercase">{copy.clubs_heading}</h3>
          <ul role="list" className="mt-4 space-y-4">
            {clubs.map((club) => (
              <li key={club.name}>
                <p className="font-display font-bold">{club.name}</p>
                <p className="text-sm text-muted">
                  {club.org} · <span className="whitespace-nowrap">{club.dates}</span>
                </p>
              </li>
            ))}
          </ul>
        </div>

        <div className="info-panel">
          <h3 className="font-mono text-sm tracking-wider text-muted uppercase">
            {copy.languages_heading}
          </h3>
          <ul role="list" className="mt-4 space-y-4">
            {person.languages.map((lang) => {
              const rank = CEFR_LEVELS.indexOf(lang.level as (typeof CEFR_LEVELS)[number]) + 1;
              return (
                <li key={lang.name} className="flex items-center justify-between gap-4">
                  <span className="font-display font-bold">{lang.name}</span>
                  <span className="flex items-center gap-3">
                    {/* Six diamonds, A1 to C2: decoration only, the level is in the text. */}
                    <span className="level-pips" aria-hidden="true">
                      {CEFR_LEVELS.map((level, i) => (
                        <span key={level} data-on={i < rank || undefined} />
                      ))}
                    </span>
                    <span className="w-7 text-right font-mono text-sm">
                      <span className="sr-only">{copy.level_label} </span>
                      {lang.level}
                    </span>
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
