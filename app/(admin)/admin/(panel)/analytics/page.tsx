import type { Metadata } from "next";
import { AnalyticsPanels } from "@/components/admin/AnalyticsPanels";
import { AutoRefresh } from "@/components/admin/AutoRefresh";
import { StatTile } from "@/components/admin/charts/StatTile";
import { TrendChart } from "@/components/admin/charts/TrendChart";
import { PageHeader } from "@/components/admin/PageHeader";
import { RangePicker } from "@/components/admin/RangePicker";
import { getAnalytics, parseRange } from "@/lib/admin/analytics";
import { requireAdmin } from "@/lib/admin/auth";

export const metadata: Metadata = { title: "Analytics" };

const pct = (n: number) => `${n.toLocaleString("en-GB", { maximumFractionDigits: 1 })}%`;

export default async function AnalyticsPage({ searchParams }: { searchParams: Promise<{ range?: string }> }) {
  const range = parseRange((await searchParams).range);
  const { db } = await requireAdmin();
  const [{ data, bucket, comparable }, projects] = await Promise.all([
    getAnalytics(db, range),
    db.from("projects").select("id, title"),
  ]);
  const titles = Object.fromEntries((projects.data ?? []).map((p) => [p.id, p.title]));
  const prev = comparable ? data.previous : undefined;
  const rate = data.totals.visitors ? (data.totals.contacts / data.totals.visitors) * 100 : 0;
  const prevRate = prev && prev.visitors ? (prev.contacts / prev.visitors) * 100 : prev ? 0 : undefined;

  return (
    <>
      <AutoRefresh />
      <PageHeader
        title="Analytics"
        description="How people use your portfolio. No cookies and no IP addresses: a visitor is counted once per day."
        actions={<RangePicker current={range} base="/admin/analytics" />}
      />
      <div className="admin-grid admin-grid-4 mb-4">
        <StatTile label="Page views" value={data.totals.views} previous={prev?.views} />
        <StatTile label="Unique visitors" value={data.totals.visitors} previous={prev?.visitors} note="Counted once per day" />
        <StatTile label="Projects opened" value={data.totals.project_opens} previous={prev?.project_opens} />
        <StatTile label="Contact conversion" value={rate} previous={prevRate} format={pct} note={`${data.totals.contacts} messages sent`} />
      </div>
      <section className="admin-panel mb-4">
        <div className="admin-panel-head">
          <h2>Visitors over time</h2>
          <p>Tunis time · updates every minute</p>
        </div>
        <div className="admin-panel-body">
          <TrendChart points={data.series} bucket={bucket} />
        </div>
      </section>
      <AnalyticsPanels data={data} projectTitles={titles} />
    </>
  );
}
