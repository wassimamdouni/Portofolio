// Turns an admin form into row values, using the same spec as the form.
// Inputs are named "en.<field>" and "fr.<field>". French left empty is not
// stored, so the site shows English there.
import "server-only";
import { isCardId } from "@/lib/types";
import type { EntitySpec, Field } from "./entities";

export type FieldErrors = Record<string, string>;

const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const MEDIA = /^(\/|https:\/\/)/;

function lines(value: string): string[] {
  return value.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
}

function metrics(value: string, errors: FieldErrors, key: string) {
  return lines(value).map((line, i) => {
    const at = line.lastIndexOf("|");
    const label = at > 0 ? line.slice(0, at).trim() : "";
    const val = at > 0 ? line.slice(at + 1).trim() : "";
    if (!label || !val) errors[key] = `Line ${i + 1}: write “label | value”.`;
    return { label, value: val };
  });
}

function screenshots(value: string, errors: FieldErrors, key: string) {
  try {
    const list = JSON.parse(value || "[]") as { src?: unknown; alt?: unknown }[];
    if (!Array.isArray(list)) throw new Error();
    return list.map((s, i) => {
      const src = String(s.src ?? "").trim();
      const alt = String(s.alt ?? "").trim();
      if (!MEDIA.test(src)) errors[key] = `Screenshot ${i + 1}: pick a file from the media library.`;
      else if (!alt) errors[key] = `Screenshot ${i + 1}: write the alt text (what the image shows).`;
      return { src, alt };
    });
  } catch {
    errors[key] = "The screenshot list could not be read.";
    return [];
  }
}

/** Reads one field: the value for its column, or for `fr`. */
function readField(field: Field, form: FormData, lang: "en" | "fr", errors: FieldErrors): unknown {
  const key = `${lang}.${field.name}`;
  const raw = String(form.get(key) ?? "").trim();
  switch (field.type) {
    case "boolean":
      return form.get(key) !== null;
    case "cards":
      return form.getAll(key).map(String).filter(isCardId);
    case "list":
      return lines(raw);
    case "metrics":
      return metrics(raw, errors, key);
    case "screenshots":
      return screenshots(raw, errors, key);
    default: {
      if (field.max && raw.length > field.max) errors[key] = `At most ${field.max} characters.`;
      if (!raw) return null;
      if (field.type === "url" && !/^https:\/\/\S+$/.test(raw)) errors[key] = "Use a full link starting with https://";
      if (field.type === "slug" && !SLUG.test(raw)) errors[key] = "Lowercase letters, numbers and dashes only, e.g. smart-room.";
      if (field.type === "media" && !MEDIA.test(raw)) errors[key] = "Pick a file from the media library.";
      if (field.type === "select" && field.options && !field.options.includes(raw)) errors[key] = "Pick one of the options.";
      return raw;
    }
  }
}

/** Row columns and the French overlay from a submitted form. */
export function parseEntityForm(spec: EntitySpec, form: FormData) {
  const errors: FieldErrors = {};
  const values: Record<string, unknown> = {};
  const fr: Record<string, unknown> = {};

  for (const field of spec.fields) {
    const value = readField(field, form, "en", errors);
    if (field.required && (value === null || (Array.isArray(value) && !value.length))) {
      errors[`en.${field.name}`] ??= "Required.";
    }
    values[field.name] = value;

    if (field.translate) {
      const t = readField(field, form, "fr", errors);
      const empty = t === null || (Array.isArray(t) && !t.length);
      if (!empty) fr[field.name] = t;
    }
  }
  values.fr = fr;
  return { values, errors };
}
