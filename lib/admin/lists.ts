// Content rows shaped for the admin lists (components/admin/EntityList.tsx).
import "server-only";
import type { Row } from "@/lib/content-source";
import type { ListRow } from "@/components/admin/EntityList";
import type { EntitySpec } from "./entities";

const byPosition = (a: Row, b: Row) => (a.position as number) - (b.position as number);

export function listRows(spec: EntitySpec, rows: Row[], groups?: Row[]): ListRow[] {
  const groupName = new Map((groups ?? []).map((g) => [g.id as string, g.name as string]));
  const groupOrder = new Map((groups ?? []).map((g) => [g.id as string, g.position as number]));
  return [...rows]
    .sort((a, b) =>
      spec.scope
        ? (groupOrder.get(a[spec.scope] as string) ?? 0) - (groupOrder.get(b[spec.scope] as string) ?? 0) || byPosition(a, b)
        : byPosition(a, b),
    )
    .map((r) => ({
      id: String(r.id),
      title: String(r[spec.nameField] ?? "(no name)"),
      detail: spec.detailField && r[spec.detailField] ? String(r[spec.detailField]) : undefined,
      published: spec.hasPublished ? Boolean(r.published) : undefined,
      cards: Array.isArray(r.cards) ? (r.cards as string[]) : undefined,
      group: spec.scope ? groupName.get(r[spec.scope] as string) ?? "No group" : undefined,
    }));
}
