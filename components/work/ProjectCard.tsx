import type { Project, Work } from "@/lib/types";
import { TechIcon } from "../TechIcon";
import { ProjectDetail } from "./ProjectDetail";

interface ProjectCardProps {
  project: Project;
  work: Work;
  /** Outside the active lens: shown quieter, but still readable (AA contrast). */
  dimmed?: boolean;
}

export function ProjectCard({ project, work, dimmed = false }: ProjectCardProps) {
  const titleId = `project-${project.id}-title`;

  return (
    <article
      id={`project-${project.id}`}
      aria-labelledby={titleId}
      className="project-card scroll-mt-8"
      data-dimmed={dimmed || undefined}
    >
      {project.date && (
        <p className="font-mono text-xs tracking-wider text-muted uppercase">{project.date}</p>
      )}
      <h4 id={titleId} className="mt-2 font-display first:mt-0 text-xl leading-snug font-bold text-balance">
        {project.title}
      </h4>
      {project.context && <p className="mt-1 text-sm text-muted">{project.context}</p>}

      <p className="project-summary mt-4">{project.summary}</p>

      {project.status && (
        <p className="mt-4 text-sm">
          <span className="font-mono text-xs tracking-wider text-muted uppercase">
            {work.status_label}:
          </span>{" "}
          {project.status}
        </p>
      )}

      {/* mt-auto keeps the stack tags at the bottom of cards in the same row. */}
      <div className="mt-auto pt-5">
        <p className="sr-only">{work.stack_label}</p>
        <ul role="list" className="flex flex-wrap gap-1.5">
          {project.stack.map((tech) => (
            <li key={tech} className="stack-tag">
              <TechIcon name={tech} className="stack-tag-icon" />
              {tech}
            </li>
          ))}
        </ul>
        <ProjectDetail project={project} work={work} />
      </div>
    </article>
  );
}
