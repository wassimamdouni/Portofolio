"use client";

import { useEffect } from "react";
import { startVercelAnalytics, track } from "@/lib/track";

/** Counts one page view per page load (see lib/track.ts for what is sent). */
export function Tracker() {
  useEffect(() => {
    track({ type: "pageview" });
    startVercelAnalytics();
  }, []);
  return null;
}
