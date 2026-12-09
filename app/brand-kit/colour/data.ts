import { GROUNDS as GRADIENTS, groundToken } from "../../_brand/grounds";
import { cmyk, contrast, grade, hsl, oklch, rgb } from "../_bk/color";
import { hex } from "./design-source";

/*
 * The colour chapter's data: every colour once, with its group, name and job.
 * Values come from DESIGN.md (design-source.ts); every ratio and conversion is
 * computed with _bk/color.ts. Nothing below is a typed-in number of a colour.
 */

export type GroupId = "core" | "light" | "marks" | "band" | "state" | "indigo" | "neutral" | "data";

export type Colour = {
  token: string;
  name: string;
  group: GroupId;
  /** One of the colours that defines its group (shown large). */
  lead?: boolean;
  role: string;
  /** Same value as another token, under a name for its job. */
  alias?: string;
  /** Also serves in another group. */
  alsoIn?: GroupId;
  /** For scales: the step number. */
  step?: number;
};

export const COLOURS: Colour[] = [
  /* Core */
  { token: "paper", name: "Haze", group: "core", lead: true, role: "The default ground of every page, document and slide: white warmed by apricot light, never cold grey and never pure white (white is a mourning colour in parts of India)." },
  { token: "mist", name: "Apricot hour", group: "core", lead: true, role: "A quieter ground: alternate sections, app sidebars, panels behind cards." },
  { token: "surface", name: "Surface", group: "core", lead: true, role: "Cards, inputs, Astra’s chat bubbles, the prompt bar." },
  { token: "ink", name: "Ink", group: "core", lead: true, role: "All main type and the kill verdict. Oculus deep: the sky seen through a skyspace at night. Never black." },
  { token: "indigo", name: "Oculus", group: "core", lead: true, role: "The brand indigo and the primary action. Competence without SaaS blue: it reads as calm and trustworthy in the US and as happy in India." },
  { token: "rim", name: "Rim Light", group: "core", lead: true, role: "The one light: the hot edge where coloured light meets a white wall. The prompt’s glow, the send button, one highlight per view, about 2% of any screen. Text on it is always ink." },
  { token: "line", name: "Line", group: "core", role: "A 2px white line with a soft glow. An accent, not a concept: rarely, and never as the hero." },
  { token: "rim-deep", name: "Rim deep", group: "core", role: "Rim Light deep enough for white text (5.0:1): a pink action on paper, the third chart series." },
  { token: "on-rim", name: "On rim", group: "core", alias: "ink", role: "Type and icons on Rim Light." },
  { token: "ink-2", name: "Ink 2", group: "core", role: "Secondary text, placeholders, captions." },
  { token: "ink-3", name: "Ink 3", group: "core", role: "Disabled text and decorative numbers only; never reading text below 24px." },
  { token: "rule", name: "Rule", group: "core", role: "Hairlines, dividers, table rows." },
  { token: "rule-strong", name: "Rule strong", group: "core", role: "Input borders, outline tags, empty stage steps." },
  { token: "indigo-deep", name: "Indigo deep", group: "core", role: "Pressed buttons and links on white." },
  { token: "indigo-soft", name: "Indigo soft", group: "core", alsoIn: "state", role: "Selections, the founder’s chat bubbles, status tags, info notes." },
  { token: "on-indigo", name: "On indigo", group: "core", alias: "surface", role: "Type and the action on a indigo ground." },

  /* Light: gradients only */
  { token: "light-apricot", name: "Apricot haze", group: "light", lead: true, role: "The opening field: the warm room the first light comes on in." },
  { token: "light-peach", name: "Peach glow", group: "light", lead: true, role: "The floor of the apricot room, where light pools." },
  { token: "light-rose", name: "Rose wall", group: "light", lead: true, role: "A wall washed by the light; the quietest room." },
  { token: "light-core", name: "Pink core", group: "light", lead: true, role: "The white-hot centre of a light, warmed by pink." },
  { token: "light-lavender", name: "Lavender room", group: "light", lead: true, role: "The cool room with a white light, where Astra speaks." },
  { token: "light-sky", name: "Clear cyan", group: "light", lead: true, role: "Noon: a clear cyan field with one Rim Light (pin 50)." },

  /* Marks: decisions only */
  { token: "mark-lime", name: "Lime", group: "marks", lead: true, role: "Kept: the highlighter behind a feature that survived, the commit button in an example product, the current step." },
  { token: "mark-lilac", name: "Lilac", group: "marks", lead: true, role: "Deferred: a pill around a feature that waits." },
  { token: "on-mark", name: "On mark", group: "marks", alias: "ink", role: "Type on lime and lilac." },

  /* Band: the physical world */
  { token: "band-orange", name: "Orange", group: "band", lead: true, role: "One vertical band per build sheet. Ink type only." },
  { token: "sheet", name: "Sheet", group: "band", lead: true, role: "The ruled drafting ground of build sheets." },
  { token: "sheet-rule", name: "Sheet rule", group: "band", role: "The sheet’s strict hairline grid and drawing edges." },
  { token: "on-band", name: "On band", group: "band", alias: "ink", role: "Type and the arrow on the orange band." },

  /* State: the product talking back */
  { token: "error", name: "Error", group: "state", lead: true, role: "Form errors and destructive confirmations only." },
  { token: "on-error", name: "On error", group: "state", alias: "surface", role: "Type on the destructive button." },

  /* Scales */
  ...(
    [
      [50, "Selected table rows, with an indigo edge; hover on the on-indigo button"],
      [100, "Pressed on-indigo button; avatar ground"],
      [200, "Receding series beside a focal one"],
      [300, "Disabled indigo fills"],
      [400, "Chart fills; 2.7 to 1 on white, so never lines alone"],
      [500, "Bright indigo: chart lines on white"],
      [600, "Hover on the primary button"],
      [700, "Oculus, the brand indigo"],
      [800, "Text on indigo 100"],
      [900, "Deep text accents"],
      [950, "Rare: data labels on tints"],
    ] as const
  ).map(([step, role]) => ({ token: `indigo-${step}`, name: `Indigo ${step}`, group: "indigo" as const, step, role })),
  ...(
    [
      [50, "Tinted grounds; table row hover"],
      [100, "Hover on paper, close to mist; progress tracks, skeletons, disabled buttons"],
      [200, "Chart gridlines; close to rule"],
      [300, "Disabled borders and fills"],
      [400, "Disabled icons"],
      [500, "Decorative numbers; close to ink 3"],
      [600, "Secondary icons"],
      [700, "Secondary text; close to ink 2"],
      [800, "Text on neutral 100"],
      [900, "Deep text accents"],
      [950, "Rare: data labels on tints"],
    ] as const
  ).map(([step, role]) => ({ token: `neutral-${step}`, name: `Neutral ${step}`, group: "neutral" as const, step, role })),

  /* Data */
  { token: "viz-1", name: "Indigo", group: "data", role: "Always the first or focal series." },
  { token: "viz-2", name: "Sky", group: "data", role: "The second series." },
  { token: "viz-3", name: "Rim deep", group: "data", role: "The third series." },
  { token: "viz-4", name: "Olive", group: "data", role: "The fourth series." },
  { token: "viz-5", name: "Dusk grey", group: "data", role: "Comparison, baseline, everything else." },
];

/** Where a named role sits on a scale. */
export const SCALE_ANCHORS: Record<string, string> = {
  "indigo-700": "Oculus",
  "neutral-100": "Close to mist",
  "neutral-200": "Close to rule",
  "neutral-500": "Close to ink 3",
  "neutral-700": "Close to ink 2",
};

/* ---------- Lookups and computed values ---------- */

export const colour = (token: string) => {
  const c = COLOURS.find((x) => x.token === token);
  if (!c) throw new Error(`No colour ${token} in the colour chapter`);
  return c;
};

export const inGroup = (g: GroupId) => COLOURS.filter((c) => c.group === g);

/** Contrast of one token on another, from DESIGN.md values. */
export const ratio = (fg: string, bg: string) => contrast(hex(fg), hex(bg));

/** "17.25 to 1" style, with the grade. */
export const ratioText = (fg: string, bg: string) => {
  const r = ratio(fg, bg);
  return `${r.toFixed(2)} to 1`;
};

export const gradeOf = (fg: string, bg: string) => grade(ratio(fg, bg));

/** Ink or white, whichever reads better on this token. */
export const readable = (bg: string) => (ratio("ink", bg) >= ratio("surface", bg) ? "ink" : "surface");

/** Every notation for a token, as text for specification tables. */
export function notations(token: string) {
  const h = hex(token);
  const [r, g, b] = rgb(h);
  const [hh, s, l] = hsl(h);
  const [L, C, H] = oklch(h);
  const [c, m, y, k] = cmyk(h);
  return {
    hex: h,
    rgb: `${r} ${g} ${b}`,
    hsl: `${hh} ${s}% ${l}%`,
    oklch: `${(L * 100).toFixed(1)}% ${C.toFixed(3)} ${H.toFixed(1)}`,
    cmyk: `${c} ${m} ${y} ${k}`,
  };
}

/** sRGB mix, as `color-mix(in srgb, a t%, b)` does. */
export function mix(a: string, b: string, t: number) {
  const A = rgb(hex(a));
  const B = rgb(hex(b));
  const v = A.map((x, i) => Math.round(x * t + B[i] * (1 - t)));
  return `#${v.map((x) => x.toString(16).padStart(2, "0")).join("")}`.toUpperCase();
}

/* ---------- The five groups ---------- */

export type Group = { id: GroupId; name: string; job: string; place: string; places: PlaceId[] };

export type PlaceId = "grounds" | "type" | "actions" | "gradients" | "product" | "charts" | "sheets";

export const PLACES: { id: PlaceId; name: string }[] = [
  { id: "grounds", name: "Page grounds" },
  { id: "type", name: "Type" },
  { id: "actions", name: "Actions" },
  { id: "gradients", name: "Gradients" },
  { id: "product", name: "Product pieces" },
  { id: "charts", name: "Charts" },
  { id: "sheets", name: "Build sheets" },
];

export const GROUPS: Group[] = [
  {
    id: "core",
    name: "Core",
    job: "The brand",
    place: "Everywhere",
    places: ["grounds", "type", "actions", "gradients", "product", "charts", "sheets"],
  },
  { id: "light", name: "Light", job: "Atmosphere: the time of day", place: "Inside background gradients only", places: ["gradients"] },
  {
    id: "marks",
    name: "Marks",
    job: "A decision was made",
    place: "Inside product pieces: verdicts, bookings, the current step",
    places: ["product", "charts"],
  },
  { id: "band", name: "Band", job: "Something physical is being built", place: "Build sheets and the hardware story only", places: ["sheets"] },
  { id: "state", name: "State", job: "The product talking back", place: "Inside the app: errors, selections, info", places: ["actions", "product"] },
];

/** Notes for the cells of the places matrix that need one. */
export const PLACE_NOTES: Partial<Record<`${GroupId}:${PlaceId}`, string>> = {
  "core:gradients": "Paper or indigo underneath",
  "core:charts": "Indigo is series 1",
  "core:sheets": "Ink type and lines",
  "marks:charts": "A stroke on a kept bar",
  "state:actions": "Destructive, app only",
  "state:product": "Errors, selection, info",
  "marks:product": "Verdicts, the current step",
};

/** The colours that define each group in the system diagram. */
export const groupLeads = (g: GroupId) => COLOURS.filter((c) => !c.alias && ((c.group === g && c.lead) || c.alsoIn === g));

/* ---------- Gradients, read from _brand/grounds.ts ---------- */

export type Kind = "dawn" | "noon" | "haze" | "dusk";

export type Layer = { token: string; strength: number; at: string; size: string; fade: number };

const LAYER =
  /radial-gradient\(([\d% ]+?) at ([\d% ]+?), (?:color-mix\(in srgb, var\(--n-(\w+)\) (\d+)%, transparent\)|var\(--n-(\w+)\)) 0%, transparent (\d+)%\)/g;

const parseGradient = (css: string) => {
  const layers: Layer[] = [];
  for (const m of css.matchAll(LAYER)) {
    const name = m[3] ?? m[5];
    layers.push({ token: groundToken(name), strength: m[4] ? Number(m[4]) : 100, at: m[2], size: m[1], fade: Number(m[6]) });
  }
  const base = css.match(/var\(--n-(\w+)\)$/)?.[1] ?? "paper";
  return { layers, base };
};

const where = (at: string) => {
  const [x, y] = at.split(" ").map((v) => parseFloat(v));
  const v = y < 34 ? "top" : y > 66 ? "bottom" : "middle";
  const h = x < 34 ? "left" : x > 66 ? "right" : "centre";
  if (v === "middle" && h === "centre") return "the middle";
  if (v === "middle") return `the ${h}`;
  if (h === "centre") return `the ${v}`;
  return `the ${v} ${h}`;
};

export const GRADIENT_USES: { kind: Kind; use: string; grain: boolean; on: "ink" | "surface" }[] = [
  { kind: "dawn", use: "Heroes, title slides", grain: true, on: "ink" },
  { kind: "noon", use: "Indigo fields, section slides", grain: true, on: "surface" },
  { kind: "haze", use: "Working sections, document covers", grain: false, on: "ink" },
  { kind: "dusk", use: "Closing sections, the last slide", grain: true, on: "ink" },
];

export const gradient = (kind: Kind) => {
  const { layers, base } = parseGradient(GRADIENTS[kind]);
  return {
    kind,
    base: base === "indigo" ? "indigo" : "paper",
    layers: layers.map((l) => ({ ...l, from: where(l.at) })),
    css: GRADIENTS[kind]
      .replace(/var\(--n-(\w+)\)/g, (_, n: string) => `var(--color-${groundToken(n)})`)
      .split(/, (?=radial|var)/)
      .join(",\n  "),
  };
};

/**
 * White type on noon, measured: on flat indigo, and at the centre of each light
 * glow (light at its full strength over indigo). For each glow, how far out
 * from its centre white stays under 4.5 to 1, as a share of the field.
 */
export const noonGlows = () => {
  const g = gradient("noon");
  const white = hex("surface");
  const at = (token: string, t: number) => contrast(white, mix(token, "indigo", t));
  return {
    flat: contrast(white, hex("indigo")),
    glows: g.layers.map((l) => {
      const s = l.strength / 100;
      let lo = 0;
      let hi = s;
      for (let i = 0; i < 30; i++) {
        const m = (lo + hi) / 2;
        if (at(l.token, m) >= 4.5) lo = m;
        else hi = m;
      }
      const centre = at(l.token, s);
      // Linear fade from full strength at the centre to nothing at `fade`% of the ellipse.
      const d = centre >= 4.5 ? 0 : (l.fade / 100) * (1 - lo / s);
      const [w, h] = l.size.split(" ").map((x) => parseFloat(x) / 100);
      return { name: colour(l.token).name, from: l.from, strength: l.strength, centre, width: Math.round(d * w * 100), height: Math.round(d * h * 100) };
    }),
  };
};

/* ---------- Accessibility matrix ---------- */

export const TEXTS = ["ink", "ink-2", "ink-3", "indigo", "indigo-deep", "error", "surface"] as const;
export const GROUNDS = [
  "paper",
  "mist",
  "surface",
  "sheet",
  "indigo-soft",
  "mark-lime",
  "mark-lilac",
  "band-orange",
  "indigo",
  "indigo-deep",
  "error",
  "ink",
] as const;

/** Pairs the system actually uses for text. Every other pair is measured, not used. */
export const USED = new Set<string>([
  "ink/paper",
  "ink/mist",
  "ink/surface",
  "ink/sheet",
  "ink/indigo-soft",
  "ink/mark-lime",
  "ink/mark-lilac",
  "ink/band-orange",
  "ink-2/paper",
  "ink-2/mist",
  "ink-2/surface",
  "ink-2/sheet",
  "ink-3/paper",
  "ink-3/surface",
  "indigo/paper",
  "indigo/surface",
  "indigo-deep/surface",
  "indigo-deep/indigo-soft",
  "error/paper",
  "error/surface",
  "surface/indigo",
  "surface/indigo-deep",
  "surface/error",
  "surface/ink",
]);

/* ---------- Proportion ---------- */

export type Share = { token: string; share: number; label?: string };

export const PROPORTIONS: { surface: string; note: string; shares: Share[] }[] = [
  {
    surface: "Website",
    note: "Paper and its gradients lead; one indigo field; Rim Light once per view; marks only inside product cards.",
    shares: [
      { token: "paper", share: 44, label: "Paper and gradients" },
      { token: "indigo", share: 18 },
      { token: "surface", share: 15 },
      { token: "mist", share: 12 },
      { token: "ink", share: 8, label: "Ink type" },
      { token: "rim", share: 2, label: "Rim Light" },
      { token: "mark-lime", share: 1, label: "Marks" },
    ],
  },
  {
    surface: "Product",
    note: "White working surfaces on paper; indigo only for the action and the current step; Rim Light on the send button.",
    shares: [
      { token: "surface", share: 42 },
      { token: "paper", share: 24 },
      { token: "mist", share: 16 },
      { token: "ink", share: 10, label: "Ink type" },
      { token: "indigo", share: 4 },
      { token: "rim", share: 2, label: "Rim Light" },
      { token: "mark-lime", share: 2, label: "Marks" },
    ],
  },
  {
    surface: "Slides",
    note: "Title and content slides on paper; section slides on indigo; the close on dusk.",
    shares: [
      { token: "paper", share: 50, label: "Paper and gradients" },
      { token: "indigo", share: 30 },
      { token: "surface", share: 10 },
      { token: "ink", share: 7, label: "Ink type" },
      { token: "rim", share: 2, label: "Rim Light" },
      { token: "mark-lime", share: 1, label: "Marks" },
    ],
  },
];

/* ---------- Colour-blindness simulation (Machado, Oliveira and Fernandes 2009, full severity) ---------- */

export const VISION: { id: string; name: string; note: string; matrix: string }[] = [
  { id: "typical", name: "Typical vision", note: "As designed.", matrix: "" },
  {
    id: "protan",
    name: "Protanopia",
    note: "No red cones. Lime reads yellow, orange turns olive; indigo stays blue.",
    matrix: "0.152286 1.052583 -0.204868 0 0  0.114503 0.786281 0.099216 0 0  -0.003882 -0.048116 1.051998 0 0  0 0 0 1 0",
  },
  {
    id: "deutan",
    name: "Deuteranopia",
    note: "No green cones. Lime reads yellow and lilac grey-blue; the shapes still differ.",
    matrix: "0.367322 0.860646 -0.227968 0 0  0.280085 0.672501 0.047413 0 0  -0.011820 0.042940 0.968881 0 0  0 0 0 1 0",
  },
  {
    id: "tritan",
    name: "Tritanopia",
    note: "No blue cones. Lime fades to pale grey, indigo turns teal; ink still reads.",
    matrix: "1.255528 -0.076749 -0.178779 0 0  -0.078411 0.930809 0.147602 0 0  0.004733 0.691367 0.303900 0 0  0 0 0 1 0",
  },
  {
    id: "achroma",
    name: "No colour",
    note: "Luminance only. Every verdict still reads by shape and word.",
    matrix: "0.2126 0.7152 0.0722 0 0  0.2126 0.7152 0.0722 0 0  0.2126 0.7152 0.0722 0 0  0 0 0 1 0",
  },
];

/* ---------- Example data for the chart (labelled Example wherever shown) ---------- */

export const CHART = {
  title: "Features asked for, of 40 gym owners",
  series: [
    { token: "viz-1", name: "Real customers" },
    { token: "viz-2", name: "Synthetic customers" },
  ],
  rows: [
    { name: "Class booking", values: [14, 17], kept: true },
    { name: "Diet plans", values: [1, 2], kept: false },
    { name: "Form-check", values: [3, 4], kept: false },
    { name: "Supplements", values: [0, 1], kept: false },
  ],
};

export const MIX_STACK = {
  title: "How 40 gym owners book classes today",
  parts: [
    { token: "viz-1", name: "A booking app", n: 12 },
    { token: "viz-2", name: "WhatsApp", n: 11 },
    { token: "viz-3", name: "Phone calls", n: 8 },
    { token: "viz-4", name: "A paper sheet", n: 6 },
    { token: "viz-5", name: "Walk-in", n: 3 },
  ],
};
