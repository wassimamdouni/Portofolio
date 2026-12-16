import type { Metadata } from "next";
import { MediaLibrary } from "@/components/admin/MediaLibrary";
import { PageHeader } from "@/components/admin/PageHeader";
import { listMedia } from "@/lib/admin/actions";

export const metadata: Metadata = { title: "Media" };

export default async function MediaPage() {
  // listMedia() checks the admin itself.
  const files = await listMedia();
  return (
    <>
      <PageHeader title="Media" description="Images and documents for your projects, company logos and more. Files here are public once used on the site." />
      <MediaLibrary files={files} />
    </>
  );
}
