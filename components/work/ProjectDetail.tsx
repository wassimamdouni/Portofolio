"use client";

import { useRef, type MouseEvent } from "react";
import type { Project, Work } from "@/lib/types";

/**
 * "See details" button + a native modal <dialog> with the full project.
 * showModal() gives focus trapping, Esc to close and focus return for free.
 * Metrics are always shown with their caveat in the same box (site rule).
 */
export function ProjectDetail({ project, work }: { project: Project; work: Work }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = `detail-${project.id}-title`;
  const caveatId = `detail-${project.id}-caveat`;

  // A click on the backdrop lands on the <dialog> itself: close it.
  function onDialogClick(event: MouseEvent<HTMLDialogElement>) {
    if (event.target === event.currentTarget) event.currentTarget.close();
  }

  return (
    <>
      <button
        type="button"
        className="details-button mt-5"
        aria-haspopup="dialog"
        onClick={() => dialog.current?.showModal()}
      >
        {work.details_button}
        <span className="sr-only">: {project.title}</span>
      </button>

      <dialog
        ref={dialog}
        aria-labelledby={titleId}
        className="project-dialog"
        onClick={onDialogClick}
      >
        <div className="p-6 md:p-10">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="font-mono text-xs tracking-wider text-muted uppercase">{project.date}</p>
              <h2 id={titleId} className="mt-2 font-display text-2xl leading-tight font-bold md:text-3xl">
                {project.title}
              </h2>
            </div>
            <button
              type="button"
              className="dialog-close"
              onClick={() => dialog.current?.close()}
            >
              {work.close_button}
            </button>
          </div>
          {project.context && <p className="mt-2 text-muted">{project.context}</p>}

          <p className="mt-5 max-w-[68ch]">{project.summary}</p>

          {project.metrics && project.metrics.length > 0 && (
            <section aria-labelledby={`${titleId}-metrics`} className="metrics-box mt-8">
              <h3
                id={`${titleId}-metrics`}
                className="font-mono text-xs tracking-wider text-muted uppercase"
              >
                {work.metrics_heading}
              </h3>
              <dl
                aria-describedby={caveatId}
                className="mt-4 grid grid-cols-2 gap-x-6 gap-y-5 sm:grid-cols-3"
              >
                {project.metrics.map((metric) => (
                  <div key={metric.label} className="flex flex-col-reverse">
                    <dt className="mt-1 text-sm text-muted">{metric.label}</dt>
                    <dd className="font-display text-2xl font-bold md:text-3xl">{metric.value}</dd>
                  </div>
                ))}
              </dl>
              {/* The caveat sits right under the numbers, inside the same box. */}
              <p id={caveatId} className="metrics-caveat mt-5">
                {project.metrics_caveat}
              </p>
            </section>
          )}

          {project.highlights && project.highlights.length > 0 && (
            <section aria-labelledby={`${titleId}-highlights`} className="mt-8">
              <h3
                id={`${titleId}-highlights`}
                className="font-mono text-xs tracking-wider text-muted uppercase"
              >
                {work.highlights_heading}
              </h3>
              <ul className="highlight-list mt-3 max-w-[68ch]">
                {project.highlights.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </section>
          )}

          {project.status && (
            <p className="mt-6 text-sm">
              <span className="font-mono text-xs tracking-wider text-muted uppercase">
                {work.status_label}:
              </span>{" "}
              {project.status}
            </p>
          )}

          <h3 className="mt-8 font-mono text-xs tracking-wider text-muted uppercase">
            {work.stack_label}
          </h3>
          <ul role="list" className="mt-3 flex flex-wrap gap-1.5">
            {project.stack.map((tech) => (
              <li key={tech} className="stack-tag">
                {tech}
              </li>
            ))}
          </ul>
        </div>
      </dialog>
    </>
  );
}
