"use client";

import Image from "next/image";
import type { CSSProperties } from "react";
import { StarIcon, SuitIcon } from "@/components/hero/CardIcon";
import { splitByLens } from "@/lib/lens";
import type { Card, CardId, Experience, ExperienceSection } from "@/lib/types";

/** Counted from the dates on the server (Experience.tsx), same order as `experience`. */
export interface JobFacts {
  year: number;
  months: number;
}

interface TimelineProps {
  copy: ExperienceSection;
  cards: Card[];
  experience: Experience[];
  facts: JobFacts[];
  lens: CardId;
}

/**
 * Jobs that match the active lens come first, newest first (JSON order).
 * The others follow, dimmed but never hidden. The Joker lens shows every job,
 * the hands-on jobs outside tech included.
 */
export function Timeline({ copy, cards, experience, facts, lens }: TimelineProps) {
  const { matching, others } = splitByLens(experience, lens);
  const activeCard = cards.find((card) => card.id === lens);
  const listProps = { cards, copy, experience, facts };

  return (
    <div className="timeline-section mt-12 md:mt-16" data-lens={lens}>
      <h3 className="flex items-center gap-3 font-mono text-sm tracking-wider text-muted uppercase">
        {copy.match_heading}
        {activeCard && <span className="lens-chip">{activeCard.short}</span>}
      </h3>
      <JobList jobs={matching} {...listProps} />

      {others.length > 0 && (
        <>
          <h3 className="mt-14 font-mono text-sm tracking-wider text-muted uppercase md:mt-16">
            {copy.other_heading}
          </h3>
          <JobList jobs={others} {...listProps} dimmed />
        </>
      )}
    </div>
  );
}

interface JobListProps {
  jobs: Experience[];
  experience: Experience[];
  facts: JobFacts[];
  cards: Card[];
  copy: ExperienceSection;
  dimmed?: boolean;
}

/**
 * Initials for the placeholder tile: the name before any comma or bracket,
 * first letter of its first two words ("Neapolis Car" -> "NC", "METROCAL" -> "M").
 */
function initials(org: string): string {
  const name = org.split(/[,(]/)[0].trim();
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase();
}

/**
 * The company logo, or a dashed placeholder tile with initials until the file
 * exists. Decorative: the company name is written right next to it.
 */
function CompanyLogo({ job }: { job: Experience }) {
  if (job.logo) {
    return (
      <span className="company-logo">
        <Image src={job.logo} alt="" width={56} height={56} className="object-contain" />
      </span>
    );
  }
  return (
    <span className="company-logo company-logo-empty" aria-hidden="true">
      {initials(job.org)}
    </span>
  );
}

/**
 * A center line with the jobs on both sides, newest first (phones: one column,
 * line on the left). Each job is a small printed card: tech jobs wear the
 * color and suit of their first card, hands-on jobs (Joker only) are gold
 * with a star. The start year sits on the line when it changes.
 */
function JobList({ jobs, experience, facts, cards, copy, dimmed = false }: JobListProps) {
  const lensCards = cards.filter((card) => card.id !== "joker");

  return (
    <ol role="list" className="timeline mt-6">
      {jobs.map((job, i) => {
        const { year, months } = facts[experience.indexOf(job)];
        const prev = jobs[i - 1];
        const newYear = !prev || facts[experience.indexOf(prev)].year !== year;
        const main = job.cards.find((id) => id !== "joker");
        const suit = main ? lensCards.findIndex((card) => card.id === main) : -1;
        // Each job spans two grid rows and starts one row below the last, so
        // the two sides interleave (see .timeline in globals.css).
        const style = {
          "--job": main ? `var(--lens-${main})` : "var(--gold)",
          gridRow: `${i + 1} / span 2`,
        } as CSSProperties;

        return (
          <li
            key={`${job.org}-${job.dates}`}
            className="timeline-item"
            data-side={i % 2 ? "right" : "left"}
            data-kind={main ? "tech" : "hands-on"}
            data-dimmed={dimmed || undefined}
            style={style}
          >
            <span className="timeline-node" aria-hidden="true">
              {main ? <SuitIcon index={suit} /> : <StarIcon />}
            </span>
            {newYear && (
              <span className="timeline-year" aria-hidden="true">
                {year}
              </span>
            )}

            <article className="timeline-entry">
              <p className="timeline-dates">
                {job.dates}
                <span className="timeline-length">
                  {months} {months === 1 ? copy.month : copy.months}
                </span>
              </p>
              <div className="mt-3 flex items-start gap-3.5">
                <CompanyLogo job={job} />
                <div className="min-w-0">
                  <h4 className="font-display text-lg leading-snug font-bold text-balance">{job.role}</h4>
                  <p className="mt-0.5 text-sm text-muted">{job.org}</p>
                </div>
              </div>
              <p className="mt-3 text-[0.9375rem] leading-relaxed">{job.summary}</p>

              <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2">
                <ul role="list" className="flex flex-wrap gap-1.5">
                  {job.cards.map((id) => (
                    <li key={id} className="card-tag" data-card={id}>
                      {cards.find((card) => card.id === id)?.short ?? id}
                    </li>
                  ))}
                </ul>
                {job.project && (
                  <a href={`#project-${job.project}`} className="timeline-link">
                    {copy.project_link}
                    <span aria-hidden="true"> &rarr;</span>
                  </a>
                )}
              </div>
            </article>
          </li>
        );
      })}
    </ol>
  );
}
