import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { CardIcon, StarIcon, SuitIcon } from "@/components/hero/CardIcon";
import { getProfile } from "@/lib/profile";
import type { Card, Locale } from "@/lib/types";

// Social preview: the Joker's Table in the light theme. Name and headline on the
// left, the hand of cards on the right with the Joker in the center (active).
// Built once at build time. Colors are the tokens from app/globals.css
// (this renderer cannot read CSS variables).
// Used by app/(en)/opengraph-image.tsx and app/(fr)/fr/opengraph-image.tsx.

export const OG_SIZE = { width: 1200, height: 630 };

const C = {
  bg: "#f7f1e6",
  ink: "#1b2433",
  muted: "#545c6b",
  gold: "#c08a2a",
  arc: "rgba(176, 140, 92, 0.22)",
  face: "#fbf7ee",
  edge: "rgba(27, 36, 51, 0.14)",
  jokerGold: "#b07a1e",
  jokerFace: "#f8eed8",
};

const LENS: Record<string, string> = {
  "data-ai": "#0e7c7b",
  mobile: "#6b2fb3",
  iot: "#c2410c",
  web: "#1d5fc4",
};

const CARD_W = 146;

const fontDir = join(process.cwd(), "assets/fonts");
// Read at module level, like the Next docs: the image is then built once.
const [display, sans, mono] = await Promise.all([
  readFile(join(fontDir, "SpaceGrotesk-Bold.ttf")),
  readFile(join(fontDir, "IBMPlexSans-Regular.ttf")),
  readFile(join(fontDir, "IBMPlexMono-Medium.ttf")),
]);

export async function ogImage(locale: Locale) {
  const { person, hero, cards } = await getProfile(locale);
  const lensCards = cards.filter((c) => c.id !== "joker");
  const mid = Math.floor(cards.length / 2);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          position: "relative",
          background: C.bg,
          fontFamily: "Plex Sans",
          color: C.ink,
        }}
      >
        {/* Table arcs */}
        {[620, 760].map((d) => (
          <div
            key={d}
            style={{
              position: "absolute",
              left: -d / 2 - 60,
              top: -d / 2 + 120,
              width: d,
              height: d,
              borderRadius: d,
              border: `2px solid ${C.arc}`,
            }}
          />
        ))}
        {[520, 660].map((d) => (
          <div
            key={d}
            style={{
              position: "absolute",
              left: 1200 - d / 2 + 80,
              top: 630 - d / 2 + 60,
              width: d,
              height: d,
              borderRadius: d,
              border: `2px solid ${C.arc}`,
            }}
          />
        ))}

        {/* Name and headline */}
        <div
          style={{
            position: "absolute",
            left: 80,
            top: 112,
            width: 470,
            display: "flex",
            flexDirection: "column",
          }}
        >
          <div style={{ fontFamily: "Plex Mono", fontSize: 20, letterSpacing: 3, color: C.muted }}>
            {person.location.toUpperCase()}
          </div>
          <div
            style={{
              marginTop: 16,
              fontFamily: "Space Grotesk",
              fontSize: 92,
              lineHeight: 0.98,
              letterSpacing: -2,
              display: "flex",
              flexDirection: "column",
            }}
          >
            {person.name.split(" ").map((word) => (
              <span key={word}>{word}</span>
            ))}
          </div>
          <div style={{ marginTop: 28, fontFamily: "Space Grotesk", fontSize: 34, lineHeight: 1.25 }}>{hero.headline}</div>
          <div style={{ marginTop: 36, display: "flex", alignItems: "center", gap: 14 }}>
            <div style={{ width: 90, height: 2, background: C.gold }} />
            <StarIcon size={22} style={{ color: C.gold }} />
            <div style={{ width: 90, height: 2, background: C.gold }} />
          </div>
        </div>

        {/* The hand */}
        {/* Drawn outer cards first, so the center card lies on top, as in a real hand. */}
        {cards
          .map((card, i) => ({ card, step: i - mid }))
          .sort((a, b) => Math.abs(b.step) - Math.abs(a.step))
          .map(({ card, step }) => {
          const rank = lensCards.findIndex((c) => c.id === card.id);
          return (
            <div
              key={card.id}
              style={{
                position: "absolute",
                left: 890 + step * 104 - CARD_W / 2,
                top: 196 + step * step * 14 - (step === 0 ? 24 : 0),
                transform: `rotate(${step * 7}deg)`,
                display: "flex",
              }}
            >
              <PlayingCard card={card} rank={rank} active={card.id === "joker"} />
            </div>
          );
        })}
      </div>
    ),
    {
      ...OG_SIZE,
      fonts: [
        { name: "Space Grotesk", data: display, weight: 700, style: "normal" },
        { name: "Plex Sans", data: sans, weight: 400, style: "normal" },
        { name: "Plex Mono", data: mono, weight: 500, style: "normal" },
      ],
    },
  );
}

function PlayingCard({ card, rank, active }: { card: Card; rank: number; active: boolean }) {
  const joker = card.id === "joker";
  const color = joker ? C.jokerGold : LENS[card.id];

  return (
    <div
      style={{
        width: CARD_W,
        height: 210,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        position: "relative",
        overflow: "hidden",
        borderRadius: 14,
        background: joker ? C.jokerFace : C.face,
        border: joker ? `4px solid ${C.jokerGold}` : `1.5px solid ${C.edge}`,
        boxShadow: active
          ? "0 0 36px rgba(176, 122, 30, 0.55), 0 18px 40px rgba(27, 36, 51, 0.25)"
          : "0 12px 26px rgba(27, 36, 51, 0.22)",
      }}
    >
      {joker ? (
        <>
          <StarIcon size={24} style={{ color: C.jokerGold, marginTop: 18 }} />
          <div style={{ marginTop: 4, fontFamily: "Space Grotesk", fontSize: 22, letterSpacing: 1 }}>
            {card.short.toUpperCase()}
          </div>
          <CardIcon id="joker" size={64} style={{ color: C.jokerGold, marginTop: 10 }} />
          <div style={{ marginTop: 10, width: 80, height: 1.5, background: C.jokerGold }} />
          {card.note && (
            <div style={{ marginTop: 8, width: "100%", fontSize: 12, color: C.ink, justifyContent: "center", whiteSpace: "nowrap", display: "flex" }}>
              {card.note}
            </div>
          )}
        </>
      ) : (
        <>
          <div style={{ width: "100%", height: 28, background: color }} />
          <div
            style={{
              marginTop: 16,
              fontFamily: "Space Grotesk",
              fontSize: 19,
              letterSpacing: 0.5,
              textAlign: "center",
            }}
          >
            {card.short.toUpperCase()}
          </div>
          <CardIcon id={card.id} size={62} style={{ color, marginTop: 14 }} />
          <div
            style={{
              position: "absolute",
              left: 12,
              bottom: 10,
              fontFamily: "Plex Mono",
              fontSize: 16,
              color,
            }}
          >
            {`${card.short[0]}${rank + 1}`}
          </div>
          <SuitIcon index={rank} size={18} style={{ position: "absolute", right: 12, bottom: 12, color }} />
        </>
      )}
    </div>
  );
}
