"use client";

import { useRef, type CSSProperties, type KeyboardEvent } from "react";
import type { Card, CardId } from "@/lib/types";
import { CardIcon, StarIcon, SuitIcon } from "./CardIcon";

interface CardHandProps {
  cards: Card[];
  active: CardId;
  /** Missing in the static fallback, which is replaced right after hydration. */
  onSelect?: (id: CardId) => void;
  /** id of the visible label element for the group. */
  labelledBy: string;
  /** Prefix before the active card's tagline, e.g. "Now showing". */
  activeLabel: string;
}

export function CardHand({ cards, active, onSelect, labelledBy, activeLabel }: CardHandProps) {
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  const mid = (cards.length - 1) / 2;
  const activeCard = cards.find((c) => c.id === active) ?? cards[0];
  // Corner numbers and suits count only the lens cards, so the Joker in the
  // middle does not break D1, M2, I3, W4.
  const rankOf = (id: CardId) => cards.filter((c) => c.id !== "joker").findIndex((c) => c.id === id);
  const handStyle = { "--n": cards.length } as CSSProperties;

  // Every card is a normal button (Tab, Enter and Space work as usual).
  // Left/Right arrows and Home/End also move focus along the hand.
  function onKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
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

  return (
    <div>
      <div role="group" aria-labelledby={labelledBy} className="card-hand" style={handStyle}>
        {cards.map((card, i) => {
          const offset = i - mid;
          const style = { "--offset": offset, "--drop": offset * offset } as CSSProperties;
          return (
            <button
              key={card.id}
              ref={(el) => {
                buttons.current[i] = el;
              }}
              type="button"
              className="playing-card"
              data-lens={card.id}
              aria-pressed={card.id === active}
              // Name = the text printed on the card, so voice control ("click
              // Mobile") works in every language (WCAG 2.5.3). The full title
              // ("Mobile Developer", "Développeur mobile") is read after it.
              aria-describedby={`card-${card.id}-title`}
              style={style}
              onClick={() => onSelect?.(card.id)}
              onKeyDown={(e) => onKeyDown(e, i)}
            >
              <span id={`card-${card.id}-title`} hidden>
                {card.label}
              </span>
              {card.id === "joker" ? (
                <>
                  <StarIcon className="joker-star" />
                  <span className="card-name">{card.short}</span>
                  <CardIcon id={card.id} className="card-icon" />
                  {card.note && <span className="joker-note">{card.note}</span>}
                  <StarIcon className="joker-corner-star" />
                </>
              ) : (
                <>
                  <span className="card-band" />
                  <span className="card-name">{card.short}</span>
                  <CardIcon id={card.id} className="card-icon" />
                  {/* Corner index like a real card: first letter + rank, e.g. D1. */}
                  <span className="card-index" aria-hidden="true">
                    {card.short.charAt(0).toUpperCase()}
                    {rankOf(card.id) + 1}
                  </span>
                  <SuitIcon index={rankOf(card.id)} className="card-suit" />
                </>
              )}
            </button>
          );
        })}
      </div>

      <div className="ornament" aria-hidden="true">
        <StarIcon className="ornament-star" />
      </div>

      <p aria-live="polite" className="mx-auto mt-4 max-w-xl text-center text-muted">
        <span className="sr-only">{activeLabel}: </span>
        <strong className="font-display font-semibold text-ink">{activeCard.label}.</strong>{" "}
        {activeCard.tagline}
      </p>
    </div>
  );
}
