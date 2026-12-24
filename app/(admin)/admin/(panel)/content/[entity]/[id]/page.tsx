import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { EntityForm } from "@/components/admin/EntityForm";
import { PageHeader } from "@/components/admin/PageHeader";
import { VideoManager } from "@/components/admin/VideoManager";
import { requireAdmin } from "@/lib/admin/auth";
import { entitySpec } from "@/lib/admin/entities";
import { SYMBOL_IDS } from "@/lib/skill-icon-symbols";

type Props = { params: Promise<{ entity: string; id: string }> };

/** Where "back" goes: grouped pages for skills and education content. */
function listHref(entity: string): { href: string; label: string } {
  if (["skills", "skill_groups", "soft_skills"].includes(entity)) return { href: "/admin/skills", label: "Skills" };
  if (["education", "certifications", "clubs", "languages"].includes(entity)) return { href: "/admin/education", label: "Education" };
  const spec = entitySpec(entity);
  return { href: `/admin/content/${entity}`, label: spec?.title ?? "Back" };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { entity, id } = await params;
  const spec = entitySpec(entity);
  return { title: spec ? (id === "new" ? `New ${spec.singular}` : `Edit ${spec.singular}`) : "Content" };
}

export default async function EditPage({ params }: Props) {
  const { entity, id: rawId } = await params;
  const spec = entitySpec(entity);
  if (!spec) notFound();
  const id = rawId === "new" ? null : decodeURIComponent(rawId);
  if (!id && !spec.canCreate) notFound();
  const { db } = await requireAdmin();

  const [row, projects, groups] = await Promise.all([
    id ? db.from(spec.table).select("*").eq("id", id).maybeSingle() : Promise.resolve({ data: null, error: null }),
    spec.fields.some((f) => f.type === "project") ? db.from("projects").select("id, title").order("position") : Promise.resolve({ data: [] }),
    spec.fields.some((f) => f.type === "group") ? db.from("skill_groups").select("id, name").order("position") : Promise.resolve({ data: [] }),
  ]);
  if (row.error) throw new Error(row.error.message);
  if (id && !row.data) notFound();

  const values: Record<string, unknown> = row.data ?? (spec.hasPublished ? { published: true } : {});
  const back = listHref(entity);
  const name = row.data ? String(row.data[spec.nameField] ?? "") : "";

  return (
    <>
      <PageHeader
        back={back}
        title={id ? name || `Edit ${spec.singular}` : `New ${spec.singular}`}
        description={spec.description}
      />
      <div className="admin-panel">
        <div className="admin-panel-body">
          <EntityForm
            key={id ?? "new"}
            entity={entity}
            spec={spec}
            id={id}
            values={values}
            fr={(row.data?.fr as Record<string, unknown>) ?? {}}
            backHref={back.href}
            options={{
              projects: (projects.data ?? []) as { id: string; title: string }[],
              groups: (groups.data ?? []) as { id: string; name: string }[],
              symbols: spec.fields.some((f) => f.type === "icon-tech") ? SYMBOL_IDS : [],
            }}
          />
        </div>
      </div>
      {entity === "projects" && (
        <section className="admin-panel mt-4">
          <div className="admin-panel-head">
            <div>
              <h2>Video</h2>
              <p>Shown above the screenshots. A page without its own video shows the other language. Changes here are saved at once.</p>
            </div>
          </div>
          <div className="admin-panel-body">
            {id ? (
              <VideoManager projectId={id} videos={row.data?.videos ?? {}} />
            ) : (
              <p className="admin-help">Add the project first, then upload its video here.</p>
            )}
          </div>
        </section>
      )}
    </>
  );
}
