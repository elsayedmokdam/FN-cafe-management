import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const content = readFileSync(resolve("src/i18n/dictionaries.ts"), "utf8");
const enBlock = content.match(/export const en = \{([\s\S]*?)\n\};/)?.[1] ?? "";
const arBlock = content.match(/export const ar:[\s\S]*?= \{([\s\S]*?)\n\};/)?.[1] ?? "";

const extractKeys = (block) =>
  Array.from(block.matchAll(/"([^"]+)":/g)).map((m) => m[1]);

const enKeys = new Set(extractKeys(enBlock));
const arKeys = new Set(extractKeys(arBlock));

const missingInAr = [...enKeys].filter((k) => !arKeys.has(k));
const missingInEn = [...arKeys].filter((k) => !enKeys.has(k));

if (missingInAr.length || missingInEn.length) {
  console.error("i18n parity check failed!");
  if (missingInAr.length) console.error("Missing in AR:", missingInAr);
  if (missingInEn.length) console.error("Missing in EN:", missingInEn);
  process.exit(1);
}
console.log(`i18n parity OK (${enKeys.size} EN & ${arKeys.size} AR keys)`);
