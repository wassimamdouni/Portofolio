"use client";

import {
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
} from "react";
import type { Card, CardBack, CardId, Hero } from "@/lib/types";
import { CardIcon, StarIcon, SuitIcon } from "./CardIcon";

type BackCopy = Pick<Hero, "back_project" | "back_projects" | "back_job" | "back_jobs" | "back_skills">;

interface CardHandProps {
  cards: Card[];
  /** Facts on the back of each card. */
  backs: Record<CardId, CardBack>;
  copy: BackCopy & Pick<Hero, "active_label">;
  active: CardId;
  /** Missing in the static fallback, which is replaced right after hydration. */
  onSelect?: (id: CardId) => void;
  /** id of the visible label element for the group. */
  labelledBy: string;
}

/** Skills printed on a lens card's back (big cards only); the rest is "+N". */
const BACK_SKILLS = 4;

const plural = (n: number, one: string, many: string) => (n === 1 ? one : many);

/** Most the card tilts toward the mouse, in degrees. */
const TILT = 9;

export function CardHand({ cards, backs, copy, active, onSelect, labelledBy }: CardHandProps) {
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  // The card turned face down. Only the active card can be: picking another
  // card turns the first one back. Nothing is turned when the page opens.
  const [turned, setTurned] = useState<CardId | null>(null);
  const mid = (cards.length - 1) / 2;
  const activeCard = cards.find((c) => c.id === active) ?? cards[0];
  // Corner numbers and suits count only the lens cards, so the Joker in the
  // middle does not break D1, M2, I3, W4.
  const lensCards = cards.filter((c) => c.id !== "joker");
  const rankOf = (id: CardId) => lensCards.findIndex((c) => c.id === id);
  const handStyle = { "--n": cards.length } as CSSProperties;

  function onClick(id: CardId) {
    // A click picks the lens and turns the card over; a second click on the
    // same card turns it back.
    setTurned(turned === id && id === active ? null : id);
    onSelect?.(id);
  }

  // Every card is a normal button (Tab, Enter and Space work as usual).
  // Left/Right arrows and Home/End also move focus along the hand; Escape
  // turns a card back.
  function onKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    if (event.key === "Escape" && turned) {
      setTurned(null);
      return;
    }
    const last = cards.length - 1;
    let next: number | null = null;
    if (event.key === "ArrowRight") next = index === last ? 0 : index + 1;
    else if (event.key === "ArrowLeft") next = index === 0 ? last : index - 1;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = last;
    if (next === null) return;
    event.preventDefault();
    buttons.current[next]?.focus();
  }

  // 3D tilt toward the mouse, and a soft light that follows it. Mouse only:
  // a touch has no hover. CSS turns it off for reduced motion.
  function onPointerMove(event: PointerEvent<HTMLButtonElement>) {
    if (event.pointerType !== "mouse") return;
    const el = event.currentTarget;
    const box = el.getBoundingClientRect();
    const x = Math.min(Math.max((event.clientX - box.left) / box.width, 0), 1);
    const y = Math.min(Math.max((event.clientY - box.top) / box.height, 0), 1);
    el.style.setProperty("--rx", `${((0.5 - y) * 2 * TILT).toFixed(2)}deg`);
    el.style.setProperty("--ry", `${((x - 0.5) * 2 * TILT).toFixed(2)}deg`);
    el.style.setProperty("--mx", `${(x * 100).toFixed(1)}%`);
    el.style.setProperty("--my", `${(y * 100).toFixed(1)}%`);
  }

  function onPointerLeave(event: PointerEvent<HTMLButtonElement>) {
    const { style } = event.currentTarget;
    ["--rx", "--ry", "--mx", "--my"].forEach((name) => style.removeProperty(name));
  }

  // A zero is left out (IoT has projects but no job of its own).
  const stats = (back: CardBack, withSkills: boolean) =>
    [
      { n: back.projects, label: plural(back.projects, copy.back_project, copy.back_projects) },
      { n: back.jobs, label: plural(back.jobs, copy.back_job, copy.back_jobs) },
      ...(withSkills ? [{ n: back.skills.length, label: copy.back_skills }] : []),
    ].filter((s) => s.n > 0);

  return (
    <div className="card-table" data-active={active}>
      <TableDecor />

      <div role="group" aria-labelledby={labelledBy} className="card-hand" style={handStyle}>
        {cards.map((card, i) => {
          const offset = i - mid;
          const style = { "--offset": offset, "--drop": offset * offset } as CSSProperties;
          const back = backs[card.id];
          const isJoker = card.id === "joker";
          const isTurned = turned === card.id && card.id === active;
          const cardStats = stats(back, isJoker);
          const shownSkills = back.skills.slice(0, BACK_SKILLS);
          const moreSkills = back.skills.length - shownSkills.length;
          return (
            <button
              key={card.id}
              ref={(el) => {
                buttons.current[i] = el;
              }}
              type="button"
              className="playing-card"
              data-lens={card.id}
              data-turned={isTurned || undefined}
              aria-pressed={card.id === active}
              // Name = the text printed on the card, so voice control ("click
              // Mobile") works in every language (WCAG 2.5.3); it is on both
              // sides. The full title and the facts on the back are read after it.
              aria-describedby={`card-${card.id}-title card-${card.id}-facts`}
              style={style}
              onClick={() => onClick(card.id)}
              onKeyDown={(e) => onKeyDown(e, i)}
              onPointerMove={onPointerMove}
              onPointerLeave={onPointerLeave}
            >
              <span id={`card-${card.id}-title`} hidden>
                {card.label}
              </span>
              <span id={`card-${card.id}-facts`} hidden>
                {cardStats.map((s) => `${s.n} ${s.label}`).join(", ")}
                {!isJoker && shownSkills.length > 0 && `: ${back.skills.join(", ")}`}
              </span>

              <span className="card-tilt">
                <span className="card-flip">
                  {/* Front */}
                  <span className="card-face card-front">
                    {isJoker ? (
                      <>
                        <StarIcon className="joker-star" />
                        <span className="card-name">{card.short}</span>
                        <span className="card-halo" />
                        <CardIcon id={card.id} className="card-icon" />
                        {card.note && <span className="joker-note">{card.note}</span>}
                        <StarIcon className="joker-corner-star" />
                        <span className="joker-shine" />
                      </>
                    ) : (
                      <>
                        <span className="card-band" />
                        <span className="card-name">{card.short}</span>
                        <span className="card-halo" />
                        <CardIcon id={card.id} className="card-icon" />
                        {/* Corner index like a real card: first letter + rank, e.g. D1. */}
                        <span className="card-index" aria-hidden="true">
                          {card.short.charAt(0).toUpperCase()}
                          {rankOf(card.id) + 1}
                        </span>
                        <SuitIcon index={rankOf(card.id)} className="card-suit" />
                      </>
                    )}
                    <span className="card-glare" />
                  </span>

                  {/* Back: the same facts are in the hidden description above. */}
                  <span className="card-face card-back" aria-hidden="true">
                    <span className="back-panel">
                      <span className="back-head">
                        {isJoker ? (
                          <StarIcon className="back-mark" />
                        ) : (
                          <SuitIcon index={rankOf(card.id)} className="back-mark" />
                        )}
                        <span className="back-name">{card.short}</span>
                      </span>
                      <span className="back-stats">
                        {cardStats.map((s) => (
                          <span key={s.label} className="back-stat">
                            <span className="back-num">{s.n}</span>
                            <span className="back-label">{s.label}</span>
                          </span>
                        ))}
                      </span>
                      {isJoker ? (
                        // Every suit in one hand: the four lens cards, in their colors.
                        <span className="back-suits">
                          {lensCards.map((c, k) => (
                            <SuitIcon key={c.id} index={k} className="back-suit" style={{ color: `var(--lens-${c.id})` }} />
                          ))}
                        </span>
                      ) : (
                        <>
                          {shownSkills.length > 0 && (
                            <span className="back-skills">
                              {shownSkills.map((s) => (
                                <span key={s} className="back-chip">
                                  {s}
                                </span>
                              ))}
                              {moreSkills > 0 && <span className="back-chip back-more">+{moreSkills}</span>}
                            </span>
                          )}
                          <SuitIcon index={rankOf(card.id)} className="back-big-suit" />
                        </>
                      )}
                    </span>
                    <span className="card-glare" />
                  </span>
                </span>
              </span>
            </button>
          );
        })}
      </div>

      <div className="ornament" aria-hidden="true">
        <StarIcon className="ornament-star" />
      </div>

      <div aria-live="polite" className="mx-auto mt-5 max-w-xl text-center">
        <p className="font-display text-xl font-semibold text-balance text-ink md:text-2xl">
          <span className="sr-only">{copy.active_label}: </span>
          {activeCard.label}
          {activeCard.motto && <span className="font-normal"> — {activeCard.motto}</span>}
        </p>
        <p className="mt-2 text-pretty text-muted">{activeCard.tagline}</p>
      </div>
    </div>
  );
}

/**
 * Quiet table decor behind the hand: a gold arc like the edge of the table,
 * a few sparkles and four faint suits. Decoration only. Cropped on narrow
 * screens (slice), so phones get less of it.
 */
function TableDecor() {
  const sparkle = "M0-6C.6-1.2 1.2-.6 6 0 1.2.6.6 1.2 0 6-.6 1.2-1.2.6-6 0-1.2-.6-.6-1.2 0-6z";
  const sparkles: [number, number, number][] = [
    [212, 70, 1],
    [790, 58, 1.3],
    [130, 250, 0.8],
    [874, 236, 0.9],
    [330, 34, 0.7],
    [668, 30, 0.8],
  ];
  return (
    <svg className="table-decor" viewBox="0 0 1000 400" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
      <ellipse className="decor-arc" cx="500" cy="300" rx="430" ry="190" />
      <ellipse className="decor-arc decor-arc-thin" cx="500" cy="300" rx="470" ry="222" />
      {sparkles.map(([x, y, s]) => (
        <path key={`${x}-${y}`} className="decor-sparkle" d={sparkle} transform={`translate(${x} ${y}) scale(${s})`} />
      ))}
      <g className="decor-suits">
        {(
          [
            [52, 96, -14, 36],
            [924, 112, 12, 30],
            [70, 330, 10, 30],
            [900, 318, -10, 36],
          ] as const
        ).map(([x, y, angle, size], k) => (
          <g key={k} transform={`translate(${x} ${y}) rotate(${angle})`}>
            <SuitIcon index={k} size={size} />
          </g>
        ))}
      </g>
    </svg>
  );
}
