// Server only: the <symbol> markup of the icon sprite.
import {
  siAndroid, siAndroidstudio, siApachespark, siArduino, siBlender, siC, siDart,
  siDjango, siDocker, siEspressif, siFigma, siFirebase, siFlutter, siGit,
  siGithub, siJupyter, siKeras, siKotlin, siKubernetes, siLinux, siMysql,
  siNumpy, siOpencv, siPandas, siPostgresql, siPostman, siPython, siPytorch,
  siR, siRailway, siRaspberrypi, siReact, siScikitlearn, siSqlite, siSupabase,
  siTailwindcss, siTensorflow, siTypescript,
} from "simple-icons";
import { VENDOR_SYMBOLS } from "./skill-icon-vendor";
import { FALLBACK_TECH_ICON, TECH_ICONS } from "./skill-icons";

const SIMPLE_ICONS = [
  siAndroid, siAndroidstudio, siApachespark, siArduino, siBlender, siC, siDart,
  siDjango, siDocker, siEspressif, siFigma, siFirebase, siFlutter, siGit,
  siGithub, siJupyter, siKeras, siKotlin, siKubernetes, siLinux, siMysql,
  siNumpy, siOpencv, siPandas, siPostgresql, siPostman, siPython, siPytorch,
  siR, siRailway, siRaspberrypi, siReact, siScikitlearn, siSqlite, siSupabase,
  siTailwindcss, siTensorflow, siTypescript,
];

const SYMBOLS: Record<string, { viewBox: string; body: string }> = {
  ...Object.fromEntries(
    SIMPLE_ICONS.map((i) => [i.slug, { viewBox: "0 0 24 24", body: `<path d="${i.path}"/>` }]),
  ),
  ...VENDOR_SYMBOLS,
};

/** Every symbol id, for the admin's icon picker. */
export const SYMBOL_IDS = Object.keys(SYMBOLS).sort();

/**
 * The sprite document, with every symbol: the admin can pick any of them.
 * Fails the build if TECH_ICONS names a missing symbol.
 */
export function iconSprite(): string {
  const used = [...new Set([...Object.values(TECH_ICONS), FALLBACK_TECH_ICON])];
  const missing = used.filter((id) => !SYMBOLS[id]);
  if (missing.length) throw new Error(`lib/skill-icons.ts: no icon "${missing.join('", "')}"`);
  const symbols = SYMBOL_IDS
    .map((id) => `<symbol id="${id}" viewBox="${SYMBOLS[id].viewBox}">${SYMBOLS[id].body}</symbol>`)
    .join("");
  return `<svg xmlns="http://www.w3.org/2000/svg">${symbols}</svg>`;
}
