import type { CSSProperties } from "react";

/*
 * The four brand palettes and the four component looks, one of each per mood.
 *
 * A palette is colour only. A look is everything else a component needs to
 * know: corner sizes, borders, shadows, the weight of the display type. They
 * are kept apart so any palette can be tried with any look.
 *
 * Every value here was read from a mood's first screen as built, then filled
 * out to cover the roles a whole site needs. Change a value here and every
 * section and component that uses the tokens follows.
 */

export type ThemeId = 1 | 2 | 3 | 4;

export type Palette = {
  id: ThemeId;
  name: string;
  /** What colour means in this mood, in one line. */
  rule: string;
  colors: {
    /** Page background. */
    ground: string;
    /** A second, quieter ground for alternate sections. */
    ground2: string;
    /** Cards, tiles and inputs. */
    surface: string;
    /** Main text. */
    ink: string;
    /** Secondary text. At least 4.5 to 1 on ground. */
    ink2: string;
    /** Hairlines and quiet borders. */
    rule: string;
    /** Primary buttons. */
    action: string;
    onAction: string;
    /** The brand colour: the one a visitor remembers. */
    brand: string;
    onBrand: string;
    /** A pale tint of brand for large quiet areas. */
    brandSoft: string;
    /** A second voice. */
    accent: string;
    onAccent: string;
    /** One saturated ground for a single strong section. */
    field: string;
    onField: string;
    /** The three verdicts Astra gives a feature. */
    build: string;
    onBuild: string;
    defer: string;
    onDefer: string;
    kill: string;
    onKill: string;
    /** Five colours for things people built: tiles, charts, illustration. */
    tiles: [string, string, string, string, string];
    /** Keyboard focus ring. */
    focus: string;
  };
  /** Things to know before using it. */
  notes: string[];
};

export type Look = {
  id: ThemeId;
  name: string;
  /** How components are finished in this mood, in one line. */
  rule: string;
  radiusCard: string;
  radiusControl: string;
  radiusTag: string;
  borderCard: string;
  shadowCard: string;
  shadowControl: string;
  displayWeight: number;
  /** "none" or "lowercase": how small labels are cased. Never capitals. */
  labelCase: "none" | "lowercase";
  /** Space between neighbouring tiles. */
  gap: string;
  /** A surface texture components may add: none, grain, dots or pixels. */
  texture: "none" | "grain" | "dots" | "pixels";
};

export const PALETTES: Record<ThemeId, Palette> = {
  1: {
    id: 1,
    name: "One Light",
    rule: "One field and one light. Colour is light, never ink, and nothing is darker than the type.",
    colors: {
      ground: "#FAD3BC",
      ground2: "#FBDDCD",
      surface: "#FFE3EB",
      ink: "#2A1CA3",
      ink2: "#5A4FBF",
      rule: "#D5B2B8",
      action: "#2A1CA3",
      onAction: "#FFFFFF",
      brand: "#FF4F8B",
      onBrand: "#2A1CA3",
      brandSoft: "#FFC9DA",
      accent: "#D6D2FF",
      onAccent: "#2A1CA3",
      field: "#86D6F8",
      onField: "#2A1CA3",
      build: "#FF4F8B",
      onBuild: "#2A1CA3",
      defer: "#D6D2FF",
      onDefer: "#2A1CA3",
      kill: "#2A1CA3",
      onKill: "#FFE3EB",
      tiles: ["#FF4F8B", "#86D6F8", "#D6D2FF", "#F3A47C", "#F3A9DA"],
      focus: "#2A1CA3",
    },
    notes: [
      "Indigo on the pink is 3.8 to 1: large type only. Small text sits on the pale core (surface) or the ground.",
      "Verdicts are lights: build is lit, defer is dim, kill is off.",
      "The ground changes with the room: apricot here, with cyan, lavender and rose as the other rooms.",
    ],
  },
  2: {
    id: 2,
    name: "The Date",
    rule: "Grey, white and black, and one vermilion that appears only where time counts.",
    colors: {
      ground: "#E4E6E9",
      ground2: "#F4F5F7",
      surface: "#FFFFFF",
      ink: "#0B0C0E",
      ink2: "#575C64",
      rule: "#C3C7CD",
      action: "#0B0C0E",
      onAction: "#FFFFFF",
      brand: "#FF4A1C",
      onBrand: "#0B0C0E",
      brandSoft: "#FFE7DF",
      accent: "#FFB39C",
      onAccent: "#0B0C0E",
      field: "#FF4A1C",
      onField: "#0B0C0E",
      build: "#FF4A1C",
      onBuild: "#0B0C0E",
      defer: "#FFB39C",
      onDefer: "#0B0C0E",
      kill: "#0B0C0E",
      onKill: "#FFFFFF",
      tiles: ["#FF4A1C", "#FFB39C", "#FFE7DF", "#FFFFFF", "#0B0C0E"],
      focus: "#0B0C0E",
    },
    notes: [
      "Text on vermilion is black (5.8 to 1). White on vermilion is 3.4 to 1 and is not used.",
      "The grey must stay cool. Warmed up, it becomes a competitor's off-white with orange.",
      "No second accent and no green.",
    ],
  },
  3: {
    id: 3,
    name: "Noon Line",
    rule: "Before the line an idea has no colour of its own. After it, everything has one.",
    colors: {
      ground: "#EEF2FA",
      ground2: "#DBE3F7",
      surface: "#FFFFFF",
      ink: "#0B1026",
      ink2: "#4A5478",
      rule: "#D3DBEC",
      action: "#2449F5",
      onAction: "#FFFFFF",
      brand: "#2449F5",
      onBrand: "#FFFFFF",
      brandSoft: "#DBE3F7",
      accent: "#D8F25A",
      onAccent: "#0B1026",
      field: "#2449F5",
      onField: "#FFFFFF",
      build: "#D8F25A",
      onBuild: "#0B1026",
      defer: "#C9B8FF",
      onDefer: "#0B1026",
      kill: "#0B1026",
      onKill: "#FFFFFF",
      tiles: ["#FF5FA2", "#FF7A59", "#D8F25A", "#7DD3FF", "#C9B8FF"],
      focus: "#0B1026",
    },
    notes: [
      "White on cobalt is 6.3 to 1. The cobalt is flat and bright, never navy and never a gradient.",
      "The five tile colours belong to things people built. They are not used for interface chrome.",
      "On the cobalt field the focus ring is white.",
    ],
  },
  4: {
    id: 4,
    name: "The Edit",
    rule: "Paper, ink and three marks. Colour always means a decision has been made.",
    colors: {
      ground: "#F1EFF9",
      ground2: "#E8E4F4",
      surface: "#FFFFFF",
      ink: "#111114",
      ink2: "#5B5A69",
      rule: "#D9D5EA",
      action: "#111114",
      onAction: "#FFFFFF",
      brand: "#DDF25A",
      onBrand: "#111114",
      brandSoft: "#F0F9B8",
      accent: "#CDC5EA",
      onAccent: "#111114",
      field: "#DDF25A",
      onField: "#111114",
      build: "#DDF25A",
      onBuild: "#111114",
      defer: "#CDC5EA",
      onDefer: "#111114",
      kill: "#111114",
      onKill: "#FFFFFF",
      tiles: ["#DDF25A", "#CDC5EA", "#111114", "#FFFFFF", "#B5B6BE"],
      focus: "#111114",
    },
    notes: [
      "Lime is a marker, not a paint: it sits behind words that were kept.",
      "Cut words are grey #B5B6BE, 2.9 to 1 on the paper. That is deliberate and only ever used on struck text.",
      "Shares its lime and lilac with Noon Line almost exactly, so the two moods can be combined.",
    ],
  },
};

export const LOOKS: Record<ThemeId, Look> = {
  1: {
    id: 1,
    name: "Lit",
    rule: "Soft shapes that glow. No borders, no cast shadows: a lit thing has a halo.",
    radiusCard: "40px",
    radiusControl: "999px",
    radiusTag: "999px",
    borderCard: "0 solid transparent",
    shadowCard:
      "0 0 0 1px color-mix(in srgb, var(--m-brand) 22%, transparent), 0 18px 60px color-mix(in srgb, var(--m-brand) 30%, transparent)",
    shadowControl: "0 0 28px color-mix(in srgb, var(--m-brand) 42%, transparent)",
    displayWeight: 400,
    labelCase: "none",
    gap: "28px",
    texture: "grain",
  },
  2: {
    id: 2,
    name: "Machine",
    rule: "Matte tiles on one sheet with tight gaps and a short hard shadow straight down, as at noon.",
    radiusCard: "22px",
    radiusControl: "999px",
    radiusTag: "7px",
    borderCard: "0 solid transparent",
    shadowCard: "0 3px 0 color-mix(in srgb, var(--m-ink) 16%, transparent)",
    shadowControl: "0 3px 0 color-mix(in srgb, var(--m-ink) 30%, transparent)",
    displayWeight: 500,
    labelCase: "lowercase",
    gap: "10px",
    texture: "none",
  },
  3: {
    id: 3,
    name: "Line",
    rule: "Flat tiles with a crisp shadow straight down, and one upright line that everything is measured from.",
    radiusCard: "16px",
    radiusControl: "999px",
    radiusTag: "8px",
    borderCard: "0 solid transparent",
    shadowCard: "0 8px 0 color-mix(in srgb, var(--m-ink) 14%, transparent)",
    shadowControl: "0 0 0 0 transparent",
    displayWeight: 400,
    labelCase: "none",
    gap: "20px",
    texture: "pixels",
  },
  4: {
    id: 4,
    name: "Paper",
    rule: "Square paper cards with an ink outline, pills for anything that was decided, and no shadows.",
    radiusCard: "6px",
    radiusControl: "999px",
    radiusTag: "4px",
    borderCard: "1.5px solid var(--m-ink)",
    shadowCard: "0 0 0 0 transparent",
    shadowControl: "0 0 0 6px color-mix(in srgb, var(--m-ink) 10%, transparent)",
    displayWeight: 400,
    labelCase: "none",
    gap: "16px",
    texture: "dots",
  },
};

export const THEME_IDS: ThemeId[] = [1, 2, 3, 4];

export function isThemeId(value: unknown): value is ThemeId {
  return value === 1 || value === 2 || value === 3 || value === 4;
}

/**
 * The CSS custom properties for one palette and one look. Spread the result
 * into a `style` attribute, or use <ThemeScope>. Everything inside can then
 * use var(--m-ground), var(--m-ink), var(--m-r-card) and so on.
 */
export function themeVars(palette: ThemeId, look: ThemeId = palette): CSSProperties {
  const c = PALETTES[palette].colors;
  const l = LOOKS[look];
  const vars: Record<string, string | number> = {
    "--m-ground": c.ground,
    "--m-ground-2": c.ground2,
    "--m-surface": c.surface,
    "--m-ink": c.ink,
    "--m-ink-2": c.ink2,
    "--m-rule": c.rule,
    "--m-action": c.action,
    "--m-on-action": c.onAction,
    "--m-brand": c.brand,
    "--m-on-brand": c.onBrand,
    "--m-brand-soft": c.brandSoft,
    "--m-accent": c.accent,
    "--m-on-accent": c.onAccent,
    "--m-field": c.field,
    "--m-on-field": c.onField,
    "--m-build": c.build,
    "--m-on-build": c.onBuild,
    "--m-defer": c.defer,
    "--m-on-defer": c.onDefer,
    "--m-kill": c.kill,
    "--m-on-kill": c.onKill,
    "--m-tile-1": c.tiles[0],
    "--m-tile-2": c.tiles[1],
    "--m-tile-3": c.tiles[2],
    "--m-tile-4": c.tiles[3],
    "--m-tile-5": c.tiles[4],
    "--m-focus": c.focus,
    "--m-r-card": l.radiusCard,
    "--m-r-control": l.radiusControl,
    "--m-r-tag": l.radiusTag,
    "--m-border-card": l.borderCard,
    "--m-shadow-card": l.shadowCard,
    "--m-shadow-control": l.shadowControl,
    "--m-display-weight": l.displayWeight,
    "--m-label-case": l.labelCase,
    "--m-gap": l.gap,
  };
  return vars as CSSProperties;
}
