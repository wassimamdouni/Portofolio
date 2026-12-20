import type { Project, Work } from "@/lib/types";
import { ProjectDetail } from "./ProjectDetail";
import { StackTags } from "./StackTags";

interface ProjectCardProps {
  project: Project;
  work: Work;
  /** Set when the project matches the active lens: printed on the card. */
  matchLabel?: string;
}

/** A featured project: large card. The whole card opens the project scroll. */
export function ProjectCard({ project, work, matchLabel }: ProjectCardProps) {
  const titleId = `project-${project.id}-title`;

  return (
    <article
      id={`project-${project.id}`}
      aria-labelledby={titleId}
      className="project-card scroll-mt-8"
      data-match={matchLabel ? true : undefined}
    >
      {(project.date || matchLabel) && (
        <p className="mb-3 flex flex-wrap items-center gap-x-4 gap-y-2 font-mono text-sm tracking-wider text-muted">
          {project.date && <span className="uppercase">{project.date}</span>}
          {matchLabel && <span className="lens-chip">{matchLabel}</span>}
        </p>
      )}
      <h4 id={titleId} className="font-display text-2xl leading-snug font-bold text-balance">
        {project.title}
      </h4>
      {project.context && <p className="mt-2 text-base text-muted">{project.context}</p>}

      <p className="project-summary mt-4 text-lg">{project.summary}</p>

      {project.status && (
        <p className="mt-4 text-base">
          <span className="font-mono text-sm tracking-wider text-muted uppercase">
            {work.status_label}:
          </span>{" "}
          {project.status}
        </p>
      )}

      {/* mt-auto keeps the stack tags at the bottom of cards in the same row. */}
      <div className="mt-auto pt-5">
        <StackTags stack={project.stack} label={work.stack_label} />
        <ProjectDetail project={project} work={work} />
      </div>
    </article>
  );
}
