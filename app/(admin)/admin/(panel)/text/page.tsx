import { ChevronRight } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/admin/PageHeader";
import { requireAdmin } from "@/lib/admin/auth";
import { TEXT_SECTIONS } from "@/lib/admin/sections";

export const metadata: Metadata = { title: "Site text" };

export default async function TextPage() {
  await requireAdmin();
  return (
    <>
      <PageHeader title="Site text" description="Every heading, label and sentence of the page, in English and French. Projects, jobs and skills have their own pages." />
      <ul role="list" className="admin-panel admin-list">
        {TEXT_SECTIONS.map((s) => (
          <li key={s.key} className="admin-row">
            <div className="admin-row-main">
              <p className="admin-row-title">
                <Link href={`/admin/text/${s.key}`}>{s.title}</Link>
              </p>
              <p className="admin-row-sub">{s.description}</p>
            </div>
            <ChevronRight size={18} className="text-muted" aria-hidden="true" />
          </li>
        ))}
      </ul>
    </>
  );
}
