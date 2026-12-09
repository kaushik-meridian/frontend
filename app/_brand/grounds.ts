/*
 * The four CSS grounds (dawn, noon, haze, dusk): soft corner light on paper or indigo.
 * The same recipes as `.dawn` `.noon` `.haze` `.dusk` in app/_ds/ds.module.css, written with
 * short names (--n-x is --color-light-x; paper, indigo and rim are core tokens) so the colour
 * chapter can read and describe them. Keep the two in step. No streaks, no central light:
 * light sits in the corners and fades out; content sits on top.
 */
export const GROUNDS = {
  /** Paper warmed by first light. Heroes, title slides. */
  dawn: [
    "radial-gradient(55% 75% at 12% 16%, var(--n-peach) 0%, transparent 70%)",
    "radial-gradient(42% 55% at 64% 36%, color-mix(in srgb, var(--n-rim) 22%, transparent) 0%, transparent 72%)",
    "radial-gradient(62% 70% at 94% 96%, var(--n-lavender) 0%, transparent 72%)",
    "var(--n-paper)",
  ].join(", "),
  /** Indigo with light falling on it. White text stays above 4.5 to 1 outside the top-right bloom. */
  noon: [
    "radial-gradient(48% 60% at 88% 0%, color-mix(in srgb, var(--n-sky) 42%, transparent) 0%, transparent 70%)",
    "radial-gradient(52% 62% at 8% 100%, color-mix(in srgb, var(--n-lavender) 30%, transparent) 0%, transparent 72%)",
    "var(--n-indigo)",
  ].join(", "),
  /** A quiet wash for working sections. */
  haze: [
    "radial-gradient(50% 60% at 96% 0%, color-mix(in srgb, var(--n-lavender) 70%, transparent) 0%, transparent 70%)",
    "radial-gradient(45% 55% at 0% 100%, color-mix(in srgb, var(--n-peach) 60%, transparent) 0%, transparent 70%)",
    "var(--n-paper)",
  ].join(", "),
  /** Late light rising from below. Closing sections, the last slide. */
  dusk: [
    "radial-gradient(70% 90% at 52% 115%, color-mix(in srgb, var(--n-rim) 40%, transparent) 0%, transparent 70%)",
    "radial-gradient(55% 80% at 6% 92%, var(--n-peach) 0%, transparent 72%)",
    "radial-gradient(55% 80% at 98% 62%, var(--n-lavender) 0%, transparent 72%)",
    "var(--n-paper)",
  ].join(", "),
};

/**
 * Dusk in two layers (`.duskSides`, `.duskRim` in app/_ds/ds.module.css), for a close whose light
 * moves. The same layers as `GROUNDS.dusk`, without its paper: over paper, sides then rim (the rim
 * on top) paint exactly `dusk`. Keep these in step with `dusk` above.
 */
export const DUSK_LAYERS = {
  sides: [
    "radial-gradient(55% 80% at 6% 92%, var(--n-peach) 0%, transparent 72%)",
    "radial-gradient(55% 80% at 98% 62%, var(--n-lavender) 0%, transparent 72%)",
  ].join(", "),
  rim: "radial-gradient(70% 90% at 52% 115%, color-mix(in srgb, var(--n-rim) 40%, transparent) 0%, transparent 70%)",
};

/** The CSS custom property a short name stands for. */
export const groundToken = (n: string) => (n === "paper" || n === "indigo" || n === "rim" ? n : `light-${n}`);
