"use client";

import { MoreSection } from "@/components/MoreSection";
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
 * The featured projects (`featured` in the content) as large cards, always in
 * the content order; the ones that match the active lens are marked. Then
 * every other project as a short list: the matching ones, and the rest behind
 * "More projects" (closed by default). The Joker lens shows everything as a match.
 */
export function ProjectList({ work, cards, projects, lens }: ProjectListProps) {
  const featured = projects.filter((project) => project.featured);
  const inHand = new Set(splitByLens(featured, lens).matching);
  const { matching, others } = splitByLens(projects.filter((project) => !project.featured), lens);
  const activeCard = cards.find((card) => card.id === lens);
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
