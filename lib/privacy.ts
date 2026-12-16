// Privacy helpers for the contact form and the analytics tracker.
// No IP address is ever stored: only a hash that mixes a server secret, the
// current day (UTC) and the request details. It changes every day and cannot
// be turned back into an IP.
import "server-only";
import { createHash } from "node:crypto";

function secret(): string {
  const value = process.env.SUPABASE_JWT_SECRET ?? process.env.SUPABASE_SECRET_KEY;
  if (!value) throw new Error("No server secret for hashing (SUPABASE_JWT_SECRET).");
  return value;
}

/** Same input on the same day gives the same short hash; the next day, a new one. */
export function dailyHash(...parts: string[]): string {
  const day = new Date().toISOString().slice(0, 10);
  return createHash("sha256").update([secret(), day, ...parts].join("|")).digest("hex").slice(0, 32);
}

/** The visitor's IP as Vercel passes it. Used only as hash input. */
export function clientIp(headers: Headers): string {
  return headers.get("x-real-ip") ?? headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
}
