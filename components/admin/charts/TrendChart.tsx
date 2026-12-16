"use client";

import { useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";

export interface Point { t: string; views: number; visitors: number }

const HEIGHT = 240;
const PAD = { top: 12, right: 12, bottom: 28, left: 40 };

/** Clean axis steps: 1, 2, 5 × 10^n. */
function niceMax(max: number): { top: number; step: number } {
  if (max <= 4) return { top: 4, step: 1 };
  const raw = max / 4;
  const mag = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 5, 10].map((m) => m * mag).find((s) => s >= raw)!;
  return { top: Math.ceil(max / step) * step, step };
}

function label(t: string, bucket: string, long = false): string {
  const d = new Date(`${t}:00Z`);
  if (bucket === "hour") return `${t.slice(11, 13)}:00`;
  const opts: Intl.DateTimeFormatOptions =
    bucket === "month" ? { month: "short", year: "numeric", timeZone: "UTC" } : { day: "numeric", month: "short", timeZone: "UTC" };
  if (long && bucket === "week") return `Week of ${d.toLocaleDateString("en-GB", opts)}`;
  return d.toLocaleDateString("en-GB", opts);
}

/**
 * Page views (red, with a light wash) and visitors (teal) over time, on one
 * axis. Hover or arrow keys move a crosshair with a readout of both values;
 * the same numbers are in the table below the chart.
 */
export function TrendChart({ points, bucket }: { points: Point[]; bucket: string }) {
  const box = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(640);
  const [active, setActive] = useState<number | null>(null);

  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => setWidth(Math.max(280, entry.contentRect.width)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const { top, step } = niceMax(Math.max(0, ...points.map((p) => p.views)));
  const plotW = width - PAD.left - PAD.right;
  const plotH = HEIGHT - PAD.top - PAD.bottom;
  const x = (i: number) => PAD.left + (points.length <= 1 ? plotW / 2 : (i / (points.length - 1)) * plotW);
  const y = (v: number) => PAD.top + plotH - (v / top) * plotH;

  const paths = useMemo(() => {
    const line = (key: "views" | "visitors") => points.map((p, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(p[key]).toFixed(1)}`).join("");
    const views = line("views");
    const area = points.length ? `${views}L${x(points.length - 1).toFixed(1)},${y(0)}L${x(0).toFixed(1)},${y(0)}Z` : "";
    return { views, visitors: line("visitors"), area };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [points, width, top]);

  const ticks = Array.from({ length: Math.round(top / step) + 1 }, (_, i) => i * step);
  const every = Math.max(1, Math.ceil(points.length / Math.max(2, Math.floor(plotW / 70))));
  const total = points.reduce((s, p) => s + p.views, 0);

  function onMove(e: PointerEvent<SVGSVGElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = e.clientX - rect.left - PAD.left;
    const i = points.length <= 1 ? 0 : Math.round((px / plotW) * (points.length - 1));
    setActive(Math.min(points.length - 1, Math.max(0, i)));
  }
  function onKey(e: KeyboardEvent<SVGSVGElement>) {
    if (!points.length) return;
    if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
      e.preventDefault();
      setActive((a) => {
        const cur = a ?? (e.key === "ArrowRight" ? -1 : points.length);
        return Math.min(points.length - 1, Math.max(0, cur + (e.key === "ArrowRight" ? 1 : -1)));
      });
    }
    if (e.key === "Escape") setActive(null);
  }

  const p = active !== null ? points[active] : null;
  const tipLeft = active !== null ? Math.min(Math.max(x(active) + 12, 0), width - 170) : 0;

  return (
    <div className="grid gap-3">
      <div className="admin-legend" aria-hidden="true">
        <span><i className="admin-key" style={{ background: "var(--chart-views)" }} /> Page views</span>
        <span><i className="admin-key" style={{ background: "var(--chart-visitors)" }} /> Visitors</span>
      </div>
      <div ref={box} className="admin-chart">
        {total === 0 && (
          <p className="absolute inset-0 grid place-items-center text-sm text-muted">No visits in this period yet.</p>
        )}
        <svg
          width={width}
          height={HEIGHT}
          role="img"
          aria-label={`Page views and visitors over time. ${total} page views in total. Use the left and right arrow keys to read each point; the table below has every value.`}
          tabIndex={0}
          onPointerMove={onMove}
          onPointerLeave={() => setActive(null)}
          onKeyDown={onKey}
          onBlur={() => setActive(null)}
        >
          {ticks.map((t) => (
            <g key={t}>
              <line className="grid" x1={PAD.left} x2={width - PAD.right} y1={y(t)} y2={y(t)} />
              <text className="tick" x={PAD.left - 8} y={y(t)} dy="0.32em" textAnchor="end">
                {t >= 10_000 ? `${Math.round(t / 1000)}K` : t.toLocaleString("en-GB")}
              </text>
            </g>
          ))}
          {points.map((pt, i) =>
            i % every === 0 ? (
              <text key={pt.t} className="tick" x={x(i)} y={HEIGHT - 8} textAnchor="middle">
                {label(pt.t, bucket)}
              </text>
            ) : null,
          )}
          <path className="area" d={paths.area} />
          <path className="visitors" d={paths.visitors} fill="none" strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
          <path className="views" d={paths.views} fill="none" strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
          {active !== null && p && (
            <g>
              <line className="cross" x1={x(active)} x2={x(active)} y1={PAD.top} y2={PAD.top + plotH} />
              <circle className="dot" cx={x(active)} cy={y(p.visitors)} r={4.5} fill="var(--chart-visitors)" />
              <circle className="dot" cx={x(active)} cy={y(p.views)} r={4.5} fill="var(--chart-views)" />
            </g>
          )}
        </svg>
        {p && (
          <div className="admin-tip" style={{ left: tipLeft, top: 8 }} aria-live="polite">
            <p className="mb-1 text-muted">{label(p.t, bucket, true)}</p>
            <p className="admin-tip-row"><i className="admin-key" style={{ background: "var(--chart-views)" }} /><strong>{p.views}</strong> page views</p>
            <p className="admin-tip-row"><i className="admin-key" style={{ background: "var(--chart-visitors)" }} /><strong>{p.visitors}</strong> visitors</p>
          </div>
        )}
      </div>
      <details className="admin-details">
        <summary>Show as a table</summary>
        <div className="mt-2 max-h-64 overflow-y-auto">
          <table className="admin-table">
            <thead>
              <tr><th scope="col">{bucket === "hour" ? "Hour" : "Date"}</th><th scope="col">Page views</th><th scope="col">Visitors</th></tr>
            </thead>
            <tbody>
              {points.map((pt) => (
                <tr key={pt.t}><td>{label(pt.t, bucket, true)}</td><td>{pt.views}</td><td>{pt.visitors}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </div>
  );
}
