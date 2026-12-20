"use client";

import { useRouter } from "next/navigation";
import { useActionState, useEffect, useRef, useState, startTransition, type ReactNode } from "react";
import { saveEntity, type SaveState } from "@/lib/admin/content-actions";
import { CARD_NAMES, type EntitySpec, type Field } from "@/lib/admin/entities";
import { GROUP_ICON_IDS, ICON_SPRITE, SOFT_ICON_IDS } from "@/lib/skill-icons";
import { MediaField, ScreenshotsField } from "./MediaPicker";
import { useToast } from "./Toaster";

export interface FormOptions {
  projects: { id: string; title: string }[];
  groups: { id: string; name: string }[];
  symbols: string[];
}

type Values = Record<string, unknown>;

const LENS_VAR: Record<string, string> = {
  "data-ai": "var(--lens-data-ai)",
  mobile: "var(--lens-mobile)",
  iot: "var(--lens-iot)",
  web: "var(--lens-web)",
  joker: "var(--card-gold)",
};

/** Text for a list / metrics textarea from stored values. */
function toText(field: Field, value: unknown): string {
  if (field.type === "list") return Array.isArray(value) ? value.join("\n") : "";
  if (field.type === "metrics") {
    return Array.isArray(value) ? value.map((m: { label: string; value: string }) => `${m.label} | ${m.value}`).join("\n") : "";
  }
  return value == null ? "" : String(value);
}

/**
 * The edit form of one content row, drawn from its spec. English and French
 * sit side by side; French left empty shows English on the French page.
 * Submitted with onSubmit (not the form `action`), so a refused save keeps
 * everything typed.
 */
export function EntityForm({
  entity,
  spec,
  id,
  values,
  fr,
  options,
  backHref,
}: {
  entity: string;
  spec: EntitySpec;
  id: string | null;
  values: Values;
  fr: Values;
  options: FormOptions;
  backHref: string;
}) {
  const router = useRouter();
  const toast = useToast();
  const [state, action, pending] = useActionState<SaveState, FormData>(saveEntity.bind(null, entity, id), {});
  const [dirty, setDirty] = useState(false);
  const problemsRef = useRef<HTMLDivElement>(null);
  // A successful save clears "unsaved changes" (adjusted while rendering, not in an effect).
  const [handled, setHandled] = useState(state);
  if (state !== handled) {
    setHandled(state);
    if (state.ok) setDirty(false);
  }

  useEffect(() => {
    if (!state.message) return;
    toast(state.message, state.ok ? "ok" : "error");
    if (state.ok) {
      if (state.id && state.id !== id) router.replace(`/admin/content/${entity}/${encodeURIComponent(state.id)}`);
    } else if (state.problems) {
      problemsRef.current?.focus();
    } else if (state.fieldErrors) {
      document.querySelector<HTMLElement>("[aria-invalid='true']")?.focus();
    }
  }, [state, toast, router, entity, id]);

  // Warn before leaving with unsaved changes.
  useEffect(() => {
    if (!dirty) return;
    const onLeave = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", onLeave);
    return () => window.removeEventListener("beforeunload", onLeave);
  }, [dirty]);

  const error = (name: string) => state.fieldErrors?.[name];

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

      {spec.fields.map((field) => (
        <FieldRow key={field.name} field={field} error={error(`en.${field.name}`) ?? error(`fr.${field.name}`)}>
          <div className="admin-lang" data-two={field.translate || undefined}>
            <Input field={field} lang="en" value={values[field.name]} options={options} invalid={Boolean(error(`en.${field.name}`))} onChange={() => setDirty(true)} />
            {field.translate && (
              <Input field={field} lang="fr" value={fr[field.name]} options={options} invalid={Boolean(error(`fr.${field.name}`))} onChange={() => setDirty(true)} />
            )}
          </div>
        </FieldRow>
      ))}

      <div className="admin-form-foot">
        {dirty && <span className="mr-auto text-sm text-muted">Unsaved changes</span>}
        <a href={backHref} className="admin-btn" data-variant="ghost">
          Back to the list
        </a>
        <button type="submit" className="admin-btn" data-variant="primary" disabled={pending}>
          {pending ? "Saving…" : id ? "Save" : `Add ${spec.singular}`}
        </button>
      </div>
    </form>
  );
}

function FieldRow({ field, error, children }: { field: Field; error?: string; children: ReactNode }) {
  const describedBy = `${field.name}-help`;
  return (
    <div className="admin-field" data-invalid={error ? true : undefined} role="group" aria-labelledby={`${field.name}-label`} aria-describedby={field.help ? describedBy : undefined}>
      <span id={`${field.name}-label`} className="admin-field-label">
        {field.label}
        {field.required && <span className="req" aria-hidden="true"> *</span>}
      </span>
      {children}
      {error && <span className="admin-error-text">{error}</span>}
      {field.help && (
        <span id={describedBy} className="admin-help">
          {field.help}
        </span>
      )}
    </div>
  );
}

function Input({
  field,
  lang,
  value,
  options,
  invalid,
  onChange,
}: {
  field: Field;
  lang: "en" | "fr";
  value: unknown;
  options: FormOptions;
  invalid: boolean;
  onChange: () => void;
}) {
  const name = `${lang}.${field.name}`;
  const label = (
    <span className="admin-lang-tag" aria-hidden={!field.translate || undefined}>
      {lang === "en" ? "EN" : "FR"}
    </span>
  );
  const a11y = {
    "aria-label": `${field.label}${field.translate ? (lang === "en" ? " (English)" : " (French)") : ""}`,
    "aria-invalid": invalid || undefined,
    "aria-required": (field.required && lang === "en") || undefined,
  } as const;
  const wrap = (input: ReactNode) =>
    field.translate ? (
      <div className="grid gap-1">
        <span className="text-xs text-muted">{label}{lang === "en" ? "English" : "French (empty: English is shown)"}</span>
        {input}
      </div>
    ) : (
      input
    );

  switch (field.type) {
    case "boolean":
      return (
        <label className="admin-check w-fit">
          <input type="checkbox" name={name} defaultChecked={field.startsOff ? value === true : value !== false} />
          Yes
        </label>
      );
    case "cards":
      return (
        <div className="admin-checks" role="group" aria-label={field.label}>
          {(field.options ?? []).map((card) => (
            <label key={card} className="admin-check">
              <input type="checkbox" name={name} value={card} defaultChecked={Array.isArray(value) && value.includes(card)} />
              <span className="admin-lens" style={{ background: LENS_VAR[card] }} aria-hidden="true" />
              {CARD_NAMES[card] ?? card}
            </label>
          ))}
        </div>
      );
    case "textarea":
      return wrap(<textarea name={name} rows={field.rows ?? 3} defaultValue={toText(field, value)} maxLength={field.max} {...a11y} />);
    case "list":
    case "metrics": {
      const text = toText(field, value);
      const rows = Math.min(14, Math.max(3, text.split("\n").length + 1));
      return wrap(<textarea name={name} rows={rows} defaultValue={text} spellCheck={field.name !== "stack"} {...a11y} />);
    }
    case "select":
      return (
        <select name={name} defaultValue={toText(field, value)} {...a11y}>
          <option value="">Choose…</option>
          {(field.options ?? []).map((o) => (
            <option key={o} value={o}>
              {o}
            </option>
          ))}
        </select>
      );
    case "project":
      return (
        <select name={name} defaultValue={toText(field, value)} {...a11y}>
          <option value="">None</option>
          {options.projects.map((p) => (
            <option key={p.id} value={p.id}>
              {p.title}
            </option>
          ))}
        </select>
      );
    case "group":
      return (
        <select name={name} defaultValue={toText(field, value)} {...a11y}>
          <option value="">Choose a group…</option>
          {options.groups.map((g) => (
            <option key={g.id} value={g.id}>
              {g.name}
            </option>
          ))}
        </select>
      );
    case "icon-tech":
      return <TechIconSelect name={name} value={toText(field, value)} symbols={options.symbols} a11y={a11y} onChange={onChange} />;
    case "icon-group":
    case "icon-soft": {
      const list = field.type === "icon-group" ? GROUP_ICON_IDS : SOFT_ICON_IDS;
      return (
        <select name={name} defaultValue={toText(field, value)} {...a11y}>
          <option value="">Default for this name</option>
          {list.map((o) => (
            <option key={o} value={o}>
              {o}
            </option>
          ))}
        </select>
      );
    }
    case "media":
      return <MediaField name={name} value={toText(field, value)} label={field.label} onChange={onChange} />;
    case "screenshots":
      return <ScreenshotsField name={name} value={Array.isArray(value) ? (value as { src: string; alt: string }[]) : []} onChange={onChange} />;
    default:
      return wrap(
        <input
          type={field.type === "url" ? "url" : "text"}
          name={name}
          defaultValue={toText(field, value)}
          maxLength={field.max}
          spellCheck={field.type !== "slug" && field.type !== "url"}
          autoCapitalize={field.type === "slug" ? "none" : undefined}
          {...a11y}
        />,
      );
  }
}

/** Icon choice with a live preview from the site's icon sprite. */
function TechIconSelect({
  name,
  value,
  symbols,
  a11y,
  onChange,
}: {
  name: string;
  value: string;
  symbols: string[];
  a11y: Record<string, unknown>;
  onChange: () => void;
}) {
  const [current, setCurrent] = useState(value);
  return (
    <div className="flex items-center gap-3">
      <span className="grid size-10 flex-none place-items-center rounded-lg border border-line" aria-hidden="true">
        {current ? (
          <svg className="size-5 fill-current">
            <use href={`${ICON_SPRITE}#${current}`} />
          </svg>
        ) : (
          <span className="text-xs text-muted">auto</span>
        )}
      </span>
      <select
        name={name}
        value={current}
        onChange={(e) => {
          setCurrent(e.target.value);
          onChange();
        }}
        {...a11y}
      >
        <option value="">Default for this name</option>
        {symbols.map((s) => (
          <option key={s} value={s}>
            {s.replace(/^(lu|dv)-/, "")}
            {s.startsWith("lu-") ? " (generic)" : ""}
          </option>
        ))}
      </select>
    </div>
  );
}
