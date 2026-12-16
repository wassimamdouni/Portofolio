import type { Metadata } from "next";
import { EntityList } from "@/components/admin/EntityList";
import { PageHeader } from "@/components/admin/PageHeader";
import { requireAdmin } from "@/lib/admin/auth";
import { ENTITIES } from "@/lib/admin/entities";
import { listRows } from "@/lib/admin/lists";

export const metadata: Metadata = { title: "Education" };

const KINDS = ["education", "certifications", "clubs", "languages"] as const;

export default async function EducationPage() {
  const { db } = await requireAdmin();
  const results = await Promise.all(KINDS.map((k) => db.from(k).select("*").order("position")));
  const failed = results.find((r) => r.error);
  if (failed?.error) throw new Error(failed.error.message);

  return (
    <>
      <PageHeader title="Education" description="Degrees, certifications, clubs and languages. Order here is the order on the site." />
      <div className="admin-grid admin-grid-2">
        {KINDS.map((key, i) => {
          const spec = ENTITIES[key];
          return (
            <EntityList
              key={key}
              entity={key}
              title={spec.title}
              description={spec.description}
              rows={listRows(spec, (results[i].data ?? []) as never)}
              singular={spec.singular}
              canCreate={spec.canCreate}
              canDelete={spec.canDelete}
              hasPublished={spec.hasPublished}
            />
          );
        })}
      </div>
    </>
  );
}
