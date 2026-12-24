// Project videos, shown in the project scroll: one MP4 and one preview picture
// per language, uploaded in the admin on the page of each project and stored in
// the "videos" column of the project. The page loads only the preview: the
// video loads when someone presses play. Safe on the client: no server code.

import type { Locale, ProjectVideo, ProjectVideos } from "./types";

/** Matches the bucket in supabase/migrations/0015_project_videos.sql. */
export const VIDEO_BUCKET = "videos";
export const VIDEO_MAX_BYTES = 50 * 1024 * 1024;

/** The video for a page: the one in its language, else the other one. */
export const projectVideo = (videos: ProjectVideos | undefined, locale: Locale): ProjectVideo | undefined =>
  videos?.[locale] ?? videos?.[locale === "en" ? "fr" : "en"];

/** A new address each time, so no visitor gets an old file from a cache. */
export const newVideoPath = (lang: Locale, kind: "mp4" | "jpg") => `${lang}-${crypto.randomUUID()}.${kind}`;
export const isVideoPath = (path: string, lang: Locale, kind: "mp4" | "jpg") =>
  new RegExp(`^${lang}-[a-f0-9-]{36}\\.${kind}$`).test(path);

/** The path inside the bucket of one of its public URLs, else null (a file of the site). */
export const videoPath = (url: string): string | null =>
  url.split(`/storage/v1/object/public/${VIDEO_BUCKET}/`)[1]?.split("?")[0] ?? null;
