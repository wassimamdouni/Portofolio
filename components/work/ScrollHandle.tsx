import { useId } from "react";
import { LensSymbolShape } from "../hero/CardIcon";

// A futuristic scroll handle, drawn in SVG (style of the reference image):
// domed gold top with stacked rings, dark glass body wrapped by gold spiral
// bands and light strips, a shield emblem with the active lens symbol, and a
// pointed gold tip. Top, emblem and tip keep their shape; the two body
// glass segments at the ends stretch to fill the scroll height (preserveAspectRatio="none").
// The lights, glass and emblem follow the active lens through CSS variables
// set on .holo-scroll (--holo-light, --holo-light-soft, --holo-glass-*).
// Decorative only. Each handle gets its own gradient ids (useId): SVG
// gradients inside a closed (display: none) dialog cannot be shared.

const GOLD_STOPS: [string, string][] = [
  ["0", "#5c3d0c"],
  ["0.22", "#b9862a"],
  ["0.42", "#fff0c2"],
  ["0.58", "#e0b04a"],
  ["0.8", "#8a5f18"],
  ["1", "#4a300a"],
];
const GLASS_STOPS: [string, string][] = [
  ["0", "var(--holo-glass-dark)"],
  ["0.3", "var(--holo-glass-mid)"],
  ["0.46", "var(--holo-glass-shine)"],
  ["0.56", "var(--holo-glass-mid)"],
  ["1", "var(--holo-glass-dark)"],
];
const LIGHT = { fill: "var(--holo-light)" };
const DEEP = { fill: "var(--holo-glass-deep)" };

function Defs({ id }: { id: string }) {
  return (
    <defs>
      <linearGradient id={`${id}-gold`} x1="0" x2="1" y1="0" y2="0">
        {GOLD_STOPS.map(([o, c]) => (
          <stop key={o} offset={o} stopColor={c} />
        ))}
      </linearGradient>
      <linearGradient id={`${id}-glass`} x1="0" x2="1" y1="0" y2="0">
        {GLASS_STOPS.map(([o, c]) => (
          <stop key={o} offset={o} style={{ stopColor: c }} />
        ))}
      </linearGradient>
      <filter id={`${id}-glow`} x="-50%" y="-50%" width="200%" height="200%">
        <feGaussianBlur stdDeviation="2.2" result="blur" />
        <feMerge>
          <feMergeNode in="blur" />
          <feMergeNode in="blur" />
          <feMergeNode in="SourceGraphic" />
        </feMerge>
      </filter>
    </defs>
  );
}

/** A glowing ring band across the handle, in the lens light. */
function CyanRing({ id, x, y, w, h }: { id: string; x: number; y: number; w: number; h: number }) {
  return (
    <g filter={`url(#${id}-glow)`}>
      <rect x={x} y={y} width={w} height={h} rx={h / 2} style={LIGHT} />
      <rect x={x + 3} y={y + h * 0.3} width={w - 6} height={h * 0.25} rx={1} style={{ fill: "var(--holo-light-soft)" }} />
    </g>
  );
}

/** A gold ring band with a light rim at the top. */
function GoldRing({ id, x, y, w, h }: { id: string; x: number; y: number; w: number; h: number }) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={2} fill={`url(#${id}-gold)`} />
      <rect x={x} y={y} width={w} height={1.2} fill="#fff6d8" opacity="0.7" />
      <rect x={x} y={y + h - 1.2} width={w} height={1.2} fill="#000" opacity="0.35" />
    </g>
  );
}

function Glass({ id, x, y, w, h }: { id: string; x: number; y: number; w: number; h: number }) {
  return <rect x={x} y={y} width={w} height={h} fill={`url(#${id}-glass)`} />;
}

function Top({ id }: { id: string }) {
  return (
    <svg viewBox="0 0 64 100" className="holo-handle-top">
      <Defs id={id} />
      {/* Finial: a small gold knob on a dome. */}
      <rect x="24" y="0" width="16" height="7" rx="3" fill={`url(#${id}-gold)`} />
      <path d="M10 22 C10 10 20 6 32 6 C44 6 54 10 54 22 Z" fill={`url(#${id}-gold)`} />
      <path d="M18 16 C22 11 27 9.5 32 9.5" stroke="#fff6d8" strokeWidth="1.5" fill="none" opacity="0.8" />
      <GoldRing id={id} x={6} y={21} w={52} h={7} />
      <CyanRing id={id} x={9} y={29} w={46} h={5} />
      <Glass id={id} x={11} y={35} w={42} h={14} />
      <rect x="31" y="37" width="2" height="10" style={LIGHT} filter={`url(#${id}-glow)`} />
      <GoldRing id={id} x={3} y={49} w={58} h={9} />
      <Glass id={id} x={8} y={58} w={48} h={16} />
      {[16, 26, 38, 48].map((x) => (
        <rect key={x} x={x} y="63" width="2" height="6" rx="1" style={LIGHT} opacity="0.85" />
      ))}
      <GoldRing id={id} x={5} y={74} w={54} h={7} />
      <CyanRing id={id} x={8} y={82} w={48} h={5} />
      <Glass id={id} x={10} y={88} w={44} h={12} />
    </svg>
  );
}

/** Stretching body segment: dark glass with two light strips and gold edges. */
function Body({ id }: { id: string }) {
  return (
    <svg viewBox="0 0 64 100" preserveAspectRatio="none" className="holo-handle-body">
      <Defs id={id} />
      <BodyGlass id={id} h={100} />
    </svg>
  );
}

function BodyGlass({ id, h }: { id: string; h: number }) {
  return (
    <>
      <Glass id={id} x={10} y={0} w={44} h={h} />
      <rect x="10" y="0" width="1.2" height={h} fill="#e0b04a" opacity="0.8" />
      <rect x="52.8" y="0" width="1.2" height={h} fill="#e0b04a" opacity="0.8" />
      <g filter={`url(#${id}-glow)`}>
        <line x1="19" x2="19" y1="0" y2={h} style={{ stroke: "var(--holo-light)" }} strokeWidth="2" vectorEffect="non-scaling-stroke" />
        <line x1="45" x2="45" y1="0" y2={h} style={{ stroke: "var(--holo-light)" }} strokeWidth="2" vectorEffect="non-scaling-stroke" />
      </g>
    </>
  );
}

/** A wide gold band spiraling around the glass, next to the emblem. Keeps its shape. */
function Wrap({ id, flip = false }: { id: string; flip?: boolean }) {
  const band = "M10 4 C30 6 34 76 54 86 L54 106 C32 96 28 26 10 24 Z";
  const edge = "M10 4 C30 6 34 76 54 86";
  return (
    <svg viewBox="0 0 64 110" className="holo-handle-wrap">
      <Defs id={id} />
      <BodyGlass id={id} h={110} />
      <g transform={flip ? "translate(64 110) rotate(180)" : undefined}>
        <path d={band} fill={`url(#${id}-gold)`} />
        <path d={band} stroke="#3a2507" strokeWidth="1" fill="none" opacity="0.6" />
        <path d={edge} stroke="#fff6d8" strokeWidth="1.4" fill="none" opacity="0.8" />
        {/* Small circuit dots on the band */}
        {[[22, 22], [32, 50], [42, 76]].map(([x, y]) => (
          <circle key={x} cx={x} cy={y + 10} r="1.6" style={LIGHT} filter={`url(#${id}-glow)`} />
        ))}
      </g>
    </svg>
  );
}

/** Shield emblem with the glowing lens symbol (suit, or the Joker crown), and two side clamps. */
function Emblem({ id, suit }: { id: string; suit?: number }) {
  return (
    <svg viewBox="0 0 64 104" className="holo-handle-emblem">
      <Defs id={id} />
      <Glass id={id} x={10} y={0} w={44} h={104} />
      {/* Side clamps */}
      <rect x="1" y="30" width="10" height="44" rx="2" style={DEEP} stroke={`url(#${id}-gold)`} strokeWidth="2" />
      <rect x="53" y="30" width="10" height="44" rx="2" style={DEEP} stroke={`url(#${id}-gold)`} strokeWidth="2" />
      <rect x="5" y="40" width="2" height="24" rx="1" style={LIGHT} filter={`url(#${id}-glow)`} />
      <rect x="57" y="40" width="2" height="24" rx="1" style={LIGHT} filter={`url(#${id}-glow)`} />
      {/* Shield */}
      <path d="M32 4 L53 16 V88 L32 100 L11 88 V16 Z" style={DEEP} stroke={`url(#${id}-gold)`} strokeWidth="3.5" />
      <path d="M32 10 L48 19.5 V84.5 L32 94 L16 84.5 V19.5 Z" fill="none" style={{ stroke: "var(--holo-light)" }} strokeWidth="0.8" opacity="0.6" />
      {/* The active lens symbol, glowing in the lens light, over a thin rule. */}
      <g filter={`url(#${id}-glow)`} style={{ fill: "var(--holo-light)", stroke: "var(--holo-light)" }} strokeLinecap="round">
        <g transform="translate(16 32) scale(1.3333)" stroke="none">
          <LensSymbolShape suit={suit} />
        </g>
        <path d="M22 76 H42" fill="none" strokeWidth="1.5" />
      </g>
    </svg>
  );
}

function Tip({ id }: { id: string }) {
  return (
    <svg viewBox="0 0 64 124" className="holo-handle-tip">
      <Defs id={id} />
      <Glass id={id} x={10} y={0} w={44} h={10} />
      <CyanRing id={id} x={8} y={8} w={48} h={5} />
      <GoldRing id={id} x={5} y={14} w={54} h={8} />
      <Glass id={id} x={9} y={22} w={46} h={12} />
      <GoldRing id={id} x={2} y={34} w={60} h={12} />
      <GoldRing id={id} x={7} y={47} w={50} h={7} />
      <CyanRing id={id} x={10} y={55} w={44} h={6} />
      <GoldRing id={id} x={12} y={62} w={40} h={8} />
      <Glass id={id} x={16} y={70} w={32} h={10} />
      <CyanRing id={id} x={17} y={80} w={30} h={4} />
      {/* Pointed tip */}
      <path d="M16 85 H48 L35 120 Q32 124 29 120 Z" fill={`url(#${id}-gold)`} />
      <path d="M24 88 L31 116" stroke="#fff6d8" strokeWidth="1.2" opacity="0.7" />
    </svg>
  );
}

export function ScrollHandle({ suit }: { suit?: number }) {
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return (
    <div className="holo-handle" aria-hidden="true">
      <Top id={`${id}t`} />
      <Body id={`${id}a`} />
      <Wrap id={`${id}w`} />
      <Emblem id={`${id}e`} suit={suit} />
      <Wrap id={`${id}x`} flip />
      <Body id={`${id}b`} />
      <Tip id={`${id}p`} />
    </div>
  );
}
