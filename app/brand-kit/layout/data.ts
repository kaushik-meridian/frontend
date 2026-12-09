import { ROUNDED, SPACING } from "../colour/design-source";

/*
 * The layout chapter's data, written once. Token values (spacing, radius)
 * are read from DESIGN.md through design-source; everything else here is
 * taken from DESIGN.md's Layout, Breakpoints, Responsive, Shapes and
 * Elevation sections.
 */

const px = (list: { token: string; px: number }[], token: string) => {
  const t = list.find((x) => x.token === token);
  if (!t) throw new Error(`DESIGN.md has no token "${token}"`);
  return t.px;
};
export const space = (token: string) => px(SPACING, token);
export const radius = (token: string) => px(ROUNDED, token);

/* ---------- Grid ---------- */

const columns = 12;
const gap = 20;
const content = 1312;
const reference = 1440;
const column = (content - (columns - 1) * gap) / columns;

export const GRID = {
  columns,
  gap,
  content,
  reference,
  column,
  /** The smallest margin a page may have: the gutter token. */
  minMargin: space("gutter"),
  /** At 1440 the content has reached its cap, so the margin is what is left. */
  margin: (reference - content) / 2,
  /** Width of a span of n columns, gaps included. */
  span: (n: number) => n * column + (n - 1) * gap,
};

/** Spans used by the section drawn over the grid, and by the span chart. */
export type Span = { id: string; label: string; from: number; to: number; rows?: number; note: string };

export const SPANS: Span[] = [
  { id: "headline", label: "Headline", from: 1, to: 8, note: "Eight columns: wide enough for display-lg on two lines." },
  { id: "lead", label: "Lead paragraph", from: 1, to: 5, note: "Five columns keep body-lg near 60 characters a line." },
  { id: "tall", label: "Bento, large tile", from: 1, to: 7, rows: 2, note: "Seven columns, spanning two rows." },
  { id: "side", label: "Bento, small tiles", from: 8, to: 12, note: "Five columns, one tile per row." },
];

export const spanOf = (id: string) => {
  const s = SPANS.find((x) => x.id === id);
  if (!s) throw new Error(`No span "${id}"`);
  return s;
};

/* ---------- Breakpoints ---------- */

export type Breakpoint = {
  name: string;
  min: number;
  cols: number;
  gutter: number;
  /** null: auto, content held at 1312. */
  margin: number | null;
  /** The screen drawn for it. */
  screen: [number, number];
  change: string;
  designed: boolean;
};

export const BREAKPOINTS: Breakpoint[] = [
  { name: "Phone", min: 0, cols: 4, gutter: 16, margin: 20, screen: [390, 844], change: "Not designed yet.", designed: false },
  { name: "Tablet", min: 768, cols: 8, gutter: 20, margin: 32, screen: [768, 1024], change: "Bento drops to two columns.", designed: true },
  { name: "Laptop", min: 1024, cols: 12, gutter: 20, margin: 40, screen: [1024, 768], change: "Twelve columns on 40px margins.", designed: true },
  { name: "Desktop", min: 1280, cols: 12, gutter: 20, margin: 56, screen: [1440, 900], change: "The reference layout, drawn at 1440.", designed: true },
  { name: "Wide", min: 1600, cols: 12, gutter: 24, margin: null, screen: [1920, 1080], change: "Content stays 1312px; grounds and gradients bleed to the edges.", designed: true },
];

/* ---------- Spacing ---------- */

const SPACE_USE: Record<string, string> = {
  xxs: "The speaker's name above a chat bubble's text; hairline nudges inside tags.",
  xs: "A label to its input; an icon to its words inside a button.",
  sm: "Between chat bubbles; the prompt's text to its send button; the note under the prompt.",
  md: "The inside of an input, left and right.",
  lg: "A button's sides; the prompt's left edge; the inside of a compact card; a headline to its lead.",
  xl: "The orange band's top; between groups inside one card.",
  xxl: "A section's headline block to its cards.",
  xxxl: "Between blocks inside a section.",
  gutter: "The page margin, at least, from desktop up; in the v2 noon split, the distance content keeps from the line.",
  section: "Above and below every section of the website.",
};

export const SPACE = SPACING.map((s) => {
  const use = SPACE_USE[s.token];
  if (!use) throw new Error(`No use written for spacing "${s.token}"`);
  return { ...s, units: s.px / 4, use };
});

/** DESIGN.md `components.product-card.padding` (34px 36px): the one inset off the 4px scale. */
export const CARD_PAD = { y: 34, x: 36 };

/* ---------- Shape ---------- */

const RADIUS_USE: Record<string, { use: string; family: "soft" | "square" }> = {
  none: { use: "Build sheets, the orange band, highlighter marks, slides", family: "square" },
  xs: { use: "Spec-table tags, bars in charts", family: "soft" },
  sm: { use: "Small inner panels, thumbnails", family: "soft" },
  md: { use: "Inputs, inner cards, menus", family: "soft" },
  lg: { use: "Chat bubbles, compact product cards, example product screens", family: "soft" },
  xl: { use: "Product cards on the website", family: "soft" },
  pill: { use: "Buttons, the prompt bar, tags, defer and kill pills", family: "soft" },
  full: { use: "Send button, stage steps, avatars, the logo mark", family: "soft" },
};

export const RADII = ROUNDED.map((r) => {
  const u = RADIUS_USE[r.token];
  if (!u) throw new Error(`No use written for radius "${r.token}"`);
  return { ...r, ...u };
});

/* ---------- Depth ---------- */

export type Level = { id: "flat" | "hairline" | "card" | "lifted" | "prompt" | "glow"; name: string; recipe: string; use: string };

export const DEPTH: Level[] = [
  { id: "flat", name: "Flat", recipe: "None", use: "Sections, sheets, nav, footer" },
  { id: "hairline", name: "Hairline", recipe: "1px rule", use: "Inputs, list dividers, tables" },
  { id: "card", name: "Card", recipe: "0 0 0 1px ink at 6%, plus 0 40px 70px −40px ink at 28%", use: "Product cards on paper" },
  { id: "lifted", name: "Lifted", recipe: "0 30px 60px −20px ink at 45%", use: "A product piece on indigo or over the line" },
  { id: "prompt", name: "Prompt", recipe: "0 0 0 1px ink at 8%, plus 0 24px 50px −24px ink at 35%", use: "The prompt bar" },
  { id: "glow", name: "Glow", recipe: "0 0 22px 3px white at 60%", use: "The noon line only" },
];

/* ---------- Rhythm ---------- */

export type RhythmGround = "split" | "haze" | "mist" | "paper" | "indigo" | "sheet" | "dusk";

export const RHYTHM: { ground: RhythmGround; section: string; line: string; groundName: string; why: string; h: number }[] = [
  { ground: "split", section: "Hero", line: "Build anything.", groundName: "Dawn and noon (v2, on hold)", why: "The v2 split and the line, kept until the founders choose the hero.", h: 176 },
  { ground: "haze", section: "How it works", line: "Seven stages, one chat.", groundName: "Haze", why: "A working section: the stages on white cards.", h: 112 },
  { ground: "mist", section: "Showcases", line: "MVP shipped. Pilot live.", groundName: "Mist", why: "A quieter ground under a row of real products.", h: 104 },
  { ground: "paper", section: "Verdicts", line: "Know your idea, before you build.", groundName: "Paper", why: "Plain paper, so the lime and lilac marks carry the section.", h: 104 },
  { ground: "indigo", section: "The date", line: "The Revenue Viability Date", groundName: "Indigo field", why: "The one indigo field on the page.", h: 112 },
  { ground: "sheet", section: "Hardware", line: "Coming with Armature Labs", groundName: "Build sheet", why: "Ruled sheet and the orange band: something physical.", h: 104 },
  { ground: "dusk", section: "Close", line: "An idea is all you need.", groundName: "Dusk", why: "The end of the day, and the prompt again.", h: 136 },
];
