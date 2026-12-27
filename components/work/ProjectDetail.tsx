"use client";

import { Code, ExternalLink, NotebookText, ScrollText } from "lucide-react";
import Image from "next/image";
import { useEffect, useRef, useState, type MouseEvent, type ReactNode, type RefObject } from "react";
import { track } from "@/lib/track";
import type { CardId, Project, Work } from "@/lib/types";
import { LensSymbol } from "../hero/CardIcon";
import { TechIcon } from "../TechIcon";
import { ScrollHandle } from "./ScrollHandle";
import { ScrollIcon, type ScrollIconName } from "./ScrollIcon";

/** The active lens: sets the popup's color (CSS variables, data-lens) and symbol. */
export interface ScrollLens {
  id: CardId;
  /** Suit index among the lens cards, as on the hero card; none for the Joker (crown). */
  suit?: number;
}

/**
 * Opens the project as a holographic papyrus scroll: a glowing glass screen
 * between two gold handles. Native modal <dialog>: focus trap, Esc to close
 * and focus return come from the browser.
 * The open button covers the whole project card (see .project-open in CSS).
 * Metrics are always shown with their caveat in the same panel (site rule).
 * The scroll content is built only while open: 11 closed scrolls held most of
 * the page DOM and slowed the first load on phones.
 */
export function ProjectDetail({ project, work, lens }: { project: Project; work: Work; lens: ScrollLens }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const id = `scroll-${project.id}`;

  const closeButton = useRef<HTMLButtonElement>(null);

  // Open the modal once its content has rendered. Focus goes to Close: left
  // alone, the browser picks the scrolling page and draws a ring around it.
  useEffect(() => {
    if (!open || dialog.current?.open) return;
    dialog.current?.showModal();
    closeButton.current?.focus();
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
        <ScrollText size={18} aria-hidden="true" />
        {work.details_button}
        <span className="sr-only">: {project.title}</span>
      </button>

      <dialog
        ref={dialog}
        aria-labelledby={`${id}-title`}
        className="holo-scroll"
        data-lens={lens.id}
        onClick={onDialogClick}
        onClose={() => setOpen(false)}
      >
        {open && <ScrollContent project={project} work={work} suit={lens.suit} id={id} closeButton={closeButton} onClose={() => dialog.current?.close()} />}
      </dialog>
    </>
  );
}

interface ScrollContentProps {
  project: Project;
  work: Work;
  suit?: number;
  id: string;
  closeButton: RefObject<HTMLButtonElement | null>;
  onClose: () => void;
}

/** The inside of the scroll: two handles around the glass screen. */
function ScrollContent({ project, work, suit, id, closeButton, onClose }: ScrollContentProps) {
  const hasMetrics = Boolean(project.metrics?.length);
  const links = [
    { href: project.github_url, label: work.github_link, Icon: Code },
    { href: project.kaggle_url, label: work.kaggle_link, Icon: NotebookText },
    { href: project.live_url, label: work.live_link, Icon: ExternalLink },
  ].filter((link) => link.href);

  return (
    <>
      <ScrollHandle suit={suit} />

      <div className="holo-screen">
        {/* Close sits in a bar that does not scroll: the text scrolls below it,
            never under it. */}
        <div className="holo-bar">
          <button ref={closeButton} type="button" className="holo-close" onClick={onClose}>
            {work.close_button}
          </button>
        </div>
        <div className="holo-body">
          <header className="holo-header">
            {project.date && <p className="holo-label">{project.date}</p>}
            <h2 id={`${id}-title`} className="holo-title">
              {project.title}
            </h2>
          </header>

          {/* Only links that are set: nothing is invented. */}
          {links.length > 0 && (
            <ul role="list" aria-label={work.links_heading} className="holo-links">
              {links.map(({ href, label, Icon }) => (
                <li key={label}>
                  <a href={href} target="_blank" rel="noopener noreferrer" className="holo-link">
                    <Icon size={18} aria-hidden="true" />
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          )}

          <div className="holo-rule" aria-hidden="true">
            <LensSymbol suit={suit} className="holo-rule-star" />
          </div>

          <div className="holo-grid">
            <Panel id={`${id}-overview`} icon="overview" title={work.overview_heading} wide>
              <p className="max-w-[68ch]">{project.summary}</p>
              {project.context && <p className="holo-muted mt-3 max-w-[68ch]">{project.context}</p>}
              {/* Without results there is no results panel: the disclaimer must still show. */}
              {!hasMetrics && project.disclaimer && <p className="holo-caveat">{project.disclaimer}</p>}
            </Panel>

            {project.impact && (
              <Panel id={`${id}-impact`} icon="impact" title={work.impact_heading} wide>
                <p className="max-w-[68ch]">{project.impact}</p>
              </Panel>
            )}

            {/* Only the poster loads with the page; closing the scroll stops the video. */}
            {project.video && (
              <Panel id={`${id}-video`} icon="video" title={work.video_heading} wide>
                <video
                  controls
                  playsInline
                  preload="none"
                  src={project.video.src}
                  poster={project.video.poster}
                  width={project.video.width}
                  height={project.video.height}
                  aria-label={`${work.video_heading}: ${project.title}`}
                  className="holo-video"
                />
              </Panel>
            )}

            {/* The gallery once the content has screenshots; one slim line until then. */}
            {project.screenshots.length > 0 ? (
              <Panel id={`${id}-shots`} icon="screenshots" title={work.screenshots_heading} wide>
                <ul role="list" className="holo-shots">
                  {project.screenshots.map((shot) => (
                    <li key={shot.src} className="holo-shot">
                      <Image src={shot.src} alt={shot.alt} fill sizes="(min-width: 48rem) 30rem, 90vw" className="object-cover" />
                    </li>
                  ))}
                </ul>
              </Panel>
            ) : (
              <p className="holo-shots-empty">
                <ScrollIcon name="screenshots" className="size-4 flex-none" />
                {work.screenshot_placeholder}
              </p>
            )}

            {/* Results first, full width, above "What I did" (asked by Wassim 2026-12-22). */}
            {hasMetrics && (
              <Panel id={`${id}-results`} icon="results" title={work.metrics_heading} wide>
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
                {project.disclaimer && <p className="mt-2 text-[0.9375rem] font-medium">{project.disclaimer}</p>}
              </Panel>
            )}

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
            </div>
          </div>
        </div>
      </div>

      <ScrollHandle suit={suit} />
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
