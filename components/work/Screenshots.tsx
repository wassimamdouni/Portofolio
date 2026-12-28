"use client";

import { ChevronLeft, ChevronRight, Maximize2 } from "lucide-react";
import Image from "next/image";
import { useEffect, useRef, useState, type KeyboardEvent, type TouchEvent } from "react";
import type { Screenshot, Work } from "@/lib/types";

/** How far a finger must move sideways to change the picture, in px. */
const SWIPE = 48;

/**
 * The screenshots of a project. Each one opens the whole picture in a large
 * view above the scroll. That view is a second native modal <dialog>: Esc
 * closes only the picture, and focus goes back to the screenshot.
 * Arrows (buttons or keyboard) and a finger swipe move between the pictures, round and round.
 */
export function Screenshots({ shots, work }: { shots: Screenshot[]; work: Work }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [index, setIndex] = useState<number | null>(null);
  const swipeStart = useRef<{ x: number; y: number } | null>(null);
  const shot = index === null ? null : shots[index];
  const several = shots.length > 1;

  useEffect(() => {
    if (shot && !dialog.current?.open) dialog.current?.showModal();
  }, [shot]);

  function move(step: 1 | -1) {
    setIndex((i) => (i === null ? i : (i + step + shots.length) % shots.length));
  }

  function onKeyDown(event: KeyboardEvent) {
    // Alt + arrow is the browser's back / forward.
    if (!several || event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key === "ArrowLeft") move(-1);
    else if (event.key === "ArrowRight") move(1);
    else return;
    event.preventDefault();
  }

  // Only one finger on a picture that is not zoomed in: two fingers zoom, and
  // on a zoomed picture one finger moves around it.
  function onTouchStart(event: TouchEvent) {
    const zoomed = (window.visualViewport?.scale ?? 1) > 1.01;
    const { clientX: x, clientY: y } = event.touches[0];
    swipeStart.current = several && event.touches.length === 1 && !zoomed ? { x, y } : null;
  }

  function onTouchEnd(event: TouchEvent) {
    const start = swipeStart.current;
    swipeStart.current = null;
    if (!start) return;
    const dx = event.changedTouches[0].clientX - start.x;
    const dy = event.changedTouches[0].clientY - start.y;
    if (Math.abs(dx) < SWIPE || Math.abs(dx) < Math.abs(dy) * 1.5) return;
    move(dx < 0 ? 1 : -1);
  }

  return (
    <>
      <ul role="list" className="holo-shots">
        {shots.map((item, i) => (
          <li key={item.src} className="holo-shot">
            <button type="button" className="holo-shot-open" aria-haspopup="dialog" onClick={() => setIndex(i)}>
              <span className="sr-only">{work.screenshot_open}: </span>
              <Image src={item.src} alt={item.alt} fill sizes="(min-width: 48rem) 30rem, 90vw" className="object-cover" />
              <span className="holo-shot-icon" aria-hidden="true">
                <Maximize2 size={16} />
              </span>
            </button>
          </li>
        ))}
      </ul>

      {/* A click anywhere but the arrows closes it. For keyboards: the Close button, or Esc. */}
      <dialog
        ref={dialog}
        aria-label={work.screenshots_heading}
        className="shot-view"
        data-several={several || undefined}
        onClick={() => dialog.current?.close()}
        onKeyDown={onKeyDown}
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
        onTouchCancel={() => {
          swipeStart.current = null;
        }}
        onClose={() => setIndex(null)}
      >
        {shot && (
          <>
            <button type="button" className="holo-close">
              {work.close_button}
            </button>
            {/* The alt text is read from here, so a new picture is announced. */}
            <p className="sr-only" aria-live="polite">
              {shot.alt}
            </p>
            <div className="shot-view-picture">
              <Image src={shot.src} alt="" fill sizes="100vw" className="object-contain" />
            </div>
            {several && (
              <div className="shot-view-arrows" onClick={(event) => event.stopPropagation()}>
                <button type="button" className="holo-close" aria-label={work.screenshot_previous} onClick={() => move(-1)}>
                  <ChevronLeft size={24} aria-hidden="true" />
                </button>
                <button type="button" className="holo-close" aria-label={work.screenshot_next} onClick={() => move(1)}>
                  <ChevronRight size={24} aria-hidden="true" />
                </button>
              </div>
            )}
          </>
        )}
      </dialog>
    </>
  );
}
