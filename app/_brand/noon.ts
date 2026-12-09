import type { CSSProperties } from "react";

/*
 * Meridian brand palette v2: "Noon".
 *
 * One rule: every colour has one job and one place.
 *  - Core: Noon Line's paper, ink and cobalt carry the brand everywhere.
 *  - Light: One Light's colours, used only inside background gradients.
 *    Never a fill, a button, a border or text.
 *  - Marks: The Edit's lime and lilac, used only inside product pieces that
 *    show how Meridian works (a feature kept, a feature deferred).
 *  - Band: one orange, from a ruled build sheet, used only where something
 *    physical is being made (the Armature Labs section).
 *
 * Contrast, measured: ink on paper 17.3, ink-2 on paper 6.9, white on cobalt
 * 6.3, cobalt on paper 5.8, ink on orange 5.7 (white on orange is 3.3: never
 * use it for text), ink on lime 15.0, ink on lilac 11.3.
 */

export const NOON = {
  core: {
    paper: "#F3F5FA",
    mist: "#E6EBF7",
    surface: "#FFFFFF",
    ink: "#0B1026",
    ink2: "#4B5372",
    rule: "#D5DBE8",
    cobalt: "#2449F5",
    cobaltDeep: "#1630C9",
    onCobalt: "#FFFFFF",
    line: "#FFFFFF",
  },
  light: {
    apricot: "#FAD3BC",
    peach: "#F7B08A",
    rose: "#FF4F8B",
    lavender: "#D6D2FF",
    sky: "#86D6F8",
  },
  marks: {
    lime: "#D8F25A",
    lilac: "#CBC2F5",
  },
  band: {
    orange: "#FB521A",
    sheet: "#EEF0F3",
    sheetRule: "#C7CCD6",
  },
} as const;

/** The gradients the light colours may appear in. Nothing else uses them. */
export const GRADIENTS = {
  /** Before: paper warmed by first light. Heroes and the a.m. side. */
  dawn: [
    "radial-gradient(55% 75% at 12% 16%, var(--n-apricot) 0%, transparent 70%)",
    "radial-gradient(42% 55% at 64% 36%, color-mix(in srgb, var(--n-rose) 26%, transparent) 0%, transparent 72%)",
    "radial-gradient(62% 70% at 94% 96%, var(--n-lavender) 0%, transparent 72%)",
    "var(--n-paper)",
  ].join(", "),
  /** After: cobalt with light falling on it. Keeps white text above 4.5 to 1. */
  noon: [
    "radial-gradient(48% 60% at 88% 0%, color-mix(in srgb, var(--n-sky) 42%, transparent) 0%, transparent 70%)",
    "radial-gradient(52% 62% at 8% 100%, color-mix(in srgb, var(--n-lavender) 30%, transparent) 0%, transparent 72%)",
    "var(--n-cobalt)",
  ].join(", "),
  /** A quiet wash for working sections. */
  haze: [
    "radial-gradient(50% 60% at 96% 0%, color-mix(in srgb, var(--n-lavender) 70%, transparent) 0%, transparent 70%)",
    "radial-gradient(45% 55% at 0% 100%, color-mix(in srgb, var(--n-apricot) 60%, transparent) 0%, transparent 70%)",
    "var(--n-paper)",
  ].join(", "),
  /** The end of the day: the close. */
  dusk: [
    "radial-gradient(70% 90% at 52% 115%, color-mix(in srgb, var(--n-rose) 46%, transparent) 0%, transparent 70%)",
    "radial-gradient(55% 80% at 6% 92%, var(--n-apricot) 0%, transparent 72%)",
    "radial-gradient(55% 80% at 98% 62%, var(--n-lavender) 0%, transparent 72%)",
    "var(--n-paper)",
  ].join(", "),
} as const;

/** The palette as CSS custom properties (--n-…), for a style attribute. */
export function noonVars(): CSSProperties {
  const { core, light, marks, band } = NOON;
  return {
    "--n-paper": core.paper,
    "--n-mist": core.mist,
    "--n-surface": core.surface,
    "--n-ink": core.ink,
    "--n-ink-2": core.ink2,
    "--n-rule": core.rule,
    "--n-cobalt": core.cobalt,
    "--n-cobalt-deep": core.cobaltDeep,
    "--n-on-cobalt": core.onCobalt,
    "--n-line": core.line,
    "--n-apricot": light.apricot,
    "--n-peach": light.peach,
    "--n-rose": light.rose,
    "--n-lavender": light.lavender,
    "--n-sky": light.sky,
    "--n-lime": marks.lime,
    "--n-lilac": marks.lilac,
    "--n-orange": band.orange,
    "--n-sheet": band.sheet,
    "--n-sheet-rule": band.sheetRule,
    "--n-dawn": GRADIENTS.dawn,
    "--n-noon": GRADIENTS.noon,
    "--n-haze": GRADIENTS.haze,
    "--n-dusk": GRADIENTS.dusk,
  } as CSSProperties;
}
