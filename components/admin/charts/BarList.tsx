import type { ReactNode } from "react";

/**
 * Ranked counts as thin horizontal bars (one hue: this is magnitude), each
 * with its name and number in text, so nothing depends on color.
 */
export function BarList({ items, empty = "No data yet.", total }: { items: { label: ReactNode; n: number; key: string }[]; empty?: string; total?: number }) {
  if (!items.length) return <p className="py-6 text-center text-sm text-muted">{empty}</p>;
  const max = Math.max(...items.map((i) => i.n));
  const sum = total ?? items.reduce((s, i) => s + i.n, 0);
  return (
    <ul role="list" className="admin-bars">
      {items.map((item) => (
        <li key={item.key} className="admin-bar-row">
          <div className="admin-bar-top">
            <span title={typeof item.label === "string" ? item.label : undefined}>{item.label}</span>
            <span>
              {item.n.toLocaleString("en-GB")}
              <span className="sr-only"> ({sum ? Math.round((item.n / sum) * 100) : 0}%)</span>
            </span>
          </div>
          <div className="admin-bar-track" aria-hidden="true">
            <div className="admin-bar-fill" style={{ width: `${(item.n / max) * 100}%` }} />
          </div>
        </li>
      ))}
    </ul>
  );
}
