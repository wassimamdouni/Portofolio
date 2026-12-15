"use client";

import { splitByLens } from "@/lib/lens";
import type { Card, CardId, Project, Work } from "@/lib/types";
import { ProjectCard } from "./ProjectCard";

interface ProjectListProps {
  work: Work;
  cards: Card[];
  projects: Project[];
  lens: CardId;
}

/**
 * Projects that match the active lens come first. The others follow,
 * dimmed but never hidden. The Joker lens shows everything as a match.
 */
export function ProjectList({ work, cards, projects, lens }: ProjectListProps) {
  const { matching, others } = splitByLens(projects, lens);
  const activeCard = cards.find((card) => card.id === lens);

  return (
    <div className="project-list mt-12 md:mt-16" data-lens={lens}>
      <h3 className="flex items-center gap-3 font-mono text-sm tracking-wider text-muted uppercase">
        {work.match_heading}
        {activeCard && <span className="lens-chip">{activeCard.short}</span>}
      </h3>
      <ul role="list" className="mt-5 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {matching.map((project) => (
          <li key={project.id} className="flex">
            <ProjectCard project={project} work={work} />
          </li>
        ))}
      </ul>

      {others.length > 0 && (
        <>
          <h3 className="mt-14 font-mono text-sm tracking-wider text-muted uppercase md:mt-16">
            {work.other_heading}
          </h3>
          <ul role="list" className="mt-5 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {others.map((project) => (
              <li key={project.id} className="flex">
                <ProjectCard project={project} work={work} dimmed />
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
