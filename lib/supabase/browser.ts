"use client";
// Browser client for the admin (media uploads go straight to Storage, so
// large files skip the 4.5 MB function limit). Uses the session cookies;
// Storage policies allow writes only for admins.
import { createBrowserClient } from "@supabase/ssr";

export function browserClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    (process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY)!,
  );
}
