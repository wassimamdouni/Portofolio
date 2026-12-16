// Date ranges and the analytics() call for the dashboard.
import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";

export const RANGES = [
  { key: "today", label: "Today" },
  { key: "7d", label: "7 days" },
  { key: "30d", label: "30 days" },
  { key: "90d", label: "90 days" },
  { key: "all", label: "All time" },
] as const;
export type RangeKey = (typeof RANGES)[number]["key"];

export interface Count { name: string; n: number }
export interface Analytics {
  totals: { views: number; visitors: number; project_opens: number; contacts: number; messages: number };
  previous: { views: number; visitors: number; project_opens: number; contacts: number };
  series: { t: string; views: number; visitors: number }[];
  pages: Count[];
  referrers: Count[];
  devices: Count[];
  browsers: Count[];
  os: Count[];
  countries: Count[];
  locales: Count[];
  lenses: Count[];
  projects: Count[];
}

const DAY = 86_400_000;
// Tunisia is UTC+1 all year (no daylight saving time).
const TUNIS_OFFSET = 60 * 60 * 1000;

export function parseRange(value: string | undefined): RangeKey {
  return RANGES.some((r) => r.key === value) ? (value as RangeKey) : "30d";
}

export async function getAnalytics(db: SupabaseClient, range: RangeKey) {
  const now = Date.now();
  let from: number;
  let bucket: "hour" | "day" | "week" | "month" = "day";
  if (range === "today") {
    from = Math.floor((now + TUNIS_OFFSET) / DAY) * DAY - TUNIS_OFFSET;
    bucket = "hour";
  } else if (range === "all") {
    const { data } = await db.from("events").select("created_at").order("created_at").limit(1).maybeSingle();
    from = data ? new Date(data.created_at).getTime() : now - 7 * DAY;
    from = Math.min(from, now - 7 * DAY);
    const days = (now - from) / DAY;
    bucket = days > 400 ? "month" : days > 120 ? "week" : "day";
  } else {
    const days = Number.parseInt(range, 10);
    // Whole days in Tunis time, today included.
    from = Math.floor((now + TUNIS_OFFSET) / DAY) * DAY - TUNIS_OFFSET - (days - 1) * DAY;
  }
  const { data, error } = await db.rpc("analytics", {
    p_from: new Date(from).toISOString(),
    p_to: new Date(now + 1000).toISOString(),
    p_bucket: bucket,
  });
  if (error) throw new Error(`Could not load analytics: ${error.message}`);
  return { data: data as Analytics, bucket, comparable: range !== "all" };
}
