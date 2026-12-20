"use client";

import { ChevronDown } from "lucide-react";
import { useEffect, useRef, type ReactNode } from "react";

interface MoreSectionProps {
  label: string;
  /** How many items are inside, printed next to the label. */
  count: number;
  /** Open or closed when the page opens, and again when the value changes. */
  open?: boolean;
  children: ReactNode;
}

/**
 * A group behind a button, closed by default. Native <details>: keyboard and
 * screen readers work as usual, and "find in page" can open it.
 * A link to something inside (a job's "See the project") opens it: new
 * browsers do that themselves, the effect does it for the others.
 */
export function MoreSection({ label, count, open = false, children }: MoreSectionProps) {
  const ref = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    const reveal = () => {
      const target = document.getElementById(window.location.hash.slice(1));
      if (!target || !ref.current?.contains(target) || ref.current.open) return;
      ref.current.open = true;
      target.scrollIntoView();
    };
    reveal();
    window.addEventListener("hashchange", reveal);
    return () => window.removeEventListener("hashchange", reveal);
  }, []);

  return (
    <details ref={ref} open={open} className="more-section">
      <summary className="more-summary">
        <h3 className="list-heading">{label}</h3>
        <span className="more-count">{count}</span>
        <ChevronDown size={20} aria-hidden="true" className="more-chevron" />
      </summary>
      {children}
    </details>
  );
}
