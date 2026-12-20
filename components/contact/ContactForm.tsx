"use client";

import { useActionState, useEffect, useRef } from "react";
import { sendMessage, type ContactField, type ContactState } from "@/lib/actions/contact";
import type { ContactSection, Locale } from "@/lib/types";

/**
 * The contact form. Works without JavaScript (a plain form post to the
 * Server Action); with it, the result shows in place. The hidden "website"
 * field and the start time catch most bots.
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
    <form action={action} className="contact-form">
      <h3 className="font-display text-xl font-bold">{copy.form_heading}</h3>
      <input type="hidden" name="locale" value={locale} />
      <input ref={started} type="hidden" name="started" defaultValue="" />
      {/* Hidden from people (and screen readers); bots fill it in. */}
      <div className="contact-trap" aria-hidden="true">
        <label>
          Website
          <input type="text" name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label={copy.form_name} invalid={bad("name")}>
          <input name="name" required maxLength={120} autoComplete="name" defaultValue={state.values?.name} aria-invalid={bad("name") || undefined} />
        </Field>
        <Field label={copy.form_email} invalid={bad("email")}>
          <input name="email" type="email" required maxLength={254} autoComplete="email" defaultValue={state.values?.email} aria-invalid={bad("email") || undefined} />
        </Field>
      </div>
      <Field label={copy.form_message} invalid={bad("message")}>
        <textarea name="message" required minLength={2} maxLength={5000} rows={5} defaultValue={state.values?.message} aria-invalid={bad("message") || undefined} />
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

function Field({ label, invalid, children }: { label: string; invalid: boolean; children: React.ReactNode }) {
  return (
    <label className="contact-field" data-invalid={invalid || undefined}>
      <span className="font-mono text-sm tracking-wider text-muted uppercase">{label}</span>
      {children}
    </label>
  );
}
