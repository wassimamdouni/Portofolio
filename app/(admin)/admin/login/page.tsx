import type { Metadata } from "next";
import { Suspense } from "react";
import { LoginForm } from "@/components/admin/LoginForm";

export const metadata: Metadata = { title: "Sign in" };

// No sign-up page on purpose: the only account is created with
// `node scripts/db.mjs create-admin`, and sign-ups are closed in the database.
export default function LoginPage() {
  return (
    <main className="admin-login">
      <div className="admin-panel admin-login-card">
        <div className="mb-6 flex items-center gap-3">
          <span className="admin-brand-mark" aria-hidden="true">★</span>
          <div>
            <h1 className="font-display text-xl font-bold">Portfolio admin</h1>
            <p className="text-sm text-muted">Sign in to manage your site.</p>
          </div>
        </div>
        <Suspense fallback={<div className="admin-skel h-48" />}>
          <LoginForm />
        </Suspense>
      </div>
    </main>
  );
}
