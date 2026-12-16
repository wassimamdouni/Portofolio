import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/admin/PageHeader";
import { SectionForm } from "@/components/admin/SectionForm";
import { requireAdmin } from "@/lib/admin/auth";
import { TEXT_SECTIONS } from "@/lib/admin/sections";

type Props = { params: Promise<{ key: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { key } = await params;
  const section = TEXT_SECTIONS.find((s) => s.key === key);
  return { title: section?.title ?? "Site text" };
}

export default async function TextSectionPage({ params }: Props) {
  const { key } = await params;
  const section = TEXT_SECTIONS.find((s) => s.key === key);
  if (!section) notFound();
  const { db } = await requireAdmin();
  const { data, error } = await db.from("sections").select("en, fr").eq("key", key).maybeSingle();
  if (error) throw new Error(error.message);
  if (!data) notFound();

  return (
    <>
      <PageHeader back={{ href: "/admin/text", label: "Site text" }} title={section.title} description={section.description} />
      <div className="admin-panel">
        <div className="admin-panel-body">
          <SectionForm sectionKey={key} en={data.en} fr={data.fr ?? {}} />
        </div>
      </div>
    </>
  );
}
