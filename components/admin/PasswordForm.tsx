"use client";

import { useActionState, useEffect, useRef, startTransition } from "react";
import { changePassword, type ActionState } from "@/lib/admin/actions";
import { useToast } from "./Toaster";

export function PasswordForm({ email }: { email: string }) {
  const toast = useToast();
  const form = useRef<HTMLFormElement>(null);
  const [state, action, pending] = useActionState<ActionState, FormData>(changePassword, {});
  useEffect(() => {
    if (!state.message) return;
    toast(state.message, state.ok ? "ok" : "error");
    if (state.ok) form.current?.reset();
  }, [state, toast]);

  return (
    <form
      ref={form}
      className="admin-form"
      onSubmit={(e) => {
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        startTransition(() => action(data));
      }}
    >
      <p className="text-sm">
        Signed in as <strong>{email}</strong>.
      </p>
      {/* Lets password managers match the account. */}
      <input type="email" name="username" value={email} autoComplete="username" readOnly hidden />
      <div className="admin-grid admin-grid-3">
        <label className="admin-field">
          <span className="admin-field-label">Current password</span>
          <input type="password" name="current" autoComplete="current-password" required />
        </label>
        <label className="admin-field">
          <span className="admin-field-label">New password</span>
          <input type="password" name="password" autoComplete="new-password" minLength={12} required />
        </label>
        <label className="admin-field">
          <span className="admin-field-label">New password again</span>
          <input type="password" name="confirm" autoComplete="new-password" minLength={12} required />
        </label>
      </div>
      {state.message && !state.ok && (
        <p role="alert" className="admin-error-text">
          {state.message}
        </p>
      )}
      <div className="flex justify-end">
        <button type="submit" className="admin-btn" disabled={pending}>
          {pending ? "Changing…" : "Change password"}
        </button>
      </div>
    </form>
  );
}
