import { iconSprite } from "@/lib/skill-icon-symbols";

// One cached SVG sprite with every skill and stack icon, built at build time.
// Badges point at it with <use href="/skill-icons.svg#id">, so the paths stay
// out of the HTML and the JS bundle. Symbols take currentColor.
// No request data is read, so the route is prerendered at build time.
// It lives in the (en) group: outside a route group it answers 404.

export function GET() {
  return new Response(iconSprite(), {
    headers: { "Content-Type": "image/svg+xml" },
  });
}
