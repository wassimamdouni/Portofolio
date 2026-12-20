"use client";

import { ArrowDown, ArrowUp, FileText, ImagePlus, Trash2, Upload, X } from "lucide-react";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import { listMedia, type MediaFile } from "@/lib/admin/actions";
import { MEDIA_FOLDERS, MEDIA_MAX_BYTES, MEDIA_TYPES, mediaFileName, type MediaFolder } from "@/lib/admin/media";
import { browserClient } from "@/lib/supabase/browser";
import { useToast } from "./Toaster";

/**
 * Uploads files straight from the browser to the "media" bucket (Storage
 * policies allow it only for the admin), so big files skip the server.
 * Returns the public URLs of the files that went up.
 */
export async function uploadMedia(files: File[], folder: MediaFolder, replacePath?: string): Promise<{ urls: string[]; errors: string[] }> {
  const storage = browserClient().storage.from("media");
  const urls: string[] = [];
  const errors: string[] = [];
  for (const file of files) {
    if (!MEDIA_TYPES.includes(file.type)) {
      errors.push(`${file.name}: this type of file is not allowed (images and PDF only).`);
      continue;
    }
    if (file.size > MEDIA_MAX_BYTES) {
      errors.push(`${file.name}: too big (10 MB at most).`);
      continue;
    }
    const path = replacePath ?? `${folder}/${mediaFileName(file.name)}`;
    const { error } = await storage.upload(path, file, { upsert: Boolean(replacePath), cacheControl: "3600", contentType: file.type });
    if (error) errors.push(`${file.name}: ${error.message}`);
    else urls.push(storage.getPublicUrl(path).data.publicUrl);
  }
  return { urls, errors };
}

/** Drop zone + file button. */
export function Uploader({ folder, onUploaded, compact }: { folder: MediaFolder; onUploaded: (urls: string[]) => void; compact?: boolean }) {
  const toast = useToast();
  const input = useRef<HTMLInputElement>(null);
  const [over, setOver] = useState(false);
  const [busy, setBusy] = useState(false);

  async function send(files: File[]) {
    if (!files.length) return;
    setBusy(true);
    const { urls, errors } = await uploadMedia(files, folder);
    setBusy(false);
    errors.forEach((e) => toast(e, "error"));
    if (urls.length) {
      toast(urls.length === 1 ? "File uploaded." : `${urls.length} files uploaded.`);
      onUploaded(urls);
    }
  }

  return (
    <div
      className="admin-drop"
      data-over={over || undefined}
      onDragOver={(e) => {
        e.preventDefault();
        setOver(true);
      }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setOver(false);
        send([...e.dataTransfer.files]);
      }}
    >
      {!compact && <Upload aria-hidden="true" />}
      <p className="text-sm">
        {busy ? "Uploading…" : compact ? "Drop files here or" : "Drop images or PDFs here, or"}
      </p>
      <button type="button" className="admin-btn" data-size="sm" disabled={busy} onClick={() => input.current?.click()}>
        Choose files
      </button>
      <input
        ref={input}
        type="file"
        multiple
        accept={MEDIA_TYPES.join(",")}
        className="sr-only"
        tabIndex={-1}
        onChange={(e) => {
          send([...(e.target.files ?? [])]);
          e.target.value = "";
        }}
      />
      {!compact && <p className="admin-help">PNG, JPG, WebP, GIF, SVG, AVIF or PDF, 10 MB at most.</p>}
    </div>
  );
}

/** Thumbnail of a media URL (a file icon for PDFs). */
export function Thumb({ url, alt = "" }: { url: string; alt?: string }) {
  if (/\.pdf($|\?)/i.test(url)) return <FileText aria-hidden="true" />;
  // eslint-disable-next-line @next/next/no-img-element -- admin preview of any uploaded file
  return <img src={url} alt={alt} loading="lazy" />;
}

/** Dialog listing the library; pick one file (or several). Mounted only while open. */
function PickerDialog({
  onClose,
  onPick,
  multiple,
  folder,
}: {
  onClose: () => void;
  onPick: (urls: string[]) => void;
  multiple?: boolean;
  folder: MediaFolder;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const [files, setFiles] = useState<MediaFile[] | null>(null);
  const [selected, setSelected] = useState<string[]>([]);
  const [filter, setFilter] = useState<string>(folder);
  const toast = useToast();

  const load = useCallback(() => {
    listMedia()
      .then(setFiles)
      .catch(() => toast("Could not load the media library.", "error"));
  }, [toast]);

  useEffect(() => {
    dialog.current?.showModal();
    load();
  }, [load]);

  const shown = (files ?? []).filter((f) => (filter === "all" || f.folder === filter) && !/\.pdf$/i.test(f.name));
  const toggle = (url: string) =>
    setSelected((list) => (multiple ? (list.includes(url) ? list.filter((u) => u !== url) : [...list, url]) : [url]));

  return (
    <dialog ref={dialog} className="admin-dialog" data-wide aria-labelledby={titleId} onClose={onClose}>
      <div className="admin-dialog-body grid gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id={titleId}>Media library</h2>
          <button type="button" className="admin-icon-btn" onClick={onClose} aria-label="Close">
            <X aria-hidden="true" />
          </button>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <label className="admin-field">
            <span className="sr-only">Folder</span>
            <select value={filter} onChange={(e) => setFilter(e.target.value)} className="w-auto">
              <option value="all">All folders</option>
              {MEDIA_FOLDERS.map((f) => (
                <option key={f} value={f}>
                  {f}
                </option>
              ))}
            </select>
          </label>
        </div>
        <Uploader
          compact
          folder={filter === "all" ? folder : (filter as MediaFolder)}
          onUploaded={(urls) => {
            load();
            setSelected((list) => (multiple ? [...list, ...urls] : urls.slice(-1)));
          }}
        />
        {files === null ? (
          <div className="admin-media-grid">
            {Array.from({ length: 6 }, (_, i) => (
              <div key={i} className="admin-skel aspect-[4/3]" />
            ))}
          </div>
        ) : shown.length === 0 ? (
          <p className="admin-empty">No images here yet. Upload one above.</p>
        ) : (
          <ul role="list" className="admin-media-grid max-h-[50vh] overflow-y-auto p-0.5">
            {shown.map((f) => (
              <li key={f.path} className="admin-media" data-selected={selected.includes(f.url) || undefined}>
                <button type="button" className="block w-full text-left" aria-pressed={selected.includes(f.url)} onClick={() => toggle(f.url)}>
                  <span className="admin-media-thumb">
                    <Thumb url={f.url} />
                  </span>
                  <span className="admin-media-meta block">
                    <span className="admin-media-name block">{f.name}</span>
                    <span className="admin-media-sub block">{f.folder}</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
      <div className="admin-dialog-foot">
        <button type="button" className="admin-btn" onClick={onClose}>
          Cancel
        </button>
        <button
          type="button"
          className="admin-btn"
          data-variant="primary"
          disabled={!selected.length}
          onClick={() => {
            onPick(selected);
            onClose();
          }}
        >
          {multiple && selected.length > 1 ? `Use ${selected.length} images` : "Use this image"}
        </button>
      </div>
    </dialog>
  );
}

/** One file (a company logo): preview, choose, remove. */
export function MediaField({ name, value, label, onChange }: { name: string; value: string; label: string; onChange: () => void }) {
  const [url, setUrl] = useState(value);
  const [open, setOpen] = useState(false);
  const set = (next: string) => {
    setUrl(next);
    onChange();
  };
  return (
    <div className="flex flex-wrap items-center gap-3">
      <input type="hidden" name={name} value={url} />
      <span className="admin-media-thumb size-16 flex-none overflow-hidden rounded-lg border border-line">
        {url ? <Thumb url={url} alt={label} /> : <ImagePlus aria-hidden="true" />}
      </span>
      <button type="button" className="admin-btn" data-size="sm" onClick={() => setOpen(true)}>
        {url ? "Change" : "Choose from library"}
      </button>
      {url && (
        <button type="button" className="admin-btn" data-size="sm" data-variant="ghost" onClick={() => set("")}>
          Remove
        </button>
      )}
      {open && <PickerDialog onClose={() => setOpen(false)} onPick={(urls) => set(urls[0] ?? "")} folder="companies" />}
    </div>
  );
}

/** Project screenshots: pick from the library, write alt text, reorder. */
export function ScreenshotsField({ name, value, onChange }: { name: string; value: { src: string; alt: string }[]; onChange: () => void }) {
  const [shots, setShots] = useState(value);
  const [open, setOpen] = useState(false);
  const update = (next: { src: string; alt: string }[]) => {
    setShots(next);
    onChange();
  };
  const move = (i: number, d: -1 | 1) => {
    const next = [...shots];
    [next[i], next[i + d]] = [next[i + d], next[i]];
    update(next);
  };

  return (
    <div className="admin-shots">
      <input type="hidden" name={name} value={JSON.stringify(shots)} />
      {shots.length === 0 && <p className="admin-help">No screenshots: the scroll shows a short “coming soon” line.</p>}
      {shots.map((shot, i) => (
        <div key={`${shot.src}-${i}`} className="admin-shot">
          <Thumb url={shot.src} />
          <label className="admin-field">
            <span className="text-xs text-muted">Alt text: what the image shows</span>
            <input
              type="text"
              value={shot.alt}
              aria-label={`Alt text for screenshot ${i + 1}`}
              onChange={(e) => update(shots.map((s, j) => (j === i ? { ...s, alt: e.target.value } : s)))}
            />
          </label>
          <div className="flex flex-col">
            <button type="button" className="admin-icon-btn" disabled={i === 0} onClick={() => move(i, -1)} aria-label={`Move screenshot ${i + 1} up`}>
              <ArrowUp aria-hidden="true" />
            </button>
            <button type="button" className="admin-icon-btn" disabled={i === shots.length - 1} onClick={() => move(i, 1)} aria-label={`Move screenshot ${i + 1} down`}>
              <ArrowDown aria-hidden="true" />
            </button>
            <button type="button" className="admin-icon-btn" onClick={() => update(shots.filter((_, j) => j !== i))} aria-label={`Remove screenshot ${i + 1}`}>
              <Trash2 aria-hidden="true" />
            </button>
          </div>
        </div>
      ))}
      <div>
        <button type="button" className="admin-btn" data-size="sm" onClick={() => setOpen(true)}>
          <ImagePlus size={16} aria-hidden="true" /> Add screenshots
        </button>
      </div>
      {open && (
      <PickerDialog
        multiple
        folder="projects"
        onClose={() => setOpen(false)}
        onPick={(urls) => update([...shots, ...urls.map((src) => ({ src, alt: "" }))])}
      />
      )}
    </div>
  );
}
