"use client";
// Privacy-friendly analytics, browser side: no cookies, no storage of any
// visitor id, nothing sent when the browser asks not to be tracked (Global
// Privacy Control or Do Not Track), on localhost, or for the site owner
// (the admin sets a flag on this browser at login).
// The server (app/(en)/api/collect/route.ts) adds the day-hash, device and country.
// Vercel Web Analytics (no cookies either) gets the page views and the card
// picks too, under the same rules. Vercel keeps custom events only on a Pro
// plan: on Hobby the card picks are read in our own admin.

import { inject, track as vercelTrack } from "@vercel/analytics";
import type { CardId } from "./types";

export const NO_TRACK_KEY = "pf-no-track";

type Event =
  | { type: "pageview" }
  | { type: "project_open"; project: string }
  | { type: "card_pick"; lens: CardId };

function allowed(): boolean {
  if (typeof window === "undefined") return false;
  const nav = navigator as Navigator & { globalPrivacyControl?: boolean };
  if (nav.globalPrivacyControl || nav.doNotTrack === "1") return false;
  if (["localhost", "127.0.0.1"].includes(location.hostname)) return false;
  try {
    if (localStorage.getItem(NO_TRACK_KEY) === "1") return false;
  } catch {}
  return true;
}

/** Loads Vercel Web Analytics, which counts the page view itself. */
export function startVercelAnalytics(): void {
  if (allowed()) inject({ beforeSend: (event) => (allowed() ? event : null) });
}

export function track(event: Event): void {
  if (!allowed()) return;
  if (event.type === "card_pick") vercelTrack("card_pick", { card: event.lens });
  const lens = new URLSearchParams(location.search).get("lens");
  // Only the referrer's host, and only when it is another site.
  let referrer = "";
  try {
    const host = document.referrer ? new URL(document.referrer).hostname : "";
    referrer = host && host !== location.hostname ? host : "";
  } catch {}
  const body = JSON.stringify({ lens, ...event, path: location.pathname, referrer });
  // sendBeacon survives the page closing; fetch keepalive is the fallback.
  if (!navigator.sendBeacon?.("/api/collect", new Blob([body], { type: "application/json" }))) {
    fetch("/api/collect", { method: "POST", body, keepalive: true, headers: { "Content-Type": "application/json" } }).catch(() => {});
  }
}
