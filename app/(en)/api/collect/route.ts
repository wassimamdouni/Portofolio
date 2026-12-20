import { clientIp, dailyHash } from "@/lib/privacy";
import { serviceClient } from "@/lib/supabase/service";
import { isCardId } from "@/lib/types";

// Analytics events from lib/track.ts. Stores the page, lens, project, the
// referrer's host, device type, browser and OS family, and the country
// (from Vercel's geo header). No IP, no cookie, no full user agent: the
// visitor is a hash that changes every day (lib/privacy.ts).
// Lives in the (en) group: outside a route group it answers 404.

const BOTS = /bot|crawl|spider|slurp|preview|lighthouse|headless|pagespeed|facebookexternalhit|embedly|monitor/i;
const TYPES = ["pageview", "project_open", "card_pick"] as const;
const PATH = /^\/[a-z0-9/_-]{0,100}$/i;
const ID = /^[a-z0-9-]{1,60}$/;

function device(ua: string): "desktop" | "mobile" | "tablet" {
  if (/ipad|tablet|(android(?!.*mobile))/i.test(ua)) return "tablet";
  return /mobi|iphone|android/i.test(ua) ? "mobile" : "desktop";
}

function browser(ua: string): string {
  if (/edg\//i.test(ua)) return "Edge";
  if (/opr\/|opera/i.test(ua)) return "Opera";
  if (/samsungbrowser/i.test(ua)) return "Samsung Internet";
  if (/firefox|fxios/i.test(ua)) return "Firefox";
  if (/chrome|crios/i.test(ua)) return "Chrome";
  if (/safari/i.test(ua)) return "Safari";
  return "Other";
}

function os(ua: string): string {
  if (/windows/i.test(ua)) return "Windows";
  if (/iphone|ipad|ios/i.test(ua)) return "iOS";
  if (/android/i.test(ua)) return "Android";
  if (/mac os/i.test(ua)) return "macOS";
  if (/linux/i.test(ua)) return "Linux";
  return "Other";
}

export async function POST(request: Request) {
  const ua = request.headers.get("user-agent") ?? "";
  if (!ua || BOTS.test(ua)) return new Response(null, { status: 204 });

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return new Response(null, { status: 400 });
  }
  const type = TYPES.find((t) => t === body.type);
  const path = typeof body.path === "string" && PATH.test(body.path) ? body.path : null;
  if (!type || !path) return new Response(null, { status: 400 });
  const project = typeof body.project === "string" && ID.test(body.project) ? body.project : null;
  if (type === "project_open" && !project) return new Response(null, { status: 400 });
  const lens = typeof body.lens === "string" && ID.test(body.lens) ? body.lens : null;
  if (type === "card_pick" && !isCardId(lens)) return new Response(null, { status: 400 });
  const referrer =
    typeof body.referrer === "string" && /^[a-z0-9.-]{1,200}$/i.test(body.referrer) ? body.referrer.toLowerCase() : null;
  const country = request.headers.get("x-vercel-ip-country");

  const { error } = await serviceClient().from("events").insert({
    type,
    path,
    locale: path === "/fr" || path.startsWith("/fr/") ? "fr" : "en",
    lens,
    project_id: project,
    referrer,
    device: device(ua),
    browser: browser(ua),
    os: os(ua),
    country: country && /^[A-Z]{2}$/.test(country) ? country : null,
    visitor: dailyHash("visit", clientIp(request.headers), ua),
  });
  if (error) console.error("collect:", error.message);
  return new Response(null, { status: 204 });
}
