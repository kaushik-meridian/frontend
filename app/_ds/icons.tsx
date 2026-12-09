import type { CSSProperties } from "react";

/*
 * Meridian icons (DESIGN.md, Iconography). Line icons on a 24px grid with a
 * 2px safe area: 1.5px strokes, round caps and joins, 2px inner corners
 * (2.75 on the stroke's centre line),
 * currentColor. One icon per meaning; no fills except dots, no sparkles.
 *
 *   import { Icon } from "../_ds/icons";
 *   <Icon name="arrow-right" />                 24px, 1.5px stroke
 *   <Icon name="search" size={20} />             dense UI; the stroke stays 1.5px
 *   <Icon name="verdict" size={20} label="Verdicts" />   standalone: give it a label
 *   <Icon name={STAGE_ICON[stage.short]} />      the icon for a stage
 *
 * The stroke is set in screen pixels (`weight`, default 1.5) and stays the same
 * at every size. Above 48px an icon is an illustration: pass
 * weight={1.5 * size / 24} to scale the stroke with it.
 *
 * Server-safe: no hooks, works in server and client components.
 */

type Pt = [number, number];
type Glyph = { d?: string[]; dots?: [number, number, number][]; t?: string };

const f = (n: number) => String(Math.round(n * 100) / 100);
const p = (pt: Pt) => `${f(pt[0])} ${f(pt[1])}`;

/** A circle as a path. */
const circ = (cx: number, cy: number, r: number) => `M${f(cx - r)} ${f(cy)}a${f(r)} ${f(r)} 0 1 0 ${f(2 * r)} 0a${f(r)} ${f(r)} 0 1 0 ${f(-2 * r)} 0`;

/** A rounded rectangle as a path. */
const rect = (x: number, y: number, w: number, h: number, r: number) =>
  `M${f(x + r)} ${f(y)}h${f(w - 2 * r)}a${f(r)} ${f(r)} 0 0 1 ${f(r)} ${f(r)}v${f(h - 2 * r)}a${f(r)} ${f(r)} 0 0 1 ${f(-r)} ${f(r)}h${f(-(w - 2 * r))}a${f(r)} ${f(r)} 0 0 1 ${f(-r)} ${f(-r)}v${f(-(h - 2 * r))}a${f(r)} ${f(r)} 0 0 1 ${f(r)} ${f(-r)}z`;

/** A closed polygon with rounded corners (one radius, or one per corner). */
function poly(pts: Pt[], radius: number | number[]): string {
  const n = pts.length;
  let d = "";
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n];
    const p1 = pts[i];
    const p2 = pts[(i + 1) % n];
    const r = Array.isArray(radius) ? radius[i] : radius;
    const v1: Pt = [p0[0] - p1[0], p0[1] - p1[1]];
    const v2: Pt = [p2[0] - p1[0], p2[1] - p1[1]];
    const l1 = Math.hypot(...v1);
    const l2 = Math.hypot(...v2);
    const u1: Pt = [v1[0] / l1, v1[1] / l1];
    const u2: Pt = [v2[0] / l2, v2[1] / l2];
    const angle = Math.acos(Math.max(-1, Math.min(1, u1[0] * u2[0] + u1[1] * u2[1])));
    const t = Math.min(r / Math.tan(angle / 2), l1 / 2, l2 / 2);
    const rr = t * Math.tan(angle / 2);
    const a: Pt = [p1[0] + u1[0] * t, p1[1] + u1[1] * t];
    const b: Pt = [p1[0] + u2[0] * t, p1[1] + u2[1] * t];
    const turn = (p1[0] - p0[0]) * (p2[1] - p1[1]) - (p1[1] - p0[1]) * (p2[0] - p1[0]);
    d += `${i === 0 ? "M" : "L"}${p(a)}A${f(rr)} ${f(rr)} 0 0 ${turn > 0 ? 1 : 0} ${p(b)}`;
  }
  return d + "z";
}

/** A gear: n teeth between radius ri (root) and ro (tip), a tooth at the top. */
function gear(cx: number, cy: number, n: number, ro: number, ri: number, top: number, base: number): string {
  const at = (r: number, deg: number): Pt => [cx + r * Math.cos((deg * Math.PI) / 180), cy + r * Math.sin((deg * Math.PI) / 180)];
  let d = "";
  let first: Pt = [0, 0];
  for (let i = 0; i < n; i++) {
    const a = -90 + (360 / n) * i;
    const p1 = at(ri, a - base);
    if (i === 0) first = p1;
    d += i === 0 ? `M${p(p1)}` : `A${f(ri)} ${f(ri)} 0 0 1 ${p(p1)}`;
    d += `L${p(at(ro, a - top))}A${f(ro)} ${f(ro)} 0 0 1 ${p(at(ro, a + top))}L${p(at(ri, a + base))}`;
  }
  return `${d}A${f(ri)} ${f(ri)} 0 0 1 ${p(first)}z`;
}

const GLYPHS = {
  /* ---------- Navigation ---------- */
  "arrow-right": { d: ["M4 12h16", "M14 6l6 6-6 6"] },
  "arrow-left": { d: ["M20 12H4", "M10 6l-6 6 6 6"] },
  "arrow-up-right": { d: ["M7 17 17 7", "M8.5 7H17v8.5"] },
  "chevron-right": { d: ["M9 6l6 6-6 6"] },
  "chevron-left": { d: ["M15 6l-6 6 6 6"] },
  "chevron-down": { d: ["M6 9l6 6 6-6"] },
  "chevron-up": { d: ["M6 15l6-6 6 6"] },
  menu: { d: ["M4 6.5h16", "M4 12h16", "M4 17.5h16"] },
  more: { dots: [[5, 12, 1.4], [12, 12, 1.4], [19, 12, 1.4]] },
  home: {
    d: [
      poly([[4, 10.25], [12, 3.75], [20, 10.25], [20, 20], [4, 20]], [1.25, 1.5, 1.25, 2.75, 2.75]),
      "M9.75 20v-4.5a1 1 0 0 1 1-1h2.5a1 1 0 0 1 1 1V20",
    ],
  },
  search: { d: [circ(10.75, 10.75, 6.75), "M15.6 15.6 20.25 20.25"] },

  /* ---------- Actions ---------- */
  plus: { d: ["M12 5v14", "M5 12h14"] },
  minus: { d: ["M5 12h14"] },
  close: { d: ["M7 7l10 10", "M17 7 7 17"] },
  check: { d: ["M5 12.5l4.5 4.5L19 7.5"] },
  edit: { d: ["M4 20l1-4.5L15.5 5A2.475 2.475 0 0 1 19 8.5L8.5 19z", "M13.5 7l3.5 3.5"] },
  trash: {
    d: [
      "M4 6.5h16",
      "M9.5 6.5V5a1.5 1.5 0 0 1 1.5-1.5h2A1.5 1.5 0 0 1 14.5 5v1.5",
      "M6 6.5l.86 12.14A2 2 0 0 0 8.85 20.5h6.3a2 2 0 0 0 1.99-1.86L18 6.5",
      "M10 10.5v6",
      "M14 10.5v6",
    ],
  },
  copy: { d: [rect(8.5, 8.5, 12, 12, 2.75), "M15.5 6v-.25a2.25 2.25 0 0 0-2.25-2.25h-7.5a2.25 2.25 0 0 0-2.25 2.25v7.5a2.25 2.25 0 0 0 2.25 2.25H6"] },
  link: { d: ["M9.5 7.5h-2a4.5 4.5 0 0 0 0 9h2", "M14.5 7.5h2a4.5 4.5 0 0 1 0 9h-2", "M8.5 12h7"] },
  share: {
    d: [circ(17.5, 5.5, 2.5), circ(6.5, 12, 2.5), circ(17.5, 18.5, 2.5), "M8.65 10.73 15.35 6.77", "M8.65 13.27 15.35 17.23"],
  },
  download: { d: ["M12 3.5v11", "M7.5 10 12 14.5l4.5-4.5", "M4 15v2.25A2.75 2.75 0 0 0 6.75 20h10.5A2.75 2.75 0 0 0 20 17.25V15"] },
  upload: { d: ["M12 14.5v-11", "M7.5 8 12 3.5 16.5 8", "M4 15v2.25A2.75 2.75 0 0 0 6.75 20h10.5A2.75 2.75 0 0 0 20 17.25V15"] },
  filter: { d: ["M4 7h16", "M7 12h10", "M10 17h4"] },
  settings: { d: [gear(12, 12, 6, 9, 6.9, 11, 17), circ(12, 12, 3)] },
  send: { d: [poly([[20.5, 3.5], [3.5, 10], [10.3, 13.7], [14, 20.5]], [1, 1, 0.5, 1]), "M10.3 13.7 20.5 3.5"] },
  attachment: { d: ["M16.5 6v9.5a4.5 4.5 0 0 1-9 0V6.5a3 3 0 0 1 6 0v9a1.5 1.5 0 0 1-3 0V8"], t: "rotate(45 12 12)" },
  replay: { d: ["M4 12a8 8 0 1 0 2.34-5.66L4.57 8.11", "M4.57 3.6v4.51h4.5"] },
  play: { d: [poly([[7.5, 4.5], [19, 12], [7.5, 19.5]], 1.75)] },
  pause: { d: [rect(6.5, 5, 3.5, 14, 1), rect(14, 5, 3.5, 14, 1)] },

  /* ---------- Objects ---------- */
  file: { d: ["M14 3.5H7.75A2.75 2.75 0 0 0 5 6.25v11.5a2.75 2.75 0 0 0 2.75 2.75h8.5A2.75 2.75 0 0 0 19 17.75V8.5z", "M14 3.5V7a1.5 1.5 0 0 0 1.5 1.5H19", "M9 13h6", "M9 16.5h4"] },
  folder: { d: [poly([[3.5, 4.75], [9.5, 4.75], [11.5, 7.25], [20.5, 7.25], [20.5, 19.25], [3.5, 19.25]], [2.75, 1, 1, 2.75, 2.75, 2.75])] },
  calendar: { d: [rect(4, 5.5, 16, 15, 2.75), "M8.5 3.5v4", "M15.5 3.5v4", "M4 10.5h16"] },
  clock: { d: [circ(12, 12, 9), "M12 7v5l3.5 2"] },
  chart: { d: ["M4 4v13.25A2.75 2.75 0 0 0 6.75 20H20", "M8.5 16v-3.5", "M12.5 16V8", "M16.5 16v-6"] },
  lock: { d: [rect(5, 10.25, 14, 10, 2.75), "M8 10.25V8a4 4 0 0 1 8 0v2.25", "M12 14v2.5"] },
  eye: { d: ["M2.75 12C4.7 8 8 5.5 12 5.5S19.3 8 21.25 12C19.3 16 16 18.5 12 18.5S4.7 16 2.75 12z", circ(12, 12, 3)] },
  bell: {
    d: [
      "M6 9.75a6 6 0 0 1 12 0v4.5l1.55 2.25a.65.65 0 0 1-.53 1.02H4.98a.65.65 0 0 1-.53-1.02L6 14.25z",
      "M10.5 20a1.75 1.75 0 0 0 3 0",
    ],
  },

  /* ---------- People and conversation ---------- */
  user: { d: [circ(12, 7.5, 3.5), "M4.5 20.5a7.5 6.5 0 0 1 15 0"] },
  users: { d: [circ(9, 7.75, 3.25), "M3 20a6 5.75 0 0 1 12 0", "M15.2 4.55a3.25 3.25 0 0 1 0 6.4", "M17 14.3c2.4.6 4 2.9 4 5.7"] },
  chat: { d: ["M3.5 20V9.5a5 5 0 0 1 5-5h7a5 5 0 0 1 5 5v2.5a5 5 0 0 1-5 5H7.5z"] },
  help: { d: [circ(12, 12, 9), "M9.5 9.1a2.5 2.5 0 1 1 3.4 2.33c-.55.21-.9.74-.9 1.32v.85"], dots: [[12, 16.4, 1]] },
  info: { d: [circ(12, 12, 9), "M12 11v5.5"], dots: [[12, 7.75, 1]] },
  alert: { d: [poly([[12, 3.5], [21, 19.5], [3, 19.5]], 2), "M12 9.5v4"], dots: [[12, 16.5, 1]] },

  /* ---------- Meridian ---------- */
  verdict: {
    d: ["M3.75 6.25l1.4 1.4 2.85-3.15", "M4 12h3.5", "M4 16.75l3 3", "M7 16.75l-3 3", "M11 6h9", "M11 12h7", "M11 18.25h5"],
  },
  forecast: { d: ["M4 17.5l4.5-4.5 3.5 3 6.5-7.5", "M18.5 3.5v17"], dots: [[18.5, 8.5, 2]] },
  hardware: {
    d: [
      rect(6.5, 6.5, 11, 11, 2.25),
      rect(9.75, 9.75, 4.5, 4.5, 1),
      "M9.5 3.5v3",
      "M14.5 3.5v3",
      "M9.5 17.5v3",
      "M14.5 17.5v3",
      "M3.5 9.5h3",
      "M3.5 14.5h3",
      "M17.5 9.5h3",
      "M17.5 14.5h3",
    ],
  },

  /* ---------- The seven stages ---------- */
  idea: {
    d: [
      "M9.5 16.35c0-1.15-.58-2.05-1.5-2.85A5.75 5.75 0 1 1 16 13.5c-.92.8-1.5 1.7-1.5 2.85v.9h-5z",
      "M10.25 20.25h3.5",
    ],
  },
  target: { d: [circ(12, 12, 9), circ(12, 12, 5)], dots: [[12, 12, 1.4]] },
  positioning: { d: ["M12 4v16", "M4 12h16"], dots: [[16.5, 7.5, 2.5], [7.5, 7.75, 1.1], [7.75, 16.5, 1.1], [16.25, 16.75, 1.1]] },
  workflows: { d: [rect(3.5, 3.5, 6.5, 6.5, 1.75), circ(17.25, 6.75, 3.25), rect(14, 14, 6.5, 6.5, 1.75), "M10 6.75h4", "M17.25 10v4"] },
  mvp: { d: [rect(3, 4.5, 18, 15, 2.75), "M3 8.5h18", "M10 11.5l-2.5 2.5 2.5 2.5", "M14 11.5l2.5 2.5-2.5 2.5"] },
  deploy: {
    d: [circ(12, 12, 9), "M12 3c-2.5 2.4-3.75 5.4-3.75 9s1.25 6.6 3.75 9", "M12 3c2.5 2.4 3.75 5.4 3.75 9S14.5 18.6 12 21", "M3 12h18"],
  },
  market: {
    d: [
      "M10.5 8 18.4 4.3a1.4 1.4 0 0 1 2 1.27v10.86a1.4 1.4 0 0 1-2 1.27L10.5 14z",
      "M10.5 8H6a2.5 2.5 0 0 0-2.5 2.5v1A2.5 2.5 0 0 0 6 14h4.5",
      "M6.5 14l1.1 4.9A1.4 1.4 0 0 0 8.97 20h.36a1.4 1.4 0 0 0 1.37-1.7L9.75 14",
    ],
  },
} satisfies Record<string, Glyph>;

export type IconName = keyof typeof GLYPHS;

/** Every icon, in the order of the set. */
export const ICON_NAMES = Object.keys(GLYPHS) as IconName[];

/** The set in groups, for documentation and pickers. */
export const ICON_GROUPS: { title: string; note: string; names: IconName[] }[] = [
  {
    title: "Stages",
    note: "One for each of the seven stages, always shown with the stage name.",
    names: ["idea", "target", "positioning", "workflows", "mvp", "deploy", "market"],
  },
  {
    title: "Meridian",
    note: "Ideas only Meridian has: the verdicts, the forecast date, physical products.",
    names: ["verdict", "forecast", "hardware"],
  },
  {
    title: "Navigation",
    note: "Moving through the product and the site.",
    names: ["arrow-right", "arrow-left", "arrow-up-right", "chevron-right", "chevron-left", "chevron-down", "chevron-up", "menu", "more", "home", "search"],
  },
  {
    title: "Actions",
    note: "Things a person does. Each one has a single meaning.",
    names: [
      "plus",
      "minus",
      "close",
      "check",
      "edit",
      "trash",
      "copy",
      "link",
      "share",
      "download",
      "upload",
      "filter",
      "settings",
      "send",
      "attachment",
      "replay",
      "play",
      "pause",
    ],
  },
  { title: "Objects", note: "Things a person works with.", names: ["file", "folder", "calendar", "clock", "chart", "lock", "eye", "bell"] },
  { title: "People and conversation", note: "Founders, Astra's chat and the product talking back.", names: ["user", "users", "chat", "help", "info", "alert"] },
];

/** The icon for each stage, keyed by `Stage.short` in app/_brand/content.ts. */
export const STAGE_ICON: Record<string, IconName> = {
  idea: "idea",
  users: "target",
  positioning: "positioning",
  workflows: "workflows",
  mvp: "mvp",
  deploy: "deploy",
  market: "market",
};

/** The icon's shapes alone, in 24-unit coordinates, for drawing inside another SVG. */
export function IconPaths({ name, dotScale = 1 }: { name: IconName; dotScale?: number }) {
  const g: Glyph = GLYPHS[name];
  return (
    <g transform={g.t}>
      {g.d?.map((d, i) => (
        <path key={i} d={d} />
      ))}
      {g.dots?.map(([cx, cy, r], i) => (
        <circle key={`d${i}`} cx={cx} cy={cy} r={r * dotScale} fill="currentColor" stroke="none" />
      ))}
    </g>
  );
}

export type IconProps = {
  name: IconName;
  /** Rendered size in px. 20 in dense UI, 24 elsewhere. */
  size?: number;
  /** Rendered stroke width in px. 1.5 by default at every size. */
  weight?: number;
  /** Give a label when the icon stands alone and carries meaning; otherwise it is hidden from screen readers. */
  label?: string;
  className?: string;
  style?: CSSProperties;
};

export function Icon({ name, size = 24, weight = 1.5, label, className, style }: IconProps) {
  const sw = (weight * 24) / size;
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={sw}
      strokeLinecap="round"
      strokeLinejoin="round"
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      focusable="false"
      className={className}
      style={{ flex: "none", ...style }}
    >
      <IconPaths name={name} dotScale={sw / 1.5} />
    </svg>
  );
}
