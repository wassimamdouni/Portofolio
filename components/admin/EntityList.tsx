"use client";

import { ArrowDown, ArrowUp, Eye, EyeOff, Pencil, Plus, Trash2 } from "lucide-react";
import Link from "next/link";
import { useTransition, type ReactNode } from "react";
import { deleteEntity, moveEntity, setPublished, type SaveState } from "@/lib/admin/content-actions";
import { CARD_NAMES } from "@/lib/admin/entities";
import { ConfirmButton } from "./Confirm";
import { useToast } from "./Toaster";

export interface ListRow {
  id: string;
  title: string;
  detail?: string;
  published?: boolean;
  cards?: string[];
  /** Rows with the same group are listed under one heading (skills). */
  group?: string;
}

const LENS_VAR: Record<string, string> = {
  "data-ai": "var(--lens-data-ai)",
  mobile: "var(--lens-mobile)",
  iot: "var(--lens-iot)",
  web: "var(--lens-web)",
  joker: "var(--card-gold)",
};

/** A content list with reorder, publish and delete. Rows arrive in site order. */
export function EntityList({
  entity,
  rows,
  singular,
  canCreate,
  canDelete,
  hasPublished,
  title,
  description,
  empty,
}: {
  entity: string;
  rows: ListRow[];
  singular: string;
  canCreate: boolean;
  canDelete: boolean;
  hasPublished: boolean;
  title?: string;
  description?: string;
  empty?: ReactNode;
}) {
  const toast = useToast();
  const [pending, start] = useTransition();

  const run = (job: () => Promise<SaveState>) =>
    start(async () => {
      const result = await job();
      if (result.message) toast(result.message, result.ok ? "ok" : "error");
      if (result.problems) result.problems.slice(0, 3).forEach((p) => toast(p, "error"));
    });

  const groups = [...new Set(rows.map((r) => r.group ?? ""))];

  return (
    <section className="admin-panel" aria-busy={pending || undefined}>
      {(title || canCreate) && (
        <div className="admin-panel-head" data-gap>
          <div>
            {title && <h2>{title}</h2>}
            {description && <p>{description}</p>}
          </div>
          {canCreate && (
            <Link href={`/admin/content/${entity}/new`} className="admin-btn" data-size="sm" data-variant="primary">
              <Plus size={16} aria-hidden="true" /> Add {singular}
            </Link>
          )}
        </div>
      )}
      {rows.length === 0 ? (
        <div className="admin-empty border-t border-line">{empty ?? <p>Nothing here yet.</p>}</div>
      ) : (
        groups.map((group) => {
          const list = rows.filter((r) => (r.group ?? "") === group);
          return (
            <div key={group || "all"}>
              {group && <p className="admin-subhead">{group}</p>}
              <ul role="list" className="admin-list border-t border-line">
                {list.map((row, i) => (
                  <li key={row.id} className="admin-row">
                    <div className="flex flex-col">
                      <button type="button" className="admin-icon-btn" disabled={pending || i === 0} onClick={() => run(() => moveEntity(entity, row.id, "up"))} aria-label={`Move “${row.title}” up`}>
                        <ArrowUp aria-hidden="true" />
                      </button>
                      <button type="button" className="admin-icon-btn" disabled={pending || i === list.length - 1} onClick={() => run(() => moveEntity(entity, row.id, "down"))} aria-label={`Move “${row.title}” down`}>
                        <ArrowDown aria-hidden="true" />
                      </button>
                    </div>
                    <div className="admin-row-main">
                      <p className="admin-row-title">
                        <Link href={`/admin/content/${entity}/${encodeURIComponent(row.id)}`}>{row.title}</Link>
                      </p>
                      <div className="mt-0.5 flex flex-wrap items-center gap-2">
                        {hasPublished && (
                          <span className="admin-pill" data-tone={row.published ? "live" : "hidden"}>
                            <span className="admin-dot" aria-hidden="true" />
                            {row.published ? "On the site" : "Hidden"}
                          </span>
                        )}
                        {row.cards?.map((c) => (
                          <span key={c} className="admin-pill">
                            <span className="admin-lens" style={{ background: LENS_VAR[c] }} aria-hidden="true" />
                            {CARD_NAMES[c] ?? c}
                          </span>
                        ))}
                        {row.detail && <span className="admin-row-sub">{row.detail}</span>}
                      </div>
                    </div>
                    <div className="admin-row-actions">
                      {hasPublished && (
                        <button
                          type="button"
                          className="admin-icon-btn"
                          disabled={pending}
                          onClick={() => run(() => setPublished(entity, row.id, !row.published))}
                          aria-label={row.published ? `Hide “${row.title}” from the site` : `Publish “${row.title}”`}
                          title={row.published ? "Hide from the site" : "Publish"}
                        >
                          {row.published ? <EyeOff aria-hidden="true" /> : <Eye aria-hidden="true" />}
                        </button>
                      )}
                      <Link href={`/admin/content/${entity}/${encodeURIComponent(row.id)}`} className="admin-icon-btn" aria-label={`Edit “${row.title}”`} title="Edit">
                        <Pencil aria-hidden="true" />
                      </Link>
                      {canDelete && (
                        <ConfirmButton
                          label={`Delete “${row.title}”`}
                          title={`Delete this ${singular}?`}
                          text={<>“{row.title}” will be removed from the site. This cannot be undone.</>}
                          disabled={pending}
                          onConfirm={() => run(() => deleteEntity(entity, row.id))}
                        >
                          <Trash2 aria-hidden="true" />
                        </ConfirmButton>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          );
        })
      )}
    </section>
  );
}
