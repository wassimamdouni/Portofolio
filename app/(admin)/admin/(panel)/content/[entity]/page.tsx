import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { EntityList } from "@/components/admin/EntityList";
import { PageHeader } from "@/components/admin/PageHeader";
import { requireAdmin } from "@/lib/admin/auth";
import { entitySpec } from "@/lib/admin/entities";
import { listRows } from "@/lib/admin/lists";

type Props = { params: Promise<{ entity: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: entitySpec((await params).entity)?.title ?? "Content" };
}

export default async function ContentListPage({ params }: Props) {
  const { entity } = await params;
  const spec = entitySpec(entity);
  if (!spec) notFound();
  const { db } = await requireAdmin();
  const { data, error } = await db.from(spec.table).select("*").order("position");
  if (error) throw new Error(error.message);

  return (
    <>
      <PageHeader title={spec.title} description={spec.description} />
      <EntityList
        entity={entity}
        rows={listRows(spec, data ?? [])}
        singular={spec.singular}
        canCreate={spec.canCreate}
        canDelete={spec.canDelete}
        hasPublished={spec.hasPublished}
        empty={<p><strong>No {spec.title.toLowerCase()} yet.</strong> Add the first one.</p>}
      />
      <p className="admin-help mt-3">Order here is the order on the site. Changes go live as soon as you save.</p>
    </>
  );
}
