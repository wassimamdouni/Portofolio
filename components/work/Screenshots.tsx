"use client";

import { Maximize2 } from "lucide-react";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { Screenshot, Work } from "@/lib/types";

/**
 * The screenshots of a project. Each one opens the whole picture in a large
 * view above the scroll. That view is a second native modal <dialog>: Esc
 * closes only the picture, and focus goes back to the screenshot.
 */
export function Screenshots({ shots, work }: { shots: Screenshot[]; work: Work }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [shot, setShot] = useState<Screenshot | null>(null);

  useEffect(() => {
    if (shot && !dialog.current?.open) dialog.current?.showModal();
  }, [shot]);

  return (
    <>
      <ul role="list" className="holo-shots">
        {shots.map((item) => (
          <li key={item.src} className="holo-shot">
            <button type="button" className="holo-shot-open" aria-haspopup="dialog" onClick={() => setShot(item)}>
              <span className="sr-only">{work.screenshot_open}: </span>
              <Image src={item.src} alt={item.alt} fill sizes="(min-width: 48rem) 30rem, 90vw" className="object-cover" />
              <span className="holo-shot-icon" aria-hidden="true">
                <Maximize2 size={16} />
              </span>
            </button>
          </li>
        ))}
      </ul>

      {/* A click anywhere closes it. For keyboards: the Close button, or Esc. */}
      <dialog ref={dialog} aria-label={shot?.alt} className="shot-view" onClick={() => dialog.current?.close()} onClose={() => setShot(null)}>
        {shot && (
          <>
            <button type="button" className="holo-close">
              {work.close_button}
            </button>
            <div className="shot-view-picture">
              <Image src={shot.src} alt={shot.alt} fill sizes="100vw" className="object-contain" />
            </div>
          </>
        )}
      </dialog>
    </>
  );
}
