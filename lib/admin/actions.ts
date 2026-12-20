"use server";
// Admin actions that are not site content: sign in / out, the inbox, private
// notes and the media library. Each checks the admin on the server first
// (except sign-in), and the database checks again (RLS / Storage policies).

import { redirect } from "next/navigation";
import { mediaPath } from "@/lib/cv";
import { sessionClient } from "@/lib/supabase/server";
import { requireAdmin } from "./auth";
import { MEDIA_FOLDERS } from "./media";

export interface ActionState {
  ok?: boolean;
  message?: string;
}

// ------------------------------------------------------------------ auth

/** The email comes back so a failed try does not clear it (React resets the form). */
export interface SignInState extends ActionState {
  email?: string;
}

export async function signIn(_prev: SignInState, form: FormData): Promise<SignInState> {
  const email = String(form.get("email") ?? "").trim();
  const password = String(form.get("password") ?? "");
  const next = String(form.get("next") ?? "");
  if (!email || !password) return { message: "Enter your email and password.", email };

  const db = await sessionClient();
  const { error } = await db.auth.signInWithPassword({ email, password });
  // Same message for a wrong email and a wrong password: it reveals nothing.
  if (error) {
    return { message: error.status === 429 ? "Too many tries. Wait a few minutes." : "Wrong email or password.", email };
  }
  const { data: isAdmin } = await db.rpc("am_i_admin");
  if (isAdmin !== true) {
    await db.auth.signOut();
    return { message: "This account has no access to the dashboard.", email };
  }
  // Only paths inside the admin: never an outside address.
  redirect(/^\/admin(\/[\w\-/]*)?$/.test(next) ? next : "/admin");
}

export async function signOut(): Promise<void> {
  const db = await sessionClient();
  await db.auth.signOut();
  redirect("/admin/login?signed_out=1");
}

// ----------------------------------------------------------------- inbox

const STATUSES = ["unread", "read", "archived"] as const;

export async function setMessageStatus(id: string, status: string): Promise<ActionState> {
  const { db } = await requireAdmin();
  if (!(STATUSES as readonly string[]).includes(status)) return { message: "Unknown status." };
  const { error } = await db.from("messages").update({ status }).eq("id", id);
  if (error) return { message: `Not changed: ${error.message}` };
  const words = { unread: "Marked as unread.", read: "Marked as read.", archived: "Archived." } as const;
  return { ok: true, message: words[status as (typeof STATUSES)[number]] };
}

export async function deleteMessage(id: string): Promise<ActionState> {
  const { db } = await requireAdmin();
  const { error } = await db.from("messages").delete().eq("id", id);
  if (error) return { message: `Not deleted: ${error.message}` };
  return { ok: true, message: "Message deleted." };
}

// ---------------------------------------------------------------- notes

export async function saveNotes(_prev: ActionState, form: FormData): Promise<ActionState> {
  const { db } = await requireAdmin();
  const phone = String(form.get("phone") ?? "").trim();
  const unconfirmed = String(form.get("unconfirmed") ?? "")
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  for (const [key, value] of [["phone", phone], ["unconfirmed", unconfirmed]] as const) {
    const { error } = await db.rpc("set_admin_note", { p_key: key, p_value: value });
    if (error) return { message: `Not saved: ${error.message}` };
  }
  return { ok: true, message: "Private notes saved." };
}

// ---------------------------------------------------------------- media

export interface MediaFile {
  path: string;
  name: string;
  folder: string;
  url: string;
  size: number;
  type: string;
  updatedAt: string;
}

/** Every file in the media bucket, newest first. */
export async function listMedia(): Promise<MediaFile[]> {
  const { db } = await requireAdmin();
  const bucket = db.storage.from("media");
  const lists = await Promise.all(
    MEDIA_FOLDERS.map(async (folder) => {
      const { data, error } = await bucket.list(folder, { limit: 1000, sortBy: { column: "updated_at", order: "desc" } });
      if (error) throw new Error(`Could not list ${folder}: ${error.message}`);
      return (data ?? [])
        .filter((f) => f.id && !f.name.startsWith("."))
        .map((f): MediaFile => {
          const path = `${folder}/${f.name}`;
          return {
            path,
            name: f.name,
            folder,
            url: bucket.getPublicUrl(path).data.publicUrl,
            size: Number(f.metadata?.size ?? 0),
            type: String(f.metadata?.mimetype ?? ""),
            updatedAt: f.updated_at ?? f.created_at ?? "",
          };
        });
    }),
  );
  return lists.flat().sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

export async function deleteMedia(path: string): Promise<ActionState> {
  const { db } = await requireAdmin();
  if (!MEDIA_FOLDERS.some((f) => path.startsWith(`${f}/`)) || path.includes("..")) return { message: "Unknown file." };
  const { data: cv } = await db.from("sections").select("en").eq("key", "cv").maybeSingle();
  if (Object.values((cv?.en ?? {}) as Record<string, string>).some((url) => mediaPath(url) === path)) {
    return { message: "This file is your CV on the site. Remove it in Settings instead." };
  }
  const { error } = await db.storage.from("media").remove([path]);
  if (error) return { message: `Not deleted: ${error.message}` };
  return { ok: true, message: "File deleted. Pages that used it now show an empty frame." };
}

// -------------------------------------------------------------- password

export async function changePassword(_prev: ActionState, form: FormData): Promise<ActionState> {
  const { db, user } = await requireAdmin();
  const current = String(form.get("current") ?? "");
  const next = String(form.get("password") ?? "");
  if (next.length < 12) return { message: "Use at least 12 characters." };
  if (next !== String(form.get("confirm") ?? "")) return { message: "The two new passwords are not the same." };
  // Ask for the current password, so an unlocked laptop is not enough.
  const check = await db.auth.signInWithPassword({ email: user.email, password: current });
  if (check.error) return { message: "The current password is wrong." };
  const { error } = await db.auth.updateUser({ password: next });
  if (error) return { message: `Not changed: ${error.message}` };
  return { ok: true, message: "Password changed." };
}
