"use client";

import { useActionState, useEffect, startTransition } from "react";
import { saveNotes, type ActionState } from "@/lib/admin/actions";
import { useToast } from "./Toaster";

/** Private notes: never on the site, readable only by the admin. */
export function NotesForm({ phone, unconfirmed }: { phone: string; unconfirmed: string[] }) {
  const toast = useToast();
  const [state, action, pending] = useActionState<ActionState, FormData>(saveNotes, {});
  useEffect(() => {
    if (state.message) toast(state.message, state.ok ? "ok" : "error");
  }, [state, toast]);

  return (
    <form
      className="admin-form"
      onSubmit={(e) => {
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        startTransition(() => action(data));
      }}
    >
      <label className="admin-field">
        <span className="admin-field-label">Phone</span>
        <input type="text" name="phone" defaultValue={phone} autoComplete="off" />
        <span className="admin-help">Kept here only. The site never shows a phone number.</span>
      </label>
      <label className="admin-field">
        <span className="admin-field-label">Facts waiting for confirmation</span>
        <textarea name="unconfirmed" rows={Math.max(4, unconfirmed.length + 1)} defaultValue={unconfirmed.join("\n")} />
        <span className="admin-help">One per line. Nothing here appears on the site: confirm a fact, then add it to the right page.</span>
      </label>
      <div className="flex justify-end">
        <button type="submit" className="admin-btn" data-variant="primary" disabled={pending}>
          {pending ? "Saving…" : "Save notes"}
        </button>
      </div>
    </form>
  );
}
