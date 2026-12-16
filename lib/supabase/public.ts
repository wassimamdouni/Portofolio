// Read-only client for public content: the publishable key and no session,
// so it sees exactly what a visitor may see (RLS). Used while prerendering.
import "server-only";
import { createClient } from "@supabase/supabase-js";
import { supabasePublishableKey, supabaseUrl } from "./env";

export function publicClient() {
  return createClient(supabaseUrl(), supabasePublishableKey(), {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
