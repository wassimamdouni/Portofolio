"use client";

import { Copy, ImageOff, RefreshCw, Search, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useRef, useState, useTransition } from "react";
import { deleteMedia, type MediaFile } from "@/lib/admin/actions";
import { MEDIA_FOLDERS, MEDIA_TYPES, type MediaFolder } from "@/lib/admin/media";
import { ConfirmButton } from "./Confirm";
import { Thumb, Uploader, uploadMedia } from "./MediaPicker";
import { useToast } from "./Toaster";

const size = (bytes: number) => (bytes > 1024 * 1024 ? `${(bytes / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`);

/** Upload, browse, copy, replace and delete the files of the media bucket. */
export function MediaLibrary({ files }: { files: MediaFile[] }) {
  const router = useRouter();
  const toast = useToast();
  const [folder, setFolder] = useState<"all" | MediaFolder>("all");
  const [query, setQuery] = useState("");
  const [pending, start] = useTransition();
  const replaceInput = useRef<HTMLInputElement>(null);
  const [replacing, setReplacing] = useState<MediaFile | null>(null);

  const shown = files.filter((f) => (folder === "all" || f.folder === folder) && f.name.toLowerCase().includes(query.toLowerCase()));

  async function copy(url: string) {
    try {
      await navigator.clipboard.writeText(url);
      toast("Link copied.");
    } catch {
      toast("Could not copy. Select the link and copy it by hand.", "error");
    }
  }

  return (
    <div className="grid gap-4">
      <section className="admin-panel">
        <div className="admin-panel-head">
          <h2>Upload</h2>
          <label className="admin-field w-auto">
            <span className="sr-only">Upload to folder</span>
            <select value={folder === "all" ? "projects" : folder} onChange={(e) => setFolder(e.target.value as MediaFolder)}>
              {MEDIA_FOLDERS.map((f) => (
                <option key={f} value={f}>
                  Upload to: {f}
                </option>
              ))}
            </select>
          </label>
        </div>
        <div className="admin-panel-body">
          <Uploader folder={folder === "all" ? "projects" : folder} onUploaded={() => router.refresh()} />
        </div>
      </section>

      <section className="admin-panel">
        <div className="admin-panel-head" data-gap>
          <nav className="admin-segments" aria-label="Folder">
            {(["all", ...MEDIA_FOLDERS] as const).map((f) => (
              <a
                key={f}
                href="#"
                aria-current={folder === f ? "true" : undefined}
                onClick={(e) => {
                  e.preventDefault();
                  setFolder(f);
                }}
              >
                {f === "all" ? "All" : f}
              </a>
            ))}
          </nav>
          <label className="admin-field relative w-full max-w-60">
            <span className="sr-only">Search files</span>
            <Search size={16} className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-muted" aria-hidden="true" />
            <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search by name" style={{ paddingLeft: "2.25rem" }} />
          </label>
        </div>
        <div className="admin-panel-body" aria-busy={pending || undefined}>
          {shown.length === 0 ? (
            <div className="admin-empty">
              <ImageOff aria-hidden="true" />
              <strong>{files.length ? "No file matches." : "No files yet."}</strong>
              <p>{files.length ? "Try another folder or name." : "Upload screenshots, logos or a CV above."}</p>
            </div>
          ) : (
            <ul role="list" className="admin-media-grid">
              {shown.map((f) => (
                <li key={f.path} className="admin-media">
                  <a href={f.url} target="_blank" rel="noopener noreferrer" className="admin-media-thumb" aria-label={`Open ${f.name} in a new tab`}>
                    <Thumb url={f.url} />
                  </a>
                  <div className="admin-media-meta">
                    <p className="admin-media-name" title={f.name}>{f.name}</p>
                    <p className="admin-media-sub">{f.folder} · {size(f.size)}</p>
                    <div className="admin-media-actions">
                      <button type="button" className="admin-icon-btn" onClick={() => copy(f.url)} aria-label={`Copy the link of ${f.name}`} title="Copy link">
                        <Copy aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        className="admin-icon-btn"
                        onClick={() => {
                          setReplacing(f);
                          replaceInput.current?.click();
                        }}
                        aria-label={`Replace ${f.name} with another file`}
                        title="Replace (same link)"
                      >
                        <RefreshCw aria-hidden="true" />
                      </button>
                      <ConfirmButton
                        label={`Delete ${f.name}`}
                        title="Delete this file?"
                        text={<>Projects or jobs that use “{f.name}” will show an empty frame until you pick another file.</>}
                        disabled={pending}
                        onConfirm={() =>
                          start(async () => {
                            const r = await deleteMedia(f.path);
                            toast(r.message ?? "", r.ok ? "ok" : "error");
                            if (r.ok) router.refresh();
                          })
                        }
                      >
                        <Trash2 aria-hidden="true" />
                      </ConfirmButton>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      {/* Replace keeps the same path, so every page using the link gets the new file. */}
      <input
        ref={replaceInput}
        type="file"
        accept={MEDIA_TYPES.join(",")}
        className="sr-only"
        tabIndex={-1}
        aria-hidden="true"
        onChange={async (e) => {
          const file = e.target.files?.[0];
          e.target.value = "";
          if (!file || !replacing) return;
          const { errors } = await uploadMedia([file], replacing.folder as MediaFolder, replacing.path);
          if (errors.length) errors.forEach((m) => toast(m, "error"));
          else {
            toast("File replaced. It can take up to an hour to show everywhere (browser cache).");
            router.refresh();
          }
          setReplacing(null);
        }}
      />
    </div>
  );
}
