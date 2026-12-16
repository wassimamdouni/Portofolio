// Media library folders and limits, shared by the server actions and the
// upload UI. Matches the "media" bucket in supabase/migrations/0001_schema.sql.

export const MEDIA_FOLDERS = ["projects", "companies", "profile", "documents", "other"] as const;
export type MediaFolder = (typeof MEDIA_FOLDERS)[number];

export const MEDIA_MAX_BYTES = 10 * 1024 * 1024;
export const MEDIA_TYPES = [
  "image/png", "image/jpeg", "image/webp", "image/gif", "image/svg+xml", "image/avif", "application/pdf",
];

/** A safe, unique file name: lowercase, dashes, a short random suffix. */
export function mediaFileName(original: string): string {
  const dot = original.lastIndexOf(".");
  const ext = dot > 0 ? original.slice(dot + 1).toLowerCase().replace(/[^a-z0-9]/g, "") : "";
  const base = (dot > 0 ? original.slice(0, dot) : original)
    .normalize("NFKD")
    .replace(/[^\w\s-]/g, "")
    .trim()
    .toLowerCase()
    .replace(/[\s_]+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 60) || "file";
  const suffix = Math.random().toString(36).slice(2, 7);
  return ext ? `${base}-${suffix}.${ext}` : `${base}-${suffix}`;
}
