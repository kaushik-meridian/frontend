import { readFileSync } from "node:fs";
import path from "node:path";

/*
 * Reads the system's values straight from DESIGN.md's front matter (the source
 * of truth at the workspace root), once, at module scope, so the colour, type
 * and layout chapters never type a value by hand. Server only.
 */

type Props = Record<string, string>;

const file = readFileSync(path.join(process.cwd(), "..", "DESIGN.md"), "utf8");
const front = file.split(/^---$/m)[1] ?? "";

const groups: Record<string, Record<string, Props | string>> = {};
let top = "";
let second = "";

for (const line of front.split("\n")) {
  if (!line.trim() || line.trim().startsWith("#")) continue;
  const indent = line.length - line.trimStart().length;
  const m = line.trim().match(/^([\w-]+):\s*(.*)$/);
  if (!m) continue;
  const [, key, rawValue] = m;
  const value = rawValue.replace(/^"(.*)"$/, "$1");
  if (indent === 0) {
    top = key;
    groups[top] = {};
  } else if (indent === 2) {
    second = key;
    groups[top][key] = value === "" ? {} : value;
  } else if (indent === 4) {
    const parent = groups[top][second];
    if (typeof parent === "object") parent[key] = value;
  }
}

const flat = (g: string) => groups[g] as Record<string, string>;

/** Every colour token, uppercase hex: DESIGN.md `colors`. */
export const HEX: Record<string, string> = Object.fromEntries(Object.entries(flat("colors")).map(([k, v]) => [k, v.toUpperCase()]));

/** Hex for a colour token; throws if DESIGN.md does not have it. */
export function hex(token: string) {
  const v = HEX[token];
  if (!v) throw new Error(`DESIGN.md has no colour "${token}"`);
  return v;
}

export type TypeToken = {
  token: string;
  size: number;
  weight: number;
  lineHeight: number;
  /** In em. */
  tracking: number;
  /** Width axis, percent. 100 when DESIGN.md sets none. */
  width: number;
  tabular: boolean;
};

/** Every type token, in DESIGN.md order. */
export const TYPE: TypeToken[] = Object.entries(groups.typography as Record<string, Props>).map(([token, p]) => ({
  token,
  size: parseFloat(p.fontSize),
  weight: Number(p.fontWeight),
  lineHeight: Number(p.lineHeight),
  tracking: parseFloat(p.letterSpacing) || 0,
  width: p.fontVariation ? Number(p.fontVariation.match(/(\d+)/)?.[1] ?? 100) : 100,
  tabular: (p.fontFeature ?? "").includes("tnum"),
}));

export const typeToken = (token: string) => {
  const t = TYPE.find((x) => x.token === token);
  if (!t) throw new Error(`DESIGN.md has no type token "${token}"`);
  return t;
};

const px = (g: string) => Object.entries(flat(g)).map(([token, v]) => ({ token, px: parseFloat(v) }));

/** Spacing tokens in DESIGN.md order (px). */
export const SPACING = px("spacing");
/** Corner radius tokens in DESIGN.md order (px). */
export const ROUNDED = px("rounded");
