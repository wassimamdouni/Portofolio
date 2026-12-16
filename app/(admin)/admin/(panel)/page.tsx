import { ArrowRight, Eye, FolderOpen, Mail } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { AnalyticsPanels } from "@/components/admin/AnalyticsPanels";
import { AutoRefresh } from "@/components/admin/AutoRefresh";
import { StatTile } from "@/components/admin/charts/StatTile";
import { TrendChart } from "@/components/admin/charts/TrendChart";
import { PageHeader } from "@/components/admin/PageHeader";
import { RangePicker } from "@/components/admin/RangePicker";
import { getAnalytics, parseRange } from "@/lib/admin/analytics";
import { requireAdmin } from "@/lib/admin/auth";

export const metadata: Metadata = { title: "Overview" };

const time = new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeStyle: "short", timeZone: "Africa/Tunis" });
const CONTENT = [
  { table: "projects", label: "Projects", href: "/admin/content/projects" },
  { table: "experience", label: "Jobs", href: "/admin/content/experience" },
  { table: "skills", label: "Skills", href: "/admin/skills" },
  { table: "certifications", label: "Certifications", href: "/admin/education" },
] as const;

export default async function OverviewPage({ searchParams }: { searchParams: Promise<{ range?: string }> }) {
  const range = parseRange((await searchParams).range);
  const { db } = await requireAdmin();
  const [{ data, bucket, comparable }, unread, messages, events, projects, ...counts] = await Promise.all([
    getAnalytics(db, range),
    db.from("messages").select("id", { count: "exact", head: true }).eq("status", "unread"),
    db.from("messages").select("id, name, body, created_at, status").neq("status", "archived").order("created_at", { ascending: false }).limit(5),
    db.from("events").select("id, type, path, project_id, device, country, created_at").order("created_at", { ascending: false }).limit(8),
    db.from("projects").select("id, title, published"),
    ...CONTENT.map((c) => db.from(c.table).select("id", { count: "exact", head: true })),
  ]);
  const titles = Object.fromEntries((projects.data ?? []).map((p) => [p.id, p.title]));
  const published = (projects.data ?? []).filter((p) => p.published).length;
  const prev = comparable ? data.previous : undefined;

  return (
    <>
      <AutoRefresh />
      <PageHeader title="Overview" description="Your portfolio at a glance." actions={<RangePicker current={range} base="/admin" />} />

      <div className="admin-grid admin-grid-4 mb-4">
        <StatTile label="Page views" value={data.totals.views} previous={prev?.views} />
        <StatTile label="Unique visitors" value={data.totals.visitors} previous={prev?.visitors} note="Counted once per day" />
        <StatTile label="Messages received" value={data.totals.messages} note={`${unread.count ?? 0} unread`} />
        <StatTile label="Projects on the site" value={published} note={`${(projects.data ?? []).length - published} hidden`} />
      </div>

      <div className="admin-grid mb-4 lg:grid-cols-3">
        <section className="admin-panel lg:col-span-2">
          <div className="admin-panel-head">
            <h2>Visitor activity</h2>
            <Link href={range === "30d" ? "/admin/analytics" : `/admin/analytics?range=${range}`} className="admin-btn" data-size="sm" data-variant="ghost">
              Full analytics <ArrowRight size={14} aria-hidden="true" />
            </Link>
          </div>
          <div className="admin-panel-body">
            <TrendChart points={data.series} bucket={bucket} />
          </div>
        </section>

        <section className="admin-panel">
          <div className="admin-panel-head">
            <h2>Latest messages</h2>
            <Link href="/admin/inbox" className="admin-btn" data-size="sm" data-variant="ghost">
              Inbox <ArrowRight size={14} aria-hidden="true" />
            </Link>
          </div>
          {messages.data?.length ? (
            <ul role="list" className="admin-list mt-3">
              {messages.data.map((m) => (
                <li key={m.id} className="admin-row" data-unread={m.status === "unread" || undefined}>
                  <div className="admin-row-main">
                    <p className="admin-row-title">
                      <Link href={`/admin/inbox?id=${m.id}`}>{m.name}</Link>
                    </p>
                    <p className="admin-row-sub">{m.body}</p>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <div className="admin-empty">
              <Mail aria-hidden="true" />
              <p>No messages yet. They arrive here from the contact form.</p>
            </div>
          )}
        </section>
      </div>

      <div className="mb-4">
        <AnalyticsPanels data={data} projectTitles={titles} only="overview" />
      </div>

      <div className="admin-grid admin-grid-2">
        <section className="admin-panel">
          <div className="admin-panel-head">
            <h2>Recent activity</h2>
            <p>Latest events on the site</p>
          </div>
          {events.data?.length ? (
            <ul role="list" className="admin-list mt-3">
              {events.data.map((e) => (
                <li key={e.id} className="admin-row">
                  {e.type === "project_open" ? <FolderOpen size={16} className="flex-none text-muted" aria-hidden="true" /> : e.type === "contact" ? <Mail size={16} className="flex-none text-muted" aria-hidden="true" /> : <Eye size={16} className="flex-none text-muted" aria-hidden="true" />}
                  <div className="admin-row-main">
                    <p className="text-sm">
                      {e.type === "project_open" ? <>Opened <strong>{titles[e.project_id ?? ""] ?? e.project_id}</strong></> : e.type === "contact" ? "Sent a message" : <>Viewed <strong>{e.path}</strong></>}
                    </p>
                    <p className="admin-row-sub">
                      {[e.device, e.country].filter(Boolean).join(" · ")}
                    </p>
                  </div>
                  <time className="flex-none text-xs text-muted" dateTime={e.created_at}>{time.format(new Date(e.created_at))}</time>
                </li>
              ))}
            </ul>
          ) : (
            <p className="admin-empty">No visits recorded yet. Visits start counting once this version is live.</p>
          )}
        </section>

        <section className="admin-panel">
          <div className="admin-panel-head">
            <h2>Content</h2>
            <p>What the site shows</p>
          </div>
          <ul role="list" className="admin-grid admin-grid-2 admin-panel-body">
            {CONTENT.map((c, i) => (
              <li key={c.table}>
                <Link href={c.href} className="admin-panel block p-4 hover:border-ink/40">
                  <span className="admin-stat-label">{c.label}</span>
                  <span className="admin-stat-value block">{counts[i].count ?? 0}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  );
}
