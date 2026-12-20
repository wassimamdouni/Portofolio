import type { Metadata } from "next";
import { CvManager } from "@/components/admin/CvManager";
import { NotesForm } from "@/components/admin/NotesForm";
import { PageHeader } from "@/components/admin/PageHeader";
import { PasswordForm } from "@/components/admin/PasswordForm";
import { SectionForm } from "@/components/admin/SectionForm";
import { requireAdmin } from "@/lib/admin/auth";
import { BUNDLED_CV } from "@/lib/cv";

export const metadata: Metadata = { title: "Settings" };

export default async function SettingsPage() {
  const { db, user } = await requireAdmin();
  const [sections, notes] = await Promise.all([
    db.from("sections").select("key, en, fr").in("key", ["person", "site", "visibility", "cv"]),
    db.rpc("admin_notes"),
  ]);
  if (sections.error) throw new Error(sections.error.message);
  if (notes.error) throw new Error(notes.error.message);
  const get = (key: string) => sections.data?.find((s) => s.key === key) ?? { en: {}, fr: {} };
  const n = (notes.data ?? {}) as { phone?: string; unconfirmed?: string[] };

  const panel = (title: string, description: string, body: React.ReactNode) => (
    <section className="admin-panel">
      <div className="admin-panel-head">
        <div>
          <h2>{title}</h2>
          <p>{description}</p>
        </div>
      </div>
      <div className="admin-panel-body">{body}</div>
    </section>
  );

  return (
    <>
      <PageHeader title="Settings" description="Your details, your CV, search and social previews, which sections show, and private notes." />
      <div className="admin-grid">
        {panel("Profile", "Name, city and contact links, shown in the hero, the contact section and the footer.",
          <SectionForm sectionKey="person" en={get("person").en} fr={get("person").fr} />)}
        {panel("CV", "The file behind the “Download CV” buttons. A page without its own CV offers the other language.",
          <CvManager files={{ ...BUNDLED_CV, ...get("cv").en }} />)}
        {panel("Search and social previews", "The title and description Google and LinkedIn show. The site address stays empty until you have a final one: the Vercel address is used.",
          <SectionForm sectionKey="site" en={get("site").en} fr={get("site").fr} />)}
        {panel("Sections", "Hide a section from both languages. The hero always shows; its buttons follow the sections they point to.",
          <SectionForm sectionKey="visibility" en={get("visibility").en} fr={{}} help={{}} />)}
        {panel("Private notes", "Only you can read these.", <NotesForm phone={n.phone ?? ""} unconfirmed={n.unconfirmed ?? []} />)}
        {panel("Account", "The dashboard has one account and no sign-up page.",
          <PasswordForm email={user.email} />)}
      </div>
    </>
  );
}
