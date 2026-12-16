import { Inbox as InboxIcon, Search } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { MessageActions } from "@/components/admin/MessageActions";
import { PageHeader } from "@/components/admin/PageHeader";
import { requireAdmin } from "@/lib/admin/auth";

export const metadata: Metadata = { title: "Inbox" };

const PER_PAGE = 20;
const FILTERS = [
  { key: "inbox", label: "Inbox" },
  { key: "unread", label: "Unread" },
  { key: "archived", label: "Archived" },
  { key: "all", label: "All" },
] as const;

type Search = { q?: string; filter?: string; page?: string; id?: string };

const dateTime = new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeStyle: "short", timeZone: "Africa/Tunis" });

export default async function InboxPage({ searchParams }: { searchParams: Promise<Search> }) {
  const sp = await searchParams;
  const { db } = await requireAdmin();
  const filter = FILTERS.some((f) => f.key === sp.filter) ? sp.filter! : "inbox";
  const page = Math.max(1, Number(sp.page) || 1);
  // Characters that would change the meaning of the search filter are dropped.
  const q = (sp.q ?? "").replace(/[,()*%\\]/g, " ").trim().slice(0, 100);

  let query = db.from("messages").select("id, created_at, name, email, body, status, locale", { count: "exact" });
  if (filter === "inbox") query = query.neq("status", "archived");
  if (filter === "unread") query = query.eq("status", "unread");
  if (filter === "archived") query = query.eq("status", "archived");
  if (q) query = query.or(`name.ilike.*${q}*,email.ilike.*${q}*,body.ilike.*${q}*`);
  const { data, count, error } = await query.order("created_at", { ascending: false }).range((page - 1) * PER_PAGE, page * PER_PAGE - 1);
  if (error) throw new Error(error.message);

  const open = sp.id ? (data?.find((m) => m.id === sp.id) ?? (await db.from("messages").select("*").eq("id", sp.id).maybeSingle()).data) : null;
  const pages = Math.max(1, Math.ceil((count ?? 0) / PER_PAGE));
  const href = (next: Partial<Search>) => {
    const params = new URLSearchParams();
    const merged = { q: sp.q, filter, page: String(page), ...next };
    Object.entries(merged).forEach(([k, v]) => v && !(k === "filter" && v === "inbox") && !(k === "page" && v === "1") && params.set(k, v));
    const s = params.toString();
    return `/admin/inbox${s ? `?${s}` : ""}`;
  };

  return (
    <>
      <PageHeader title="Inbox" description="Messages sent with the contact form on your site." />

      <div className="mb-4 flex flex-wrap items-center gap-3">
        <nav className="admin-segments" aria-label="Filter messages">
          {FILTERS.map((f) => (
            <Link key={f.key} href={href({ filter: f.key, page: "1", id: undefined })} aria-current={filter === f.key ? "true" : undefined}>
              {f.label}
            </Link>
          ))}
        </nav>
        <form role="search" className="admin-field ml-auto w-full max-w-xs" action="/admin/inbox">
          {filter !== "inbox" && <input type="hidden" name="filter" value={filter} />}
          <label className="relative">
            <span className="sr-only">Search messages</span>
            <Search size={16} className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-muted" aria-hidden="true" />
            <input type="search" name="q" defaultValue={sp.q} placeholder="Search name, email or text" className="pl-9" style={{ paddingLeft: "2.25rem" }} />
          </label>
        </form>
      </div>

      <div className="admin-grid lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
        <section className="admin-panel self-start" aria-label="Messages">
          {!data?.length ? (
            <div className="admin-empty">
              <InboxIcon aria-hidden="true" />
              <strong>{q ? "No message matches your search." : filter === "archived" ? "No archived messages." : "No messages yet."}</strong>
              <p>{q ? "Try other words." : "Messages from the contact form arrive here."}</p>
            </div>
          ) : (
            <ul role="list" className="admin-list">
              {data.map((m) => (
                <li key={m.id} className="admin-row" data-unread={m.status === "unread" || undefined} data-active={open?.id === m.id || undefined}>
                  <div className="admin-row-main">
                    <div className="flex items-baseline justify-between gap-3">
                      <p className="admin-row-title">
                        <Link href={href({ id: m.id })} aria-current={open?.id === m.id ? "true" : undefined}>
                          {m.name}
                          {m.status === "unread" && <span className="sr-only"> (unread)</span>}
                        </Link>
                      </p>
                      <time className="flex-none text-xs text-muted" dateTime={m.created_at}>
                        {dateTime.format(new Date(m.created_at))}
                      </time>
                    </div>
                    <p className="admin-row-sub">{m.body}</p>
                  </div>
                </li>
              ))}
            </ul>
          )}
          {pages > 1 && (
            <nav className="flex items-center justify-between gap-2 border-t border-line px-5 py-3 text-sm" aria-label="Pages">
              {page > 1 ? <Link className="admin-btn" data-size="sm" href={href({ page: String(page - 1) })}>Newer</Link> : <span />}
              <span className="text-muted">Page {page} of {pages}</span>
              {page < pages ? <Link className="admin-btn" data-size="sm" href={href({ page: String(page + 1) })}>Older</Link> : <span />}
            </nav>
          )}
        </section>

        <section className="admin-panel self-start" aria-label="Message">
          {open ? (
            <div className="admin-panel-body grid gap-4">
              <div>
                <h2 className="font-display text-xl font-bold">{open.name}</h2>
                <p className="text-sm">
                  <a className="underline underline-offset-2" href={`mailto:${open.email}`}>{open.email}</a>
                  <span className="text-muted"> · {dateTime.format(new Date(open.created_at))} · sent from the {open.locale === "fr" ? "French" : "English"} page</span>
                </p>
              </div>
              <MessageActions id={open.id} status={open.status} email={open.email} name={open.name} closeHref={href({ id: undefined })} />
              <p className="admin-message-body border-t border-line pt-4">{open.body}</p>
            </div>
          ) : (
            <div className="admin-empty">
              <InboxIcon aria-hidden="true" />
              <p>Pick a message to read it.</p>
            </div>
          )}
        </section>
      </div>
    </>
  );
}
