"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type MouseEvent, type ReactNode } from "react";
import { track } from "@/lib/track";
import type { Project, Work } from "@/lib/types";
import { StarIcon } from "../hero/CardIcon";
import { TechIcon } from "../TechIcon";
import { ScrollHandle } from "./ScrollHandle";
import { ScrollIcon, type ScrollIconName } from "./ScrollIcon";

/** Placeholder frames shown while a project has no screenshots yet. */
const PLACEHOLDER_FRAMES = 2;

/**
 * Opens the project as a holographic papyrus scroll: a glowing glass screen
 * between two gold handles. Native modal <dialog>: focus trap, Esc to close
 * and focus return come from the browser.
 * The open button covers the whole project card (see .project-open in CSS).
 * Metrics are always shown with their caveat in the same panel (site rule).
 * The scroll content is built only while open: 11 closed scrolls held most of
 * the page DOM and slowed the first load on phones.
 */
export function ProjectDetail({ project, work }: { project: Project; work: Work }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const id = `scroll-${project.id}`;

  // Open the modal once its content has rendered.
  useEffect(() => {
    if (open && !dialog.current?.open) dialog.current?.showModal();
  }, [open]);

  // A click on the backdrop lands on the <dialog> itself: close it.
  function onDialogClick(event: MouseEvent<HTMLDialogElement>) {
    if (event.target === event.currentTarget) event.currentTarget.close();
  }

  return (
    <>
      <button
        type="button"
        className="project-open details-button mt-5"
        aria-haspopup="dialog"
        onClick={() => {
          setOpen(true);
          track({ type: "project_open", project: project.id });
        }}
      >
        {work.details_button}
        <span className="sr-only">: {project.title}</span>
      </button>

      <dialog
        ref={dialog}
        aria-labelledby={`${id}-title`}
        className="holo-scroll"
        onClick={onDialogClick}
        onClose={() => setOpen(false)}
      >
        {open && <ScrollContent project={project} work={work} id={id} onClose={() => dialog.current?.close()} />}
      </dialog>
    </>
  );
}

interface ScrollContentProps {
  project: Project;
  work: Work;
  id: string;
  onClose: () => void;
}

/** The inside of the scroll: two handles around the glass screen. */
function ScrollContent({ project, work, id, onClose }: ScrollContentProps) {
  const hasMetrics = Boolean(project.metrics?.length);

  return (
    <>
      <ScrollHandle />

      <div className="holo-screen">
        {/* First in the scroll: it gets the focus on open, and stays in the
            corner while the content scrolls under it. */}
        <button type="button" className="holo-close" onClick={onClose}>
          {work.close_button}
        </button>
        <header className="holo-header">
          {project.date && <p className="holo-label">{project.date}</p>}
          <h2 id={`${id}-title`} className="holo-title">
            {project.title}
          </h2>
        </header>

        <div className="holo-rule" aria-hidden="true">
          <StarIcon className="holo-rule-star" />
        </div>

        <div className="holo-grid">
          <Panel id={`${id}-overview`} icon="overview" title={work.overview_heading} wide>
            <p className="max-w-[68ch]">{project.summary}</p>
            {project.context && <p className="holo-muted mt-3 max-w-[68ch]">{project.context}</p>}
          </Panel>

          <Panel id={`${id}-shots`} icon="screenshots" title={work.screenshots_heading} wide>
            <ul role="list" className="holo-shots">
              {project.screenshots.length > 0
                ? project.screenshots.map((shot) => (
                    <li key={shot.src} className="holo-shot">
                      <Image src={shot.src} alt={shot.alt} fill sizes="(min-width: 48rem) 22rem, 80vw" className="object-cover" />
                    </li>
                  ))
                : Array.from({ length: PLACEHOLDER_FRAMES }, (_, i) => (
                    <li key={i} className="holo-shot holo-shot-empty">
                      <ScrollIcon name="screenshots" className="size-8" />
                      <span>{work.screenshot_placeholder}</span>
                    </li>
                  ))}
            </ul>
          </Panel>

          {project.highlights && project.highlights.length > 0 && (
            <Panel id={`${id}-highlights`} icon="highlights" title={work.highlights_heading}>
              <ul className="holo-list">
                {project.highlights.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </Panel>
          )}

          <div className="holo-column">
            {hasMetrics && (
              <Panel id={`${id}-results`} icon="results" title={work.metrics_heading}>
                <dl aria-describedby={`${id}-caveat`} className="holo-metrics">
                  {project.metrics!.map((metric) => (
                    <div key={metric.label} className="flex flex-col-reverse">
                      <dt className="holo-muted mt-1 text-sm">{metric.label}</dt>
                      <dd className="holo-metric">{metric.value}</dd>
                    </div>
                  ))}
                </dl>
                {/* The caveat sits right under the numbers, inside the same panel. */}
                <p id={`${id}-caveat`} className="holo-caveat">
                  {project.metrics_caveat}
                </p>
              </Panel>
            )}

            {(project.date || project.status) && (
              <Panel id={`${id}-timeline`} icon="timeline" title={work.timeline_heading}>
                {project.date && <p className="holo-date">{project.date}</p>}
                {project.status && (
                  <p className="mt-3 text-sm first:mt-0">
                    <span className="holo-label">{work.status_label}:</span> {project.status}
                  </p>
                )}
              </Panel>
            )}

            <Panel id={`${id}-stack`} icon="stack" title={work.stack_label}>
              <ul role="list" className="flex flex-wrap gap-1.5">
                {project.stack.map((tech) => (
                  <li key={tech} className="holo-tag">
                    <TechIcon name={tech} className="holo-tag-icon" />
                    {tech}
                  </li>
                ))}
              </ul>
            </Panel>

            {/* Only links that are set: nothing is invented. */}
            {(project.github_url || project.live_url) && (
              <Panel id={`${id}-links`} icon="links" title={work.links_heading}>
                <ul role="list" className="flex flex-wrap gap-2">
                  {project.github_url && (
                    <li>
                      <a href={project.github_url} target="_blank" rel="noopener noreferrer" className="holo-link">
                        {work.github_link}
                        <span aria-hidden="true"> ↗</span>
                      </a>
                    </li>
                  )}
                  {project.live_url && (
                    <li>
                      <a href={project.live_url} target="_blank" rel="noopener noreferrer" className="holo-link">
                        {work.live_link}
                        <span aria-hidden="true"> ↗</span>
                      </a>
                    </li>
                  )}
                </ul>
              </Panel>
            )}
          </div>
        </div>
      </div>

      <ScrollHandle />
    </>
  );
}

function Panel({
  id,
  icon,
  title,
  wide = false,
  children,
}: {
  id: string;
  icon: ScrollIconName;
  title: string;
  wide?: boolean;
  children: ReactNode;
}) {
  return (
    <section aria-labelledby={id} className="holo-panel" data-wide={wide || undefined}>
      <h3 id={id} className="holo-panel-title">
        <ScrollIcon name={icon} className="holo-panel-icon" />
        {title}
      </h3>
      <div className="mt-3">{children}</div>
    </section>
  );
}
