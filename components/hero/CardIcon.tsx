import type { CSSProperties, ReactNode } from "react";

/** Optional pixel size and inline style, for the Open Graph image (no CSS there). */
interface IconProps {
  className?: string;
  size?: number;
  style?: CSSProperties;
}
import type { CardId } from "@/lib/types";

// Bold icons, one per lens card.
// Decorative: the card's aria-label carries the meaning.
const PATHS: Partial<Record<CardId, ReactNode>> = {
  // Rising bar chart.
  "data-ai": (
    <>
      <rect x="3.5" y="14" width="3.5" height="7" rx="0.5" fill="currentColor" stroke="none" />
      <rect x="9.5" y="11" width="3.5" height="10" rx="0.5" fill="currentColor" stroke="none" />
      <rect x="15.5" y="8" width="3.5" height="13" rx="0.5" fill="currentColor" stroke="none" />
      <path d="M3.5 10.5 9 6l4 3 6.5-5.5" />
      <path d="M15.5 3.5h4v4" />
    </>
  ),
  // Phone.
  mobile: (
    <>
      <rect x="6.5" y="2.5" width="11" height="19" rx="2.5" />
      <path d="M11 18.5h2" />
    </>
  ),
  // Chip with pins.
  iot: (
    <>
      <rect x="6.5" y="6.5" width="11" height="11" rx="1.5" />
      <rect x="9.5" y="9.5" width="5" height="5" rx="0.5" fill="currentColor" stroke="none" />
      <path d="M9.5 3v3.5M12 3v3.5M14.5 3v3.5M9.5 17.5V21M12 17.5V21M14.5 17.5V21M3 9.5h3.5M3 12h3.5M3 14.5h3.5M17.5 9.5H21M17.5 12H21M17.5 14.5H21" />
    </>
  ),
  // Jester cap with three bells: the Joker.
  joker: (
    <>
      <path d="M5 17 3.5 8.5 8.5 12 12 5l3.5 7 5-3.5L19 17z" fill="currentColor" fillOpacity={0.9} />
      <rect x="4.5" y="17" width="15" height="3" rx="1" fill="currentColor" stroke="none" />
      <circle cx="3.5" cy="7.5" r="1.6" fill="currentColor" />
      <circle cx="12" cy="3.8" r="1.6" fill="currentColor" />
      <circle cx="20.5" cy="7.5" r="1.6" fill="currentColor" />
    </>
  ),
  // Globe.
  web: (
    <>
      <circle cx="12" cy="12" r="9" />
      <ellipse cx="12" cy="12" rx="4" ry="9" />
      <path d="M3 12h18M4.6 7.5h14.8M4.6 16.5h14.8" />
    </>
  ),
};

export function CardIcon({ id, className, size, style }: IconProps & { id: CardId }) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      style={style}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {PATHS[id]}
    </svg>
  );
}

// Playing-card suits, given by card position (decoration only).
// SVG, not Unicode: some phones draw ♥ as a colour emoji.
const SUITS: ReactNode[] = [
  // Diamond
  <path key="d" d="M12 2 19 12 12 22 5 12z" />,
  // Heart
  <path key="h" d="M12 21s-8.5-5.4-8.5-11.2A4.6 4.6 0 0 1 12 7.2a4.6 4.6 0 0 1 8.5 2.6C20.5 15.6 12 21 12 21z" />,
  // Club
  <g key="c">
    <circle cx="12" cy="7" r="4" />
    <circle cx="7" cy="13" r="4" />
    <circle cx="17" cy="13" r="4" />
    <path d="M12 11.5 10 21.5h4z" />
  </g>,
  // Spade
  <path key="s" d="M12 2s-8.5 6.6-8.5 11.2A4.3 4.3 0 0 0 11 16l-1.2 5.5h4.4L13 16a4.3 4.3 0 0 0 7.5-2.8C20.5 8.6 12 2 12 2z" />,
];

export function SuitIcon({ index, className, size, style }: IconProps & { index: number }) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      style={style}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      focusable="false"
    >
      {SUITS[index % SUITS.length]}
    </svg>
  );
}

// Crown: the Joker's symbol on the project popup (filled, like the suits).
const CROWN = (
  <g>
    <path d="M3 7.5 7.5 11.5 12 4l4.5 7.5L21 7.5 19.2 17H4.8z" />
    <rect x="4.8" y="18.3" width="14.4" height="2.4" rx="0.6" />
  </g>
);

/** The symbol of a lens: its suit (index among the lens cards), or the crown
 *  when there is none (the Joker). Bare SVG shapes, for use inside an <svg>. */
export function LensSymbolShape({ suit }: { suit?: number }) {
  return suit === undefined ? CROWN : SUITS[suit % SUITS.length];
}

export function LensSymbol({ suit, className }: { suit?: number; className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false">
      <LensSymbolShape suit={suit} />
    </svg>
  );
}

/** Five-point star, printed above the Joker's name. */
export function StarIcon({ className, size, style }: IconProps) {
  return (
    <svg className={className} width={size} height={size} style={style} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false">
      <path d="M12 2.5l2.9 6 6.6.8-4.9 4.5 1.3 6.5L12 17l-5.9 3.3 1.3-6.5-4.9-4.5 6.6-.8z" />
    </svg>
  );
}
