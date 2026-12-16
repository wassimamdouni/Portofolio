"use client";

import { useActionState, useEffect, useRef, useState, startTransition } from "react";
import { saveSection, type SaveState } from "@/lib/admin/content-actions";
import { fieldName, SAME_IN_EVERY_LANGUAGE } from "@/lib/admin/sections";
import { useToast } from "./Toaster";

type Json = Record<string, unknown>;

/**
 * Edits one row of the sections table: every text it holds, English and
 * French side by side, in the order the section stores them.
 */
export function SectionForm({ sectionKey, en, fr, help }: { sectionKey: string; en: Json; fr: Json; help?: Record<string, string> }) {
  const toast = useToast();
  const [state, action, pending] = useActionState<SaveState, FormData>(saveSection.bind(null, sectionKey), {});
  const [dirty, setDirty] = useState(false);
  const problemsRef = useRef<HTMLDivElement>(null);
  const [handled, setHandled] = useState(state);
  if (state !== handled) {
    setHandled(state);
    if (state.ok) setDirty(false);
  }

  useEffect(() => {
    if (!state.message) return;
    toast(state.message, state.ok ? "ok" : "error");
    if (!state.ok && state.problems) problemsRef.current?.focus();
  }, [state, toast]);

  const fields = (base: Json, over: Json, prefix = ""): React.ReactNode[] =>
    Object.entries(base)
      .filter(([k]) => !k.startsWith("_"))
      .flatMap(([k, v]) => {
        const path = prefix ? `${prefix}.${k}` : k;
        const frValue = (over ?? {})[k];
        if (v && typeof v === "object" && !Array.isArray(v)) {
          return fields(v as Json, (frValue ?? {}) as Json, path);
        }
        const err = state.fieldErrors?.[`en.${path}`] ?? state.fieldErrors?.[`fr.${path}`];
        const label = prefix ? `${fieldName(prefix.split(".").pop()!)}: ${fieldName(k)}` : fieldName(k);
        if (typeof v === "boolean") {
          return (
            <label key={path} className="admin-check w-fit">
              <input type="checkbox" name={`en.${path}`} defaultChecked={v} />
              {label}
            </label>
          );
        }
        const translate = !SAME_IN_EVERY_LANGUAGE.includes(k);
        const isList = Array.isArray(v);
        const text = (x: unknown) => (Array.isArray(x) ? x.join("\n") : x == null ? "" : String(x));
        const long = isList || text(v).length > 70;
        const input = (lang: "en" | "fr", value: unknown) => {
          const props = {
            name: `${lang}.${path}`,
            defaultValue: text(value),
            "aria-label": `${label}${translate ? (lang === "en" ? " (English)" : " (French)") : ""}`,
            "aria-invalid": Boolean(state.fieldErrors?.[`${lang}.${path}`]) || undefined,
          };
          return long ? <textarea rows={isList ? Math.max(3, text(value).split("\n").length + 1) : 3} {...props} /> : <input type="text" {...props} />;
        };
        return (
          <div key={path} className="admin-field" data-invalid={err ? true : undefined}>
            <span className="admin-field-label">{label}</span>
            <div className="admin-lang" data-two={translate || undefined}>
              {translate ? (
                <>
                  <div className="grid gap-1">
                    <span className="text-xs text-muted"><span className="admin-lang-tag">EN</span>English</span>
                    {input("en", v)}
                  </div>
                  <div className="grid gap-1">
                    <span className="text-xs text-muted"><span className="admin-lang-tag">FR</span>French (empty: English is shown)</span>
                    {input("fr", frValue)}
                  </div>
                </>
              ) : (
                input("en", v)
              )}
            </div>
            {err && <span className="admin-error-text">{err}</span>}
            {isList && <span className="admin-help">One per line. French: the same number of lines.</span>}
            {help?.[path] && <span className="admin-help">{help[path]}</span>}
          </div>
        );
      });

  return (
    <form
      className="admin-form"
      noValidate
      onChange={() => setDirty(true)}
      onSubmit={(e) => {
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        startTransition(() => action(data));
      }}
    >
      {state.problems && (
        <div ref={problemsRef} tabIndex={-1} role="alert" className="admin-problems">
          <strong>Not saved. The site’s checks found:</strong>
          <ul>
            {state.problems.map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ul>
        </div>
      )}
      {fields(en, fr)}
      <div className="admin-form-foot">
        {dirty && <span className="mr-auto text-sm text-muted">Unsaved changes</span>}
        <button type="submit" className="admin-btn" data-variant="primary" disabled={pending}>
          {pending ? "Saving…" : "Save"}
        </button>
      </div>
    </form>
  );
}
