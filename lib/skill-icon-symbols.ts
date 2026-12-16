// Server only: the <symbol> markup of the icon sprite.
import {
  siAndroid, siAndroidstudio, siApachespark, siArduino, siBlender, siC, siDart,
  siDjango, siDocker, siEspressif, siFigma, siFirebase, siFlutter, siGit,
  siGithub, siJupyter, siKeras, siKotlin, siKubernetes, siLinux, siMysql,
  siNumpy, siOpencv, siPandas, siPostgresql, siPostman, siPython, siPytorch,
  siR, siRailway, siRaspberrypi, siScikitlearn, siSqlite, siSupabase,
  siTensorflow,
} from "simple-icons";
import { VENDOR_SYMBOLS } from "./skill-icon-vendor";
import { TECH_ICONS } from "./skill-icons";

const SIMPLE_ICONS = [
  siAndroid, siAndroidstudio, siApachespark, siArduino, siBlender, siC, siDart,
  siDjango, siDocker, siEspressif, siFigma, siFirebase, siFlutter, siGit,
  siGithub, siJupyter, siKeras, siKotlin, siKubernetes, siLinux, siMysql,
  siNumpy, siOpencv, siPandas, siPostgresql, siPostman, siPython, siPytorch,
  siR, siRailway, siRaspberrypi, siScikitlearn, siSqlite, siSupabase,
  siTensorflow,
];

const SYMBOLS: Record<string, { viewBox: string; body: string }> = {
  ...Object.fromEntries(
    SIMPLE_ICONS.map((i) => [i.slug, { viewBox: "0 0 24 24", body: `<path d="${i.path}"/>` }]),
  ),
  ...VENDOR_SYMBOLS,
};

/** The sprite document. Fails the build if TECH_ICONS names a missing symbol. */
export function iconSprite(): string {
  const used = [...new Set(Object.values(TECH_ICONS))];
  const missing = used.filter((id) => !SYMBOLS[id]);
  if (missing.length) throw new Error(`lib/skill-icons.ts: no icon "${missing.join('", "')}"`);
  const symbols = used
    .map((id) => `<symbol id="${id}" viewBox="${SYMBOLS[id].viewBox}">${SYMBOLS[id].body}</symbol>`)
    .join("");
  return `<svg xmlns="http://www.w3.org/2000/svg">${symbols}</svg>`;
}
