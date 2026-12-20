"use client";

import { useActionState, useEffect, useRef } from "react";
import { sendMessage, type ContactField, type ContactState } from "@/lib/actions/contact";
import type { ContactSection, Locale } from "@/lib/types";

/**
 * The contact form. Works without JavaScript (a plain form post to the
 * Server Action); with it, the result shows in place. A hidden field and the
 * start time catch most bots. The hidden field has no label on purpose: text
 * readers took the old one ("Website") for a real field.
 */
export function ContactForm({ copy, locale }: { copy: ContactSection; locale: Locale }) {
  const [state, action, pending] = useActionState<ContactState, FormData>(sendMessage, { status: "idle" });
  const started = useRef<HTMLInputElement>(null);
  const status = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    if (started.current) started.current.value = String(Date.now());
  }, []);
  // Move focus to the result so keyboard and screen-reader users hear it.
  useEffect(() => {
    if (state.status !== "idle") status.current?.focus();
  }, [state]);

  if (state.status === "sent") {
    return (
      <p ref={status} tabIndex={-1} role="status" className="contact-sent">
        {copy.form_sent}
      </p>
    );
  }

  const bad = (field: ContactField) => state.fields?.includes(field) ?? false;
  const message =
    state.status === "invalid" ? copy.form_invalid
    : state.status === "too_many" ? copy.form_too_many
    : state.status === "error" ? copy.form_error
    : null;

  return (
    <form action={action} className="contact-form" aria-busy={pending || undefined}>
      <h3 className="font-display text-xl font-bold">{copy.form_heading}</h3>
      <input type="hidden" name="locale" value={locale} />
      <input ref={started} type="hidden" name="started" defaultValue="" />
      {/* Hidden from people (and screen readers); bots fill it in. */}
      <div className="contact-trap" aria-hidden="true">
        <input type="text" name="extra_note" tabIndex={-1} autoComplete="off" />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field id="contact-name" label={copy.form_name} error={bad("name") ? copy.form_error_name : undefined}>
          <input name="name" required maxLength={120} autoComplete="name" defaultValue={state.values?.name} aria-invalid={bad("name") || undefined} aria-describedby={bad("name") ? "contact-name-error" : undefined} />
        </Field>
        <Field id="contact-email" label={copy.form_email} error={bad("email") ? copy.form_error_email : undefined}>
          <input name="email" type="email" required maxLength={254} autoComplete="email" defaultValue={state.values?.email} aria-invalid={bad("email") || undefined} aria-describedby={bad("email") ? "contact-email-error" : undefined} />
        </Field>
      </div>
      <Field id="contact-message" label={copy.form_message} error={bad("message") ? copy.form_error_message : undefined}>
        <textarea name="message" required minLength={2} maxLength={5000} rows={5} defaultValue={state.values?.message} aria-invalid={bad("message") || undefined} aria-describedby={bad("message") ? "contact-message-error" : undefined} />
      </Field>

      {message && (
        <p ref={status} tabIndex={-1} role="alert" className="contact-error">
          {message}
        </p>
      )}

      <div className="flex flex-wrap items-center justify-between gap-4">
        <p className="text-sm text-muted">{copy.form_privacy}</p>
        <button type="submit" className="contact-send" disabled={pending}>
          {pending ? copy.form_sending : copy.form_send}
        </button>
      </div>
    </form>
  );
}

/** A labelled field. `error` says what to fix, right under it. */
function Field({ id, label, error, children }: { id: string; label: string; error?: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="contact-field" data-invalid={error ? true : undefined}>
        <span className="font-mono text-sm tracking-wider text-muted uppercase">{label}</span>
        {children}
      </label>
      {error && (
        <p id={`${id}-error`} className="mt-1.5 text-sm font-medium text-accent">
          {error}
        </p>
      )}
    </div>
  );
}
