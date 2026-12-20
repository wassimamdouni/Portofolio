"use client";

import { ExternalLink, Trash2, Upload } from "lucide-react";
import { useRef, useState } from "react";
import { saveCv } from "@/lib/admin/content-actions";
import { MEDIA_MAX_BYTES } from "@/lib/admin/media";
import { cvPath, type CvFiles } from "@/lib/cv";
import { browserClient } from "@/lib/supabase/browser";
import { LOCALES, type Locale } from "@/lib/types";
import { ConfirmButton } from "./Confirm";
import { useToast } from "./Toaster";

const NAMES: Record<Locale, string> = { en: "English", fr: "French" };

/** Upload, replace or remove the CV of each language. Every change is saved at once. */
export function CvManager({ files }: { files: CvFiles }) {
  return (
    <div className="admin-form">
      {LOCALES.map((lang) => (
        <CvFile key={lang} lang={lang} files={files} />
      ))}
      <p className="admin-help">
        PDF, 10 MB at most. Anyone can download these files, with the phone number and everything else in them.
      </p>
    </div>
  );
}

function CvFile({ lang, files }: { lang: Locale; files: CvFiles }) {
  const toast = useToast();
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const url = files[lang];
  const other: Locale = lang === "en" ? "fr" : "en";
  const name = NAMES[lang];

  async function save(path: string | null) {
    const result = await saveCv(lang, path);
    toast([result.message, ...(result.problems ?? [])].join(" "), result.ok ? "ok" : "error");
  }

  async function run(task: () => Promise<void>) {
    setBusy(true);
    try {
      await task();
    } catch {
      toast("Something went wrong. Reload the page and check the CV.", "error");
    } finally {
      setBusy(false);
    }
  }

  const upload = (file: File) =>
    run(async () => {
      // The first bytes say what the file really is, whatever its name.
      if ((await file.slice(0, 5).text()) !== "%PDF-") return toast("The CV must be a PDF.", "error");
      if (file.size > MEDIA_MAX_BYTES) return toast("This file is too big (10 MB at most).", "error");
      // A new address each time, so no visitor gets the old file from a cache.
      const path = cvPath(lang, crypto.randomUUID());
      const { error } = await browserClient().storage.from("media").upload(path, file, { contentType: "application/pdf" });
      if (error) return toast(`Not uploaded: ${error.message}`, "error");
      await save(path);
    });

  return (
    <div role="group" aria-label={`${name} CV`} aria-busy={busy || undefined} className="flex flex-wrap items-center justify-between gap-3">
      <div>
        <p className="admin-field-label">{name} CV</p>
        {url ? (
          <a href={url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-sm underline underline-offset-4">
            Open the current file <ExternalLink size={14} aria-hidden="true" />
            <span className="sr-only">({name}, new tab)</span>
          </a>
        ) : (
          <p className="admin-help">
            {files[other] ? `No file: the ${name} page offers the ${NAMES[other]} CV.` : "No file: the CV buttons are hidden."}
          </p>
        )}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" className="admin-btn" disabled={busy} onClick={() => input.current?.click()}>
          <Upload size={16} aria-hidden="true" />
          {busy ? "Saving…" : url ? "Replace" : "Upload"}
          <span className="sr-only"> the {name} CV</span>
        </button>
        {url && (
          <ConfirmButton
            label={`Remove the ${name} CV`}
            title={`Remove the ${name} CV?`}
            text={files[other] ? `The ${name} page will offer the ${NAMES[other]} CV.` : "The CV buttons will be hidden on the site."}
            confirmLabel="Remove"
            disabled={busy}
            onConfirm={() => run(() => save(null))}
          >
            <Trash2 aria-hidden="true" />
          </ConfirmButton>
        )}
      </div>
      <input
        ref={input}
        type="file"
        accept="application/pdf"
        className="sr-only"
        tabIndex={-1}
        aria-hidden="true"
        data-cv={lang}
        onChange={(e) => {
          const file = e.target.files?.[0];
          e.target.value = "";
          if (file) upload(file);
        }}
      />
    </div>
  );
}
