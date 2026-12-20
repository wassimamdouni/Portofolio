"use server";
// Contact form: validates on the server, limits how often one sender can
// write, and stores the message for the admin inbox. Visitors have no direct
// access to the messages table: the insert uses the secret key, here only.

import { headers } from "next/headers";
import { dailyHash, clientIp } from "@/lib/privacy";
import { serviceClient } from "@/lib/supabase/service";

export type ContactField = "name" | "email" | "message";
export interface ContactState {
  status: "idle" | "sent" | "invalid" | "error" | "too_many";
  /** Fields with a problem (shown in red). */
  fields?: ContactField[];
  /** What the visitor typed, so a refused form keeps it. */
  values?: Partial<Record<ContactField, string>>;
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
/** At most this many messages per sender per hour. */
const HOURLY_LIMIT = 3;

export async function sendMessage(_prev: ContactState, form: FormData): Promise<ContactState> {
  const read = (key: string) => String(form.get(key) ?? "").trim();
  const values = { name: read("name"), email: read("email"), message: read("message") };
  const locale = read("locale") === "fr" ? "fr" : "en";

  // Bots fill the hidden field, or post faster than a person can type.
  // Pretend it worked so they learn nothing.
  const startedAt = Number(read("started"));
  if (read("extra_note") || (startedAt && Date.now() - startedAt < 2500)) return { status: "sent" };

  const fields: ContactField[] = [];
  if (!values.name || values.name.length > 120) fields.push("name");
  if (!EMAIL.test(values.email) || values.email.length > 254) fields.push("email");
  if (values.message.length < 2 || values.message.length > 5000) fields.push("message");
  if (fields.length) return { status: "invalid", fields, values };

  try {
    const h = await headers();
    const sender = dailyHash("contact", clientIp(h));
    const db = serviceClient();
    const since = new Date(Date.now() - 60 * 60 * 1000).toISOString();
    const { count, error: countError } = await db
      .from("messages")
      .select("id", { count: "exact", head: true })
      .eq("sender", sender)
      .gte("created_at", since);
    if (countError) throw countError;
    if ((count ?? 0) >= HOURLY_LIMIT) return { status: "too_many", values };

    const { error } = await db.from("messages").insert({
      name: values.name,
      email: values.email,
      body: values.message,
      locale,
      sender,
    });
    if (error) throw error;

    // For the conversion rate in the analytics (no message content).
    await db.from("events").insert({
      type: "contact",
      path: locale === "fr" ? "/fr" : "/",
      locale,
      visitor: dailyHash("visit", clientIp(h), h.get("user-agent") ?? ""),
    });
    return { status: "sent" };
  } catch (error) {
    console.error("contact form:", error);
    return { status: "error", values };
  }
}
