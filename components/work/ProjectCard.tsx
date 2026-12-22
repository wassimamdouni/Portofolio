import type { Project, Work } from "@/lib/types";
import { ProjectDetail, type ScrollLens } from "./ProjectDetail";
import { StackTags } from "./StackTags";

interface ProjectCardProps {
  project: Project;
  work: Work;
  /** The active lens: colors the project popup. */
  lens: ScrollLens;
  /** Set when the project matches the active lens: printed on the card. */
  matchLabel?: string;
}

/**
 * A featured project: large card. The whole card opens the project scroll.
 * Each part has its own class: cards side by side share their rows (subgrid,
 * see .featured-grid), so titles, texts, tags and buttons line up.
 */
export function ProjectCard({ project, work, lens, matchLabel }: ProjectCardProps) {
  const titleId = `project-${project.id}-title`;

  return (
    <article
      id={`project-${project.id}`}
      aria-labelledby={titleId}
      className="project-card scroll-mt-8"
      data-match={matchLabel ? true : undefined}
    >
      {(project.date || matchLabel) && (
        <p className="project-card-meta mb-3 flex flex-wrap items-center gap-x-4 gap-y-2 font-mono text-sm tracking-wider text-muted">
          {project.date && <span className="uppercase">{project.date}</span>}
          {matchLabel && <span className="lens-chip">{matchLabel}</span>}
        </p>
      )}
      <h4 id={titleId} className="project-card-title font-display text-2xl leading-snug font-bold text-balance">
        {project.title}
      </h4>
      {project.context && <p className="project-card-context mt-2 text-base text-muted">{project.context}</p>}

      <p className="project-summary mt-4 text-lg">{project.summary}</p>

      {/* One result from the project's results; its caveat always goes with it. */}
      {project.card_result && (
        <p className="project-card-result">
          <span className="project-card-result-value">{project.card_result}</span>
          <span className="project-card-result-caveat">{project.metrics_caveat}</span>
        </p>
      )}

      {project.status && (
        <p className="project-card-status mt-4 text-base">
          <span className="font-mono text-sm tracking-wider text-muted uppercase">
            {work.status_label}:
          </span>{" "}
          {project.status}
        </p>
      )}

      <div className="project-card-foot pt-5">
        <StackTags stack={project.stack} label={work.stack_label} />
        <ProjectDetail project={project} work={work} lens={lens} />
      </div>
    </article>
  );
}
