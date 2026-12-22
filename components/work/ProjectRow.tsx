import type { Project, Work } from "@/lib/types";
import { ProjectDetail, type ScrollLens } from "./ProjectDetail";
import { StackTags } from "./StackTags";

interface ProjectRowProps {
  project: Project;
  work: Work;
  /** The active lens: colors the project popup. */
  lens: ScrollLens;
  /** Outside the active lens: shown quieter, but still readable (AA contrast). */
  dimmed?: boolean;
}

/**
 * One line of the short project list: title, summary cut to one line (two on
 * phones) and stack. The whole row opens the project scroll, which has the
 * full text.
 */
export function ProjectRow({ project, work, lens, dimmed }: ProjectRowProps) {
  const titleId = `project-${project.id}-title`;
  return (
    <li>
      <article id={`project-${project.id}`} aria-labelledby={titleId} className="project-row" data-dimmed={dimmed || undefined}>
        <div className="min-w-0">
          <h4 id={titleId} className="font-display text-lg leading-snug font-bold">
            {project.title}
          </h4>
          <p className="project-row-line">{project.summary}</p>
          <StackTags stack={project.stack} label={work.stack_label} />
        </div>
        <ProjectDetail project={project} work={work} lens={lens} />
      </article>
    </li>
  );
}
