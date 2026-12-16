// Regenerates lib/skill-icon-vendor.ts (Devicon logos + Lucide fallback icons).
// Devicon is 139 MB, so it is not a dependency: unpack it first with
//   npm pack devicon && tar -xzf devicon-*.tgz
// then run: node scripts/gen-skill-icons.mjs . path/to/package/icons
// To add an icon, add it to the devicon or lucide list below and map the name in lib/skill-icons.ts.
import { readFileSync, writeFileSync } from "node:fs";
const [repo, dv] = process.argv.slice(2);
const devicon = { java: "java/java-plain", matplotlib: "matplotlib/matplotlib-plain", sqlserver: "microsoftsqlserver/microsoftsqlserver-plain", windows: "windows11/windows11-original", heroku: "heroku/heroku-plain", canva: "canva/canva-original" };
const lucide = ["table-2","brain-cog","layers","message-square-text","scan-eye","braces","network","boxes","webhook","chart-column-big","circuit-board","container","rocket","iteration-cw","workflow","file-text","blocks","radar","coins","nfc","scan-text"];
const out = {};
for (const [id, f] of Object.entries(devicon)) {
  const svg = readFileSync(`${dv}/${f}.svg`, "utf8");
  const viewBox = svg.match(/viewBox="([^"]+)"/)[1];
  const body = svg.replace(/^[\s\S]*?<svg[^>]*>/, "").replace(/<\/svg>\s*$/, "")
    .replace(/\s(fill|style|class)="[^"]*"/g, "").replace(/\s+/g, " ").replace(/> </g, "><").trim();
  out[`dv-${id}`] = { viewBox, body };
}
for (const n of lucide) {
  const src = readFileSync(`${repo}/node_modules/lucide-react/dist/esm/icons/${n}.mjs`, "utf8");
  const lit = src.match(/const __iconData = (\{[\s\S]*?\r?\n\});/)[1];
  const nodes = new Function(`return ${lit}`)().node;
  const inner = nodes.map(([tag, attrs]) => `<${tag} ${Object.entries(attrs).filter(([k]) => k !== "key").map(([k, v]) => `${k}="${v}"`).join(" ")}/>`).join("");
  out[`lu-${n}`] = { viewBox: "0 0 24 24", body: `<g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${inner}</g>`, stroke: true };
}
const ts = `// Generated: logos missing from Simple Icons, from Devicon (MIT, https://devicon.dev,
// colors removed), and fallback icons for skills with no logo, from Lucide
// (ISC, https://lucide.dev). Used only by the logo sprite (server side).

export const VENDOR_SYMBOLS: Record<string, { viewBox: string; body: string }> = ${JSON.stringify(
  Object.fromEntries(Object.entries(out).map(([k, v]) => [k, { viewBox: v.viewBox, body: v.body }])), null, 2)};
`;
writeFileSync(`${repo}/lib/skill-icon-vendor.ts`, ts);
console.log(Object.keys(out).length, "symbols", ts.length, "bytes");
