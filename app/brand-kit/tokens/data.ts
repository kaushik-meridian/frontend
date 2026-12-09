import fs from "node:fs";
import path from "node:path";

/*
 * The token tables are generated, not typed. This module reads the three
 * sources once, at module scope (a synchronous read, so it lands in the
 * prerendered shell under cacheComponents):
 *   DESIGN.md                        the written system (YAML front matter and tables)
 *   frontend/app/design-tokens.css   Tailwind v4 @theme, CSS variables
 *   design/tokens/meridian.tokens.json  DTCG tokens for design tools
 * and checks that every value agrees across them.
 */

const FRONTEND = process.cwd();
const ROOT = path.resolve(FRONTEND, "..");

export const PATHS = {
  design: path.join(ROOT, "DESIGN.md"),
  css: path.join(FRONTEND, "app", "design-tokens.css"),
  json: path.join(ROOT, "design", "tokens", "meridian.tokens.json"),
  ds: path.join(FRONTEND, "app", "_ds"),
};

const read = (p: string) => {
  try {
    return fs.readFileSync(p, "utf8");
  } catch {
    return "";
  }
};

const designSrc = read(PATHS.design);
const cssSrc = read(PATHS.css);
const jsonSrc = read(PATHS.json);

/* ---------- design-tokens.css ---------- */

/** Every custom property in the @theme block, in file order. */
export const CSS: Map<string, string> = new Map();
for (const m of cssSrc.matchAll(/^\s*(--[a-z0-9-]+):\s*([^;]+);/gm)) CSS.set(m[1], m[2].trim());

/* ---------- meridian.tokens.json ---------- */

type DtcgToken = { $type: string; $value: unknown; $extensions?: { meridian?: { width?: number } } };
type Tree = { [k: string]: Tree | DtcgToken | string };

let tree: Tree = {};
try {
  tree = JSON.parse(jsonSrc) as Tree;
} catch {
  tree = {};
}

/** Every token in the JSON, keyed by its dot path ("color.paper"). */
export const JSON_TOKENS: Map<string, DtcgToken> = new Map();
(function walk(node: Tree, at: string[]) {
  for (const [k, v] of Object.entries(node)) {
    if (k.startsWith("$") || typeof v !== "object" || v === null) continue;
    if ("$value" in v) JSON_TOKENS.set([...at, k].join("."), v as DtcgToken);
    else walk(v as Tree, [...at, k]);
  }
})(tree, []);

/* ---------- DESIGN.md ---------- */

/** The YAML front matter, two levels deep: section -> key -> value or {prop: value}. */
const yaml: Record<string, Record<string, string | Record<string, string>>> = {};
{
  const fm = designSrc.match(/^---\n([\s\S]*?)\n---/);
  let top = "";
  let second = "";
  for (const line of fm ? fm[1].split("\n") : []) {
    const m = line.match(/^( *)([a-zA-Z0-9-]+):\s*(.*)$/);
    if (!m) continue;
    const [, indent, key, raw] = m;
    const value = raw.replace(/^"(.*)"$/, "$1").trim();
    if (indent.length === 0) {
      top = key;
      yaml[top] = yaml[top] ?? {};
    } else if (indent.length === 2) {
      second = key;
      yaml[top][key] = value === "" ? {} : value;
    } else if (indent.length === 4) {
      const parent = yaml[top][second];
      if (typeof parent === "object") parent[key] = value;
    }
  }
}

/** Rows of a markdown table whose first cell matches. */
function tableRows(first: RegExp): string[][] {
  const rows: string[][] = [];
  for (const line of designSrc.split("\n")) {
    if (!line.startsWith("|")) continue;
    const cells = line.split("|").slice(1, -1).map((c) => c.trim());
    if (first.test(cells[0] ?? "")) rows.push(cells);
  }
  return rows;
}

/* ---------- Normalising and comparing ---------- */

const num = (v: unknown) => (typeof v === "number" ? v : parseFloat(String(v)));
const same = (a: unknown, b: unknown) => {
  if (a === undefined || b === undefined) return false;
  const x = num(a);
  const y = num(b);
  if (!Number.isNaN(x) && !Number.isNaN(y) && /^-?[\d.]/.test(String(a)) && /^-?[\d.]/.test(String(b))) return Math.abs(x - y) < 0.001;
  return String(a).toLowerCase().replace(/\s+/g, "") === String(b).toLowerCase().replace(/\s+/g, "");
};

export type Check = { ok: boolean; diffs: string[] };

function check(pairs: [label: string, design: unknown, css: unknown, json: unknown][]): Check {
  const diffs: string[] = [];
  for (const [label, d, c, j] of pairs) {
    if (!same(d, c)) diffs.push(`${label}: DESIGN.md ${d ?? "missing"}, CSS ${c ?? "missing"}`);
    if (!same(d, j)) diffs.push(`${label}: DESIGN.md ${d ?? "missing"}, JSON ${j ?? "missing"}`);
  }
  return { ok: diffs.length === 0, diffs };
}

/* ---------- Colour ---------- */

export type ColourGroup = "core" | "state" | "light" | "marks" | "band" | "scales" | "data";

export const GROUPS: { id: ColourGroup; title: string; job: string; place: string }[] = [
  { id: "core", title: "Core", job: "The brand", place: "Everywhere" },
  { id: "state", title: "State", job: "The product talking back", place: "Inside the app: errors, selections, info" },
  { id: "light", title: "Light", job: "Atmosphere: the time of day", place: "Inside the four background gradients only" },
  { id: "marks", title: "Marks", job: "A decision was made", place: "Inside product pieces: verdicts, the current step" },
  { id: "band", title: "Band", job: "Something physical is being built", place: "Build sheets and the hardware story only" },
  { id: "scales", title: "Scales", job: "Hover, pressed, selected rows, dense UI", place: "Product UI and charts, after the named roles" },
  { id: "data", title: "Data", job: "Series in charts", place: "Charts only; viz-1 is always the focal series" },
];

const groupOf = (name: string): ColourGroup => {
  if (name.startsWith("light-")) return "light";
  if (name.startsWith("mark-") || name === "on-mark") return "marks";
  if (name.startsWith("band-") || name === "on-band" || name.startsWith("sheet")) return "band";
  if (name === "error" || name === "on-error" || name === "indigo-soft") return "state";
  if (/^(indigo|neutral)-\d+$/.test(name)) return "scales";
  if (name.startsWith("viz-")) return "data";
  return "core";
};

export type ColourToken = {
  name: string;
  value: string;
  group: ColourGroup;
  css: string;
  json: string;
  check: Check;
};

export const COLOURS: ColourToken[] = [...CSS.entries()]
  .filter(([k]) => k.startsWith("--color-"))
  .map(([k, v]) => {
    const name = k.slice("--color-".length);
    const json = `color.${name}`;
    const d = yaml.colors?.[name];
    return {
      name,
      value: v.toUpperCase(),
      group: groupOf(name),
      css: k,
      json,
      check: check([["value", typeof d === "string" ? d : undefined, v, JSON_TOKENS.get(json)?.$value]]),
    };
  });

/** Which of the four grounds in app/_ds/ds.module.css each light colour appears in. */
export const LIGHT_IN: Record<string, string[]> = (() => {
  const src = read(path.join(PATHS.ds, "ds.module.css"));
  const out: Record<string, string[]> = {};
  for (const m of src.matchAll(/^\.(dawn|noon|haze|dusk)\s*\{([^}]*)\}/gm)) {
    for (const v of m[2].matchAll(/--color-(light-[a-z]+)/g)) {
      out[v[1]] = [...new Set([...(out[v[1]] ?? []), m[1]])];
    }
  }
  return out;
})();

/* ---------- Type ---------- */

export type TypeToken = {
  name: string;
  size: string;
  lineHeight: string;
  tracking: string;
  weight: string;
  width: number;
  css: string;
  json: string;
  check: Check;
};

export const TYPE: TypeToken[] = [...CSS.keys()]
  .filter((k) => /^--text-[a-z-]+$/.test(k) && !k.includes("--", 2))
  .map((k) => {
    const name = k.slice("--text-".length);
    const json = `typography.${name}`;
    const jt = JSON_TOKENS.get(json);
    const jv = (jt?.$value ?? {}) as { fontSize?: string; lineHeight?: number; letterSpacing?: string; fontWeight?: number };
    const d = yaml.typography?.[name];
    const dv = typeof d === "object" ? d : {};
    const size = CSS.get(k) ?? "";
    const tracking = CSS.get(`${k}--letter-spacing`) ?? "0";
    // JSON stores tracking in px; DESIGN.md and CSS in em. Compare in em.
    const jsonEm = jv.letterSpacing !== undefined ? `${Math.round((num(jv.letterSpacing) / num(jv.fontSize)) * 10000) / 10000}em` : undefined;
    const designWidth = dv.fontVariation?.match(/wdth'\s*(\d+)/)?.[1];
    const width = jt?.$extensions?.meridian?.width ?? (designWidth ? Number(designWidth) : 100);
    return {
      name,
      size,
      lineHeight: CSS.get(`${k}--line-height`) ?? "",
      tracking,
      weight: CSS.get(`${k}--font-weight`) ?? "",
      width,
      css: k,
      json,
      check: check([
        ["size", dv.fontSize, size, jv.fontSize],
        ["line height", dv.lineHeight, CSS.get(`${k}--line-height`), jv.lineHeight],
        ["tracking", dv.letterSpacing, tracking, jsonEm ?? jv.letterSpacing],
        ["weight", dv.fontWeight, CSS.get(`${k}--font-weight`), jv.fontWeight],
        ["width", designWidth ?? "100", designWidth ?? "100", String(width)],
      ]),
    };
  });

export const FONT_FAMILY = CSS.get("--font-brand") ?? "";

/* ---------- Space, radius, breakpoints ---------- */

export type SizeToken = { name: string; value: string; css: string; json: string; check: Check };

function sizeTokens(prefix: string, yamlKey: string, jsonKey: string): SizeToken[] {
  return [...CSS.entries()]
    .filter(([k]) => k.startsWith(prefix))
    .map(([k, v]) => {
      const name = k.slice(prefix.length);
      const json = `${jsonKey}.${name}`;
      const d = yaml[yamlKey]?.[name];
      return { name, value: v, css: k, json, check: check([["value", typeof d === "string" ? d : undefined, v, JSON_TOKENS.get(json)?.$value]]) };
    });
}

export const SPACING = sizeTokens("--spacing-", "spacing", "spacing");
export const RADII = sizeTokens("--radius-", "rounded", "rounded");

/** DESIGN.md use for each radius, read from its Shapes table. */
export const RADIUS_USE: Record<string, string> = Object.fromEntries(
  tableRows(/^`\{rounded\./).map((r) => [r[0].replace(/[`{}]/g, "").replace("rounded.", ""), r[2] ?? ""]),
);

const designBreakpoints = Object.fromEntries(tableRows(/^(phone|tablet|laptop|desktop|wide)$/).map((r) => [r[0], r]));

export const BREAKPOINTS: (SizeToken & { columns: string; gutter: string; margin: string })[] = [...CSS.entries()]
  .filter(([k]) => k.startsWith("--breakpoint-"))
  .map(([k, v]) => {
    const name = k.slice("--breakpoint-".length);
    const json = `breakpoint.${name}`;
    const row = designBreakpoints[name] ?? [];
    return {
      name,
      value: v,
      css: k,
      json,
      columns: row[2] ?? "",
      gutter: row[3] ?? "",
      margin: row[4] ?? "",
      check: check([["min width", row[1], v, JSON_TOKENS.get(json)?.$value]]),
    };
  });

/** Elevation, read from DESIGN.md's prose table; the tokens are --shadow-* in CSS and shadow.* in the JSON. */
export const ELEVATION = tableRows(/^(Flat|Hairline|Card|Lifted|Prompt|Glow)$/).map(([level, treatment, use]) => ({
  level,
  treatment: treatment.replace(/`/g, ""),
  use,
}));

/* ---------- Motion ---------- */

const designMotion = Object.fromEntries(tableRows(/^(duration|ease)-/).map((r) => [r[0], r]));

export type MotionToken = { name: string; value: string; use: string; css: string; json: string; check: Check; bezier?: number[]; ms?: number };

export const DURATIONS: MotionToken[] = [...CSS.entries()]
  .filter(([k]) => k.startsWith("--duration-"))
  .map(([k, v]) => {
    const name = k.slice("--duration-".length);
    const json = `duration.${name}`;
    const row = designMotion[`duration-${name}`] ?? [];
    const ms = v.endsWith("ms") ? parseFloat(v) : parseFloat(v) * 1000;
    return { name, value: v, use: row[2] ?? "", css: k, json, ms, check: check([["value", row[1], v, JSON_TOKENS.get(json)?.$value]]) };
  });

const bezierOf = (v: string) => (v.match(/-?[\d.]+/g) ?? []).map(Number);

export const EASINGS: MotionToken[] = [...CSS.entries()]
  .filter(([k]) => k.startsWith("--ease-"))
  .map(([k, v]) => {
    const name = k.slice("--ease-".length);
    const json = `cubicBezier.${name}`;
    const row = designMotion[`ease-${name}`] ?? [];
    const jv = JSON_TOKENS.get(json)?.$value;
    const asText = (a: number[]) => a.join(",");
    return {
      name,
      value: v,
      use: row[2] ?? "",
      css: k,
      json,
      bezier: bezierOf(v),
      check: check([["curve", row[1] ? asText(bezierOf(row[1])) : undefined, asText(bezierOf(v)), Array.isArray(jv) ? asText(jv as number[]) : undefined]]),
    };
  });

/* ---------- Summary and files ---------- */

const all = [...COLOURS, ...TYPE, ...SPACING, ...RADII, ...BREAKPOINTS, ...DURATIONS, ...EASINGS];

export const SUMMARY = {
  total: all.length,
  agree: all.filter((t) => t.check.ok).length,
  differ: all.filter((t) => !t.check.ok),
  counts: [
    { n: COLOURS.length, label: "colours" },
    { n: TYPE.length, label: "type styles" },
    { n: SPACING.length, label: "spaces" },
    { n: RADII.length, label: "radii" },
    { n: DURATIONS.length + EASINGS.length, label: "motion" },
    { n: BREAKPOINTS.length, label: "breakpoints" },
  ],
};

const lines = (src: string) => (src ? src.split("\n").length : 0);

export const FILES = [
  {
    name: "DESIGN.md",
    where: "DESIGN.md (workspace root)",
    format: "Markdown with YAML front matter",
    role: "The source of truth: every value, rule and component, in words. Change values here first.",
    who: "Designers, engineers and agents read it; one owner edits it.",
    stat: `${lines(designSrc)} lines`,
    found: designSrc.length > 0,
  },
  {
    name: "design-tokens.css",
    where: "frontend/app/design-tokens.css",
    format: "CSS, Tailwind v4 @theme static",
    role: "Every token as a CSS variable and a Tailwind class. Imported once by globals.css.",
    who: "Generated from DESIGN.md. Do not edit by hand.",
    stat: `${CSS.size} variables`,
    found: cssSrc.length > 0,
  },
  {
    name: "meridian.tokens.json",
    where: "design/tokens/meridian.tokens.json",
    format: "JSON, W3C design tokens (DTCG)",
    role: "The same tokens for design tools: Figma variables, Tokens Studio, Style Dictionary.",
    who: "Generated from DESIGN.md. Do not edit by hand.",
    stat: `${JSON_TOKENS.size} tokens`,
    found: jsonSrc.length > 0,
  },
];

/** The React components the design system exports, read from app/_ds. */
export const DS_FILES: { file: string; exports: string[] }[] = (() => {
  try {
    return fs
      .readdirSync(PATHS.ds)
      .filter((f) => f.endsWith(".tsx"))
      .sort()
      .map((file) => {
        const src = read(path.join(PATHS.ds, file));
        const names = [...src.matchAll(/^export (?:async )?(?:function|const) ([A-Z][A-Za-z0-9_]*)/gm)].map((m) => m[1]);
        return { file, exports: [...new Set(names)] };
      })
      .filter((f) => f.exports.length > 0);
  } catch {
    return [];
  }
})();
