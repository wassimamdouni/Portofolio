"use client";

import Image from "next/image";
import { useId, useState, type CSSProperties } from "react";
import { StarIcon, SuitIcon } from "@/components/hero/CardIcon";
import { MoreSection } from "@/components/MoreSection";
import { isHandsOn, splitByLens } from "@/lib/lens-match";
import type { Card, CardId, Experience, ExperienceSection } from "@/lib/types";

interface TimelineProps {
  copy: ExperienceSection;
  cards: Card[];
  experience: Experience[];
  /** Length of each job, counted on the server (Experience.tsx), same order as `experience`. */
  months: number[];
  lens: CardId;
}

/**
 * The tech jobs: those that match the active lens first, newest first
 * (content order), then the others, dimmed. The hands-on jobs outside tech
 * are grouped after them, behind a button. The Joker lens shows every job, so
 * it opens that group.
 */
export function Timeline({ copy, cards, experience, months, lens }: TimelineProps) {
  const handsOn = experience.filter(isHandsOn);
  const { matching, others } = splitByLens(experience.filter((job) => !isHandsOn(job)), lens);
  const activeCard = cards.find((card) => card.id === lens);
  const list = (jobs: Experience[], dimmed = false) => (
    <ol role="list" className="timeline">
      {jobs.map((job) => (
        <Job key={`${job.org}-${job.dates}`} job={job} months={months[experience.indexOf(job)]} cards={cards} copy={copy} dimmed={dimmed} />
      ))}
    </ol>
  );

  return (
    <div className="timeline-section mx-auto mt-10 max-w-4xl md:mt-12" data-lens={lens}>
      {matching.length > 0 && (
        <>
          <h3 className="list-heading">
            {copy.match_heading}
            {activeCard && <span className="lens-chip">{activeCard.short}</span>}
          </h3>
          {list(matching)}
        </>
      )}
      {others.length > 0 && (
        <>
          <h3 className="list-heading mt-10 first:mt-0">{copy.other_heading}</h3>
          {list(others, true)}
        </>
      )}
      {handsOn.length > 0 && (
        <MoreSection label={copy.hands_on_heading} count={handsOn.length} open={lens === "joker"}>
          {list(handsOn, lens !== "joker")}
        </MoreSection>
      )}
    </div>
  );
}

interface JobProps {
  job: Experience;
  months: number;
  cards: Card[];
  copy: ExperienceSection;
  dimmed: boolean;
}

/**
 * One job on the gold line: title, company, dates and the summary cut to two
 * lines. "Show more" opens the full summary, the length, the cards and the
 * project link. Tech jobs wear the color and suit of their first card,
 * hands-on jobs (Joker only) are gold with a star.
 */
function Job({ job, months, cards, copy, dimmed }: JobProps) {
  const [open, setOpen] = useState(false);
  const id = useId();
  const main = job.cards.find((card) => card !== "joker");
  const suit = cards.filter((card) => card.id !== "joker").findIndex((card) => card.id === main);

  return (
    <li
      className="timeline-item"
      data-dimmed={dimmed || undefined}
      style={{ "--job": main ? `var(--lens-${main})` : "var(--gold)" } as CSSProperties}
    >
      <span className="timeline-node" aria-hidden="true">
        {main ? <SuitIcon index={suit} /> : <StarIcon />}
      </span>
      <article aria-labelledby={`${id}-role`}>
        <div className="timeline-head">
          {/* Decorative: the company name is written right next to it. */}
          {job.logo && (
            <span className="company-logo">
              <Image src={job.logo} alt="" width={56} height={56} className="object-contain" />
            </span>
          )}
          <div className="min-w-0 flex-1">
            <h4 id={`${id}-role`} className="font-display text-lg leading-snug font-bold text-balance md:text-xl">
              {job.role}
            </h4>
            <p className="mt-0.5 text-base text-muted">{job.org}</p>
          </div>
          <p className="timeline-dates">{job.dates}</p>
        </div>
        <p id={`${id}-summary`} className="timeline-summary" data-open={open || undefined}>
          {job.summary}
        </p>

        <div id={`${id}-more`} hidden={!open}>
          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
            <span className="text-base text-muted">
              {months} {months === 1 ? copy.month : copy.months}
            </span>
            <ul role="list" className="flex flex-wrap gap-1.5">
              {job.cards.map((card) => (
                <li key={card} className="card-tag" data-card={card}>
                  {cards.find((c) => c.id === card)?.short ?? card}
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
        </div>
        <button
          type="button"
          className="more-button"
          aria-expanded={open}
          aria-controls={`${id}-summary ${id}-more`}
          onClick={() => setOpen(!open)}
        >
          {open ? copy.show_less : copy.show_more}
          <span className="sr-only">: {job.role}</span>
        </button>
      </article>
    </li>
  );
}
