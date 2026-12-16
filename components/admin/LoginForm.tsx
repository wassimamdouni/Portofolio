"use client";

import { useSearchParams } from "next/navigation";
import { useActionState } from "react";
import { signIn, type SignInState } from "@/lib/admin/actions";

const NOTICES: Record<string, string> = {
  expired: "Your session has ended. Please sign in again.",
  denied: "This account has no access to the dashboard.",
  signed_out: "You are signed out.",
};

export function LoginForm() {
  const params = useSearchParams();
  const [state, action, pending] = useActionState<SignInState, FormData>(signIn, {});
  const notice = Object.keys(NOTICES).find((key) => params.has(key));

  return (
    <form action={action} className="admin-form">
      {notice && !state.message && (
        <p role="status" className="admin-help">
          {NOTICES[notice]}
        </p>
      )}
      <input type="hidden" name="next" value={params.get("next") ?? ""} />
      <label className="admin-field">
        <span className="admin-field-label">Email</span>
        <input type="email" name="email" autoComplete="username" required autoFocus defaultValue={state.email} key={state.email} />
      </label>
      <label className="admin-field">
        <span className="admin-field-label">Password</span>
        <input type="password" name="password" autoComplete="current-password" required />
      </label>
      {state.message && (
        <p role="alert" className="admin-error-text">
          {state.message}
        </p>
      )}
      <button type="submit" className="admin-btn" data-variant="primary" disabled={pending}>
        {pending ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}
