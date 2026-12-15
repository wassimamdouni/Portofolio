// Small line icons for the holographic scroll. Decorative: always aria-hidden.

const PATHS = {
  overview: "M6 3h9l4 4v14H6zM14 3v5h5M9 12h7M9 16h7",
  timeline: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7v5l3 3",
  highlights: "M4 6l2 2 3-3M4 13l2 2 3-3M4 20l2 2 3-3M12 7h8M12 14h8M12 21h8",
  results: "M4 20V10M10 20V4M16 20v-7M22 20H2",
  stack: "M12 3l9 5-9 5-9-5zM3 13l9 5 9-5M3 17l9 5 9-5",
  screenshots: "M3 5h18v14H3zM3 15l5-5 4 4 3-3 6 6M15.5 8.5h.01",
} as const;

export type ScrollIconName = keyof typeof PATHS;

export function ScrollIcon({ name, className }: { name: ScrollIconName; className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <path d={PATHS[name]} />
    </svg>
  );
}

/** The ankh on each scroll handle. */
export function AnkhIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 40" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" aria-hidden="true" className={className}>
      <path d="M12 16C6 11 7 3 12 3s6 8 0 13zM12 16v21M3 19h18" />
    </svg>
  );
}
