import { ICON_SETS, type IconSet } from "../../_ds/icon-lib";

/*
 * The icon libraries compared in chapter 7.1. Each maps the same nineteen
 * concepts to its own icon names, as shipped: no edits, no stroke changes.
 */

export const CONCEPTS = [
  { id: "idea", label: "Idea" },
  { id: "send", label: "Send" },
  { id: "build", label: "Build" },
  { id: "defer", label: "Defer" },
  { id: "kill", label: "Kill" },
  { id: "calendar", label: "Date" },
  { id: "revenue", label: "Revenue" },
  { id: "chat", label: "Astra, chat" },
  { id: "ai", label: "AI" },
  { id: "check", label: "Check" },
  { id: "warning", label: "Warning" },
  { id: "settings", label: "Settings" },
  { id: "search", label: "Search" },
  { id: "user", label: "User" },
  { id: "file", label: "File" },
  { id: "chart", label: "Chart" },
  { id: "arrow-right", label: "Arrow" },
  { id: "external", label: "External link" },
  { id: "hardware", label: "Hardware" },
] as const;

export type ConceptId = (typeof CONCEPTS)[number]["id"];

export type Variant = { label: string; suffix: string };

export type Library = {
  id: string;
  name: string;
  set: IconSet;
  site: string;
  licence: string;
  /** What the licence asks of us. */
  terms: string;
  styles: string;
  /** Glyphs in one style, and the number of styles in the free package. */
  count: (set: IconSet) => { perStyle: number; styles: number };
  stroke: string;
  variants: Variant[];
  names: Record<ConceptId, string>;
  feel: string;
  pros: string[];
  cons: string[];
};

/** Visible icons only: sets keep renamed icons as hidden entries. */
const keys = (set: IconSet) =>
  Object.entries(ICON_SETS[set].icons)
    .filter(([, icon]) => !icon.hidden)
    .map(([k]) => k);
const bySuffix = (suffix: string) => (set: IconSet) => keys(set).filter((k) => k.endsWith(suffix)).length;

export const LIBRARIES: Library[] = [
  {
    id: "phosphor",
    name: "Phosphor",
    set: "ph",
    site: "phosphoricons.com",
    licence: "MIT",
    terms: "None beyond keeping the licence file.",
    styles: "Thin, light, regular, bold, fill, duotone",
    count: (set) => ({ perStyle: bySuffix("-light")(set), styles: 6 }),
    stroke: "16 on a 256 grid: 1.5px at 24, 1.25 at 20, 1px at 16",
    variants: [
      { label: "Regular", suffix: "" },
      { label: "Light", suffix: "-light" },
      { label: "Duotone", suffix: "-duotone" },
    ],
    names: {
      idea: "lightbulb",
      send: "paper-plane-tilt",
      build: "hammer",
      defer: "hourglass-medium",
      kill: "x-circle",
      calendar: "calendar-blank",
      revenue: "coins",
      chat: "chat-circle",
      ai: "sparkle",
      check: "check",
      warning: "warning",
      settings: "gear-six",
      search: "magnifying-glass",
      user: "user",
      file: "file-text",
      chart: "chart-bar",
      "arrow-right": "arrow-right",
      external: "arrow-square-out",
      hardware: "cpu",
    },
    feel: "Calm, even and complete",
    pros: [
      "Six weights of the same drawing: regular for UI, light for large sizes, all in step",
      "Every concept Meridian needs, with no gaps and few near-duplicates",
      "Open, round geometry that sits well beside wide Archivo",
    ],
    cons: [
      "Popular: on its own it will not look ours, so colour and spacing must",
      "Filled outlines, so stroke weight is set by choosing a weight, not a number",
    ],
  },
  {
    id: "hugeicons",
    name: "Hugeicons",
    set: "hugeicons",
    site: "hugeicons.com",
    licence: "MIT (free set)",
    terms: "Free stroke-rounded set only; the other eight styles are paid.",
    styles: "Stroke rounded (free); eight more styles in Pro",
    count: (set) => ({ perStyle: keys(set).length, styles: 1 }),
    stroke: "1.5px on a 24 grid",
    variants: [{ label: "Stroke rounded", suffix: "" }],
    names: {
      idea: "idea-01",
      send: "sent",
      build: "hammer",
      defer: "hourglass",
      kill: "cancel-circle",
      calendar: "calendar-03",
      revenue: "coins-01",
      chat: "bubble-chat",
      ai: "ai-magic",
      check: "tick-02",
      warning: "alert-02",
      settings: "settings-02",
      search: "search-01",
      user: "user",
      file: "file-02",
      chart: "analytics-01",
      "arrow-right": "arrow-right-02",
      external: "link-square-02",
      hardware: "cpu",
    },
    feel: "Current, friendly, busy",
    pros: ["The largest free line set, with many AI-specific icons", "Soft rounded ends match the pill buttons"],
    cons: [
      "Detail-heavy: rays, dots and inner frames blur into texture at 16px",
      "Numbered variants (calendar-01 to -05) make every pick a search",
      "One free style; duotone, solid and bulk are paid, so no lighter weight for large sizes",
    ],
  },
  {
    id: "solar",
    name: "Solar",
    set: "solar",
    site: "480 Design, on Figma Community",
    licence: "CC BY 4.0",
    terms: "Credit 480 Design wherever the icons ship (a line in the colophon or licences page).",
    styles: "Linear, outline, broken, line duotone, bold, bold duotone",
    count: (set) => ({ perStyle: bySuffix("-linear")(set), styles: 6 }),
    stroke: "1.5px on a 24 grid",
    variants: [
      { label: "Linear", suffix: "-linear" },
      { label: "Bold duotone", suffix: "-bold-duotone" },
    ],
    names: {
      idea: "lightbulb",
      send: "plain-2",
      build: "sledgehammer",
      defer: "hourglass",
      kill: "close-circle",
      calendar: "calendar",
      revenue: "coins",
      chat: "chat-round-line",
      ai: "stars-minimalistic",
      check: "check",
      warning: "danger-triangle",
      settings: "settings",
      search: "magnifer",
      user: "user",
      file: "document-text",
      chart: "chart-2",
      "arrow-right": "arrow-right",
      external: "square-arrow-right-up",
      hardware: "cpu",
    },
    feel: "Soft, polished, a little decorative",
    pros: [
      "The most finished drawing here: soft corners, careful optical balance",
      "Bold duotone is the richest marketing style of the five",
    ],
    cons: [
      "Attribution required (CC BY), unlike the MIT sets",
      "Odd names (magnifer, plain for a paper plane) and a few near matches, such as a sledgehammer for build",
      "Rounded squares and inner details read busy at 16px",
    ],
  },
  {
    id: "iconoir",
    name: "Iconoir",
    set: "iconoir",
    site: "iconoir.com",
    licence: "MIT",
    terms: "None beyond keeping the licence file.",
    styles: "Regular; solid for a few hundred",
    count: (set) => ({ perStyle: keys(set).filter((k) => !k.endsWith("-solid")).length, styles: 2 }),
    stroke: "1.5px on a 24 grid",
    variants: [{ label: "Regular", suffix: "" }],
    names: {
      idea: "light-bulb",
      send: "send-diagonal",
      build: "hammer",
      defer: "hourglass",
      kill: "xmark-circle",
      calendar: "calendar",
      revenue: "coins",
      chat: "chat-bubble",
      ai: "sparks",
      check: "check",
      warning: "warning-triangle",
      settings: "settings",
      search: "search",
      user: "user",
      file: "page",
      chart: "graph-up",
      "arrow-right": "arrow-right",
      external: "open-new-window",
      hardware: "cpu",
    },
    feel: "Light, editorial, sparse",
    pros: ["Thin, airy drawing with an editorial feel", "Small and consistent; one designer's hand"],
    cons: [
      "Smallest set, about 1,400 icons: enough for a website, thin for a whole product (no bar chart, for one)",
      "One weight, so nothing heavier for 16px or lighter for display",
    ],
  },
  {
    id: "lucide",
    name: "Lucide",
    set: "lucide",
    site: "lucide.dev",
    licence: "ISC",
    terms: "None beyond keeping the licence file.",
    styles: "One style; stroke width adjustable in code",
    count: (set) => ({ perStyle: keys(set).length, styles: 1 }),
    stroke: "2px on a 24 grid",
    variants: [{ label: "Regular", suffix: "" }],
    names: {
      idea: "lightbulb",
      send: "send",
      build: "hammer",
      defer: "hourglass",
      kill: "circle-x",
      calendar: "calendar",
      revenue: "coins",
      chat: "message-circle",
      ai: "sparkles",
      check: "check",
      warning: "triangle-alert",
      settings: "settings",
      search: "search",
      user: "user",
      file: "file-text",
      chart: "chart-column",
      "arrow-right": "arrow-right",
      external: "external-link",
      hardware: "cpu",
    },
    feel: "Plain, sturdy, everywhere",
    pros: ["Clear and complete; the default in shadcn/ui, so engineers know it", "Stroke can be set in code"],
    cons: ["The default look of AI products in 2026: it would make Meridian look like everyone else", "2px strokes are heavier than Archivo's text"],
  },
];

/** The icon name for a concept in one variant of a library. */
export const nameFor = (lib: Library, v: Variant, concept: ConceptId) => `${lib.names[concept]}${v.suffix}`;
