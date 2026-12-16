import type { Metadata } from "next";
import { EntityList } from "@/components/admin/EntityList";
import { PageHeader } from "@/components/admin/PageHeader";
import { requireAdmin } from "@/lib/admin/auth";
import { ENTITIES } from "@/lib/admin/entities";
import { listRows } from "@/lib/admin/lists";

export const metadata: Metadata = { title: "Skills" };

export default async function SkillsPage() {
  const { db } = await requireAdmin();
  const [groups, skills, soft] = await Promise.all([
    db.from("skill_groups").select("*").order("position"),
    db.from("skills").select("*").order("position"),
    db.from("soft_skills").select("*").order("position"),
  ]);
  const error = groups.error ?? skills.error ?? soft.error;
  if (error) throw new Error(error.message);
  const list = (key: "skill_groups" | "skills" | "soft_skills", rows: Record<string, unknown>[], g?: Record<string, unknown>[]) => {
    const spec = ENTITIES[key];
    return (
      <EntityList
        entity={key}
        title={spec.title}
        description={spec.description}
        rows={listRows(spec, rows as never, g as never)}
        singular={spec.singular}
        canCreate={spec.canCreate}
        canDelete={spec.canDelete}
        hasPublished={spec.hasPublished}
      />
    );
  };

  return (
    <>
      <PageHeader title="Skills" description="Groups, the skills in them, and the soft skills. Order here is the order on the site." />
      <div className="admin-grid">
        {list("skill_groups", groups.data ?? [])}
        {list("skills", skills.data ?? [], groups.data ?? [])}
        {list("soft_skills", soft.data ?? [])}
      </div>
    </>
  );
}
