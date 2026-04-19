/**
 * Safe repair for src/lib/translations.ts:
 * - Fixes en block only: mojibake — … • and Â©
 * - Arabic (ar) must be fixed with iconv in a separate step; never replace U+00A9
 *   globally in ar (it encodes te marbutah in mojibake).
 */
import fs from "fs";

const path = new URL("../src/lib/translations.ts", import.meta.url);
let t = fs.readFileSync(path, "utf8");

const wrongEm = "\u00e2\u20ac\u201d";
const wrongEl = "\u00e2\u20ac\u00a6";
const wrongBullet = "\u00e2\u20ac\u00a2";

const arMarker = "\n  ar: {";
const arIdx = t.indexOf(arMarker);
if (arIdx === -1) throw new Error("ar block not found");

const enPart = t.slice(0, arIdx);
const arPart = t.slice(arIdx);

const enFixed = enPart
  .replaceAll(wrongEm, "\u2014")
  .replaceAll(wrongEl, "\u2026")
  .replaceAll(wrongBullet, "\u2022")
  .replaceAll("\u00c2\u00a9", "\u00a9");

fs.writeFileSync(path, enFixed + arPart, "utf8");
console.log("en section punctuation/copyright repaired (ar unchanged)");
