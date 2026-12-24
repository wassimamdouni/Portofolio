"use client";

import { ExternalLink, ImagePlus, Trash2, Upload, Video } from "lucide-react";
import { useRef, useState } from "react";
import { saveProjectVideo, type VideoChange } from "@/lib/admin/content-actions";
import { readPicture, readVideo, videoProblem } from "@/lib/admin/video-file";
import { browserClient } from "@/lib/supabase/browser";
import { LOCALES, type Locale, type ProjectVideos } from "@/lib/types";
import { newVideoPath, VIDEO_BUCKET, VIDEO_MAX_BYTES } from "@/lib/videos";
import { ConfirmButton } from "./Confirm";
import { useToast } from "./Toaster";

const NAMES: Record<Locale, string> = { en: "English", fr: "French" };

/** Upload, replace or remove the video of a project in each language. Every change is saved at once. */
export function VideoManager({ projectId, videos }: { projectId: string; videos: ProjectVideos }) {
  return (
    <div className="admin-form">
      {LOCALES.map((lang) => (
        <VideoFile key={lang} projectId={projectId} lang={lang} videos={videos} />
      ))}
      <p className="admin-help">
        MP4 (H.264), 50 MB at most. The preview picture is taken from the video; you can choose another one.
      </p>
    </div>
  );
}

function VideoFile({ projectId, lang, videos }: { projectId: string; lang: Locale; videos: ProjectVideos }) {
  const toast = useToast();
  const videoInput = useRef<HTMLInputElement>(null);
  const pictureInput = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState("");
  const video = videos[lang];
  const other: Locale = lang === "en" ? "fr" : "en";
  const name = NAMES[lang];
  const bucket = () => browserClient().storage.from(VIDEO_BUCKET);

  async function run(label: string, task: () => Promise<void>) {
    setBusy(label);
    try {
      await task();
    } catch (error) {
      toast(error instanceof Error && error.message ? error.message : "Something went wrong. Reload the page and check the video.", "error");
    } finally {
      setBusy("");
    }
  }

  async function send(path: string, file: Blob, contentType: string) {
    const { error } = await bucket().upload(path, file, { contentType, cacheControl: "31536000" });
    if (error) throw new Error(`Not uploaded: ${error.message}`);
  }

  async function save(change: VideoChange | null) {
    const result = await saveProjectVideo(projectId, lang, change);
    toast([result.message, ...(result.problems ?? [])].join(" "), result.ok ? "ok" : "error");
  }

  const uploadVideo = (file: File) =>
    run("Uploading…", async () => {
      if (file.size > VIDEO_MAX_BYTES) throw new Error("This video is too big (50 MB at most).");
      const problem = await videoProblem(file);
      if (problem) throw new Error(problem);
      const { width, height, preview } = await readVideo(file);
      const poster = newVideoPath(lang, "jpg");
      const src = newVideoPath(lang, "mp4");
      await send(poster, preview, "image/jpeg");
      try {
        await send(src, file, "video/mp4");
      } catch (error) {
        await bucket().remove([poster]);
        throw error;
      }
      await save({ src, poster, width, height });
    });

  const uploadPicture = (file: File) =>
    run("Saving…", async () => {
      const poster = newVideoPath(lang, "jpg");
      await send(poster, await readPicture(file), "image/jpeg");
      await save({ poster });
    });

  const picker = (ref: typeof videoInput, accept: string, kind: string, onFile: (file: File) => void) => (
    <input
      ref={ref}
      type="file"
      accept={accept}
      className="sr-only"
      tabIndex={-1}
      aria-hidden="true"
      data-video={`${kind}-${lang}`}
      onChange={(e) => {
        const file = e.target.files?.[0];
        e.target.value = "";
        if (file) onFile(file);
      }}
    />
  );

  return (
    <div role="group" aria-label={`${name} video`} aria-busy={Boolean(busy) || undefined} className="flex flex-wrap items-center justify-between gap-3">
      <div className="flex items-center gap-3">
        <span className="admin-media-thumb w-28 flex-none overflow-hidden rounded-lg border border-line">
          {video ? (
            // eslint-disable-next-line @next/next/no-img-element -- admin preview of an uploaded file
            <img src={video.poster} alt="" />
          ) : (
            <Video aria-hidden="true" />
          )}
        </span>
        <div>
          <p className="admin-field-label">{name} video</p>
          {video ? (
            <a href={video.src} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-sm underline underline-offset-4">
              Open the current video <ExternalLink size={14} aria-hidden="true" />
              <span className="sr-only">({name}, new tab)</span>
            </a>
          ) : (
            <p className="admin-help">
              {videos[other] ? `No file: the ${name} page shows the ${NAMES[other]} video.` : "No file: the project shows no video."}
            </p>
          )}
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" className="admin-btn" disabled={Boolean(busy)} onClick={() => videoInput.current?.click()}>
          <Upload size={16} aria-hidden="true" />
          {busy || (video ? "Replace" : "Upload")}
          <span className="sr-only"> the {name} video</span>
        </button>
        {video && (
          <>
            <button type="button" className="admin-btn" disabled={Boolean(busy)} onClick={() => pictureInput.current?.click()}>
              <ImagePlus size={16} aria-hidden="true" />
              Change preview
              <span className="sr-only"> of the {name} video</span>
            </button>
            <ConfirmButton
              label={`Remove the ${name} video`}
              title={`Remove the ${name} video?`}
              text={videos[other] ? `The ${name} page will show the ${NAMES[other]} video.` : "The project will show no video."}
              confirmLabel="Remove"
              disabled={Boolean(busy)}
              onConfirm={() => run("Removing…", () => save(null))}
            >
              <Trash2 aria-hidden="true" />
            </ConfirmButton>
          </>
        )}
      </div>
      {picker(videoInput, "video/mp4", "file", uploadVideo)}
      {picker(pictureInput, "image/png,image/jpeg,image/webp", "preview", uploadPicture)}
    </div>
  );
}
