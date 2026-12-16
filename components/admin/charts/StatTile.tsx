/** One number with its change against the previous period of the same length. */
export function StatTile({ label, value, previous, format = (n) => n.toLocaleString("en-GB"), note }: {
  label: string;
  value: number;
  previous?: number;
  format?: (n: number) => string;
  note?: string;
}) {
  let delta: { dir: "up" | "down" | "flat"; text: string } | null = null;
  if (previous !== undefined) {
    if (previous === 0) delta = value > 0 ? { dir: "up", text: "new" } : { dir: "flat", text: "no change" };
    else {
      const pct = Math.round(((value - previous) / previous) * 100);
      delta = { dir: pct > 0 ? "up" : pct < 0 ? "down" : "flat", text: `${pct > 0 ? "+" : ""}${pct}%` };
    }
  }
  return (
    <div className="admin-panel admin-stat">
      <p className="admin-stat-label">{label}</p>
      <p className="admin-stat-value">{format(value)}</p>
      {delta ? (
        <p className="admin-stat-delta" data-dir={delta.dir}>
          <span className="admin-delta-num">{delta.text}</span> vs the previous period
        </p>
      ) : note ? (
        <p className="admin-stat-delta">{note}</p>
      ) : null}
    </div>
  );
}
