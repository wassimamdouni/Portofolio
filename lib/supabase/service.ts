// Privileged client (secret key, bypasses RLS). Server only, and only for two
// jobs that visitors trigger without an account: saving a contact message and
// recording an analytics event, both after validation on the server.
// Never import this from a page that renders data, or from client code.
import "server-only";
import { createClient } from "@supabase/supabase-js";
import { supabaseUrl } from "./env";

export function serviceClient() {
  const key = process.env.SUPABASE_SECRET_KEY ?? process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!key) throw new Error("SUPABASE_SECRET_KEY is not set.");
  return createClient(supabaseUrl(), key, { auth: { persistSession: false, autoRefreshToken: false } });
}
