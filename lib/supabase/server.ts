// Client acting as the signed-in user (the admin), from the auth cookies.
// Every query still goes through RLS: a write by someone who is not in
// private.admins is refused by the database itself.
import "server-only";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { supabasePublishableKey, supabaseUrl } from "./env";

export async function sessionClient() {
  const store = await cookies();
  return createServerClient(supabaseUrl(), supabasePublishableKey(), {
    cookies: {
      getAll: () => store.getAll(),
      setAll(list) {
        // Server Components cannot set cookies: the proxy refreshes the
        // session instead. Server Actions and Route Handlers can.
        try {
          list.forEach(({ name, value, options }) => store.set(name, value, options));
        } catch {}
      },
    },
  });
}
