"use client";

import { splitByLens } from "@/lib/lens";
import type { Card, CardId, Experience, ExperienceSection } from "@/lib/types";

interface TimelineProps {
  copy: ExperienceSection;
  cards: Card[];
  experience: Experience[];
  lens: CardId;
}

/**
 * Jobs that match the active lens come first, newest first (JSON order).
 * The others follow, dimmed but never hidden. The Joker lens shows every job,
 * the hands-on jobs outside tech included.
 */
export function Timeline({ copy, cards, experience, lens }: TimelineProps) {
  const { matching, others } = splitByLens(experience, lens);
  const activeCard = cards.find((card) => card.id === lens);

  return (
    <div className="timeline-section mt-12 md:mt-16" data-lens={lens}>
      <h3 className="flex items-center gap-3 font-mono text-sm tracking-wider text-muted uppercase">
        {copy.match_heading}
        {activeCard && <span className="lens-chip">{activeCard.short}</span>}
      </h3>
      <JobList jobs={matching} cards={cards} copy={copy} />

      {others.length > 0 && (
        <>
          <h3 className="mt-14 font-mono text-sm tracking-wider text-muted uppercase md:mt-16">
            {copy.other_heading}
          </h3>
          <JobList jobs={others} cards={cards} copy={copy} dimmed />
        </>
      )}
    </div>
  );
}

interface JobListProps {
  jobs: Experience[];
  cards: Card[];
  copy: ExperienceSection;
  dimmed?: boolean;
}

function JobList({ jobs, cards, copy, dimmed = false }: JobListProps) {
  return (
    <ol role="list" className="timeline mt-6">
      {jobs.map((job) => (
        <li
          key={`${job.org}-${job.dates}`}
          className="timeline-item"
          data-dimmed={dimmed || undefined}
        >
          <p className="timeline-dates font-mono text-xs tracking-wider text-muted uppercase">
            {job.dates}
          </p>
          <article className="timeline-entry">
            <h4 className="font-display text-lg leading-snug font-bold text-balance md:text-xl">
              {job.role}
            </h4>
            <p className="mt-1 text-sm text-muted">{job.org}</p>
            <p className="mt-3 max-w-[68ch]">{job.summary}</p>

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
      ))}
    </ol>
  );
}
