// The server-side admin check. Every admin page and every admin Server
// Action calls requireAdmin() first: hiding links is never the protection.
import "server-only";
import { redirect } from "next/navigation";
import { sessionClient } from "@/lib/supabase/server";

export async function requireAdmin() {
  const db = await sessionClient();
  // getUser() asks the Auth server, so a revoked or expired session fails here.
  const { data, error } = await db.auth.getUser();
  if (error || !data.user) redirect("/admin/login?expired=1");
  const { data: isAdmin, error: adminError } = await db.rpc("am_i_admin");
  if (adminError || isAdmin !== true) redirect("/admin/login?denied=1");
  return { db, user: { id: data.user.id, email: data.user.email ?? "" } };
}
