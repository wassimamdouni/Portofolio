"use client";

import { MoreSection } from "@/components/MoreSection";
import { useEffect, useRef } from "react";
import { FEATURED_BY_LENS } from "@/lib/featured";
import { LENS_PARAM, parseLens } from "@/lib/lens";
import { splitByLens } from "@/lib/lens-match";
import type { Card, CardId, Project, Work } from "@/lib/types";
import { ProjectCard } from "./ProjectCard";
import type { ScrollLens } from "./ProjectDetail";
import { ProjectRow } from "./ProjectRow";

interface ProjectListProps {
  work: Work;
  cards: Card[];
  projects: Project[];
  lens: CardId;
}

/**
 * The active card's featured projects (FEATURED_BY_LENS) as large cards, in
 * that order; the ones that match the lens are marked. Then every other
 * project as a short list: the matching ones, and the rest behind
 * "More projects" (closed by default). The Joker lens shows everything as a
 * match. Each project shows once, so its #project-<id> anchor is unique.
 */
export function ProjectList({ work, cards, projects, lens }: ProjectListProps) {
  const featured = FEATURED_BY_LENS[lens]
    .map((id) => projects.find((project) => project.id === id))
    .filter((project): project is Project => project !== undefined);
  const inHand = new Set(splitByLens(featured, lens).matching);
  const { matching, others } = splitByLens(projects.filter((project) => !featured.includes(project)), lens);
  const activeCard = cards.find((card) => card.id === lens);

  // A link like /?lens=mobile#project-body-gym: the page first shows the
  // default lens, so the browser scrolls to where the project was then. Once
  // the URL's lens is shown (the project may have moved), go to it again.
  const hashDone = useRef(false);
  useEffect(() => {
    if (hashDone.current) return;
    const urlLens = parseLens(new URLSearchParams(window.location.search).get(LENS_PARAM), cards.map((card) => card.id));
    if (urlLens !== lens) return;
    hashDone.current = true;
    const target = document.getElementById(decodeURIComponent(window.location.hash.slice(1)));
    if (!target?.closest(".project-list")) return;
    const more = target.closest("details");
    if (more) more.open = true;
    target.scrollIntoView();
  }, [lens, cards]);
  // The popup wears the active card's suit, as on the hero (the Joker: a crown).
  const suit = cards.filter((card) => card.id !== "joker").findIndex((card) => card.id === lens);
  const scrollLens: ScrollLens = { id: lens, suit: suit < 0 ? undefined : suit };

  return (
    <div className="project-list mt-10 md:mt-12" data-lens={lens}>
      {featured.length > 0 && (
        <>
          <h3 className="list-heading">{work.featured_heading}</h3>
          <ul role="list" className="featured-grid">
            {featured.map((project) => (
              <li key={project.id} className="flex">
                <ProjectCard project={project} work={work} lens={scrollLens} matchLabel={inHand.has(project) ? work.match_heading : undefined} />
              </li>
            ))}
          </ul>
        </>
      )}

      {matching.length > 0 && (
        <>
          <h3 className="list-heading mt-12">
            {work.match_heading}
            {activeCard && <span className="lens-chip">{activeCard.short}</span>}
          </h3>
          <ul role="list" className="project-rows">
            {matching.map((project) => (
              <ProjectRow key={project.id} project={project} work={work} lens={scrollLens} />
            ))}
          </ul>
        </>
      )}

      {others.length > 0 && (
        <MoreSection label={work.more_heading} count={others.length}>
          <ul role="list" className="project-rows">
            {others.map((project) => (
              <ProjectRow key={project.id} project={project} work={work} lens={scrollLens} dimmed />
            ))}
          </ul>
        </MoreSection>
      )}
    </div>
  );
}
