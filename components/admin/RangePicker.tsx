import Link from "next/link";
import { RANGES, type RangeKey } from "@/lib/admin/analytics";

/** Date range as links (works without JavaScript, shareable). */
export function RangePicker({ current, base }: { current: RangeKey; base: string }) {
  return (
    <nav className="admin-segments" aria-label="Date range">
      {RANGES.map((r) => (
        <Link key={r.key} href={r.key === "30d" ? base : `${base}?range=${r.key}`} aria-current={current === r.key ? "true" : undefined} scroll={false}>
          {r.label}
        </Link>
      ))}
    </nav>
  );
}
