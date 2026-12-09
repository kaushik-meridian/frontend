/*
 * Light presets: the One Light pairs (a field and one light), drawn by LightField.
 * Provisional colours from mood 1 (design/12-moods.md); the v3 palette replaces them.
 */

export type RoomSpec = {
  mode: "room";
  wallTop: string;
  wallMid: string;
  floorFar: string;
  floorNear: string;
  core: string;
  rim: string;
  horizon?: number;
  aperture?: { x?: number; y?: number; w?: number; h?: number; r?: number };
  bloom?: number;
  glow?: number;
  pool?: number;
  /** Edge softness of the opening, in height units: 0.012 is crisp, 0.06 melts into the wall. */
  soft?: number;
  /** Turn the opening into a cuboid: the side face's width and rise, in height units (pins 43, 44). */
  depth?: [number, number];
  steps?: number;
  grain?: number;
  vignette?: number;
};

export type AuraSpec = {
  mode: "aura";
  base: string;
  baseWeight?: number;
  points: { x: number; y: number; r: number; c: string; w?: number }[];
  grain?: number;
  vignette?: number;
  steps?: number;
};

export type BandsSpec = {
  mode: "bands";
  field: string;
  outer: string;
  inner: string;
  shade?: string;
  x?: number;
  y?: number;
  a?: number;
  b?: number;
  angle?: number;
  halo?: number;
  steps?: number;
  drift?: [number, number];
  grain?: number;
  vignette?: number;
};

export type LightSpec = RoomSpec | AuraSpec | BandsSpec;

/*
 * The light recipes of palette v3, "One Light" (DESIGN.md, design/research/colour-psychology.md).
 * Fields come from the light colours (apricot, peach, rose, core, lavender, sky); the one light is
 * Rim Light (rim) or white. Wall and floor steps are the field colour shaded toward the light.
 */
export const LIGHT: Record<string, { name: string; note: string; dark?: boolean; spec: LightSpec }> = {
  haze: {
    name: "Apricot haze",
    note: "Apricot haze with one Rim Light. The opening pair (pin 48).",
    spec: {
      mode: "room",
      wallTop: "#D8957A",
      wallMid: "#F0AE92",
      floorFar: "#F6B596",
      floorNear: "#FAD3BC",
      core: "#FF86AE",
      rim: "#FF4F8B",
      aperture: { y: 0.45, w: 0.95, h: 0.24, r: 0.07 },
      bloom: 0.2,
      glow: 0.7,
      pool: 0.4,
    },
  },
  lavender: {
    name: "Lavender room",
    note: "A lavender room with a white light (pin 49).",
    spec: {
      mode: "room",
      wallTop: "#AFA6E6",
      wallMid: "#C9C2F7",
      floorFar: "#D6D2FF",
      floorNear: "#E6E2FF",
      core: "#FFFFFF",
      rim: "#FFF1F5",
      aperture: { y: 0.44, w: 0.8, h: 0.26, r: 0.05 },
      bloom: 0.12,
      glow: 0.55,
      pool: 0.6,
    },
  },
  cyan: {
    name: "Clear cyan",
    note: "A clear cyan field with one Rim Light (pin 50).",
    spec: {
      mode: "room",
      wallTop: "#62C9EE",
      wallMid: "#7AD6F4",
      floorFar: "#90E3F7",
      floorNear: "#A9EBFA",
      core: "#FF86AE",
      rim: "#FF4F8B",
      horizon: 0.66,
      aperture: { y: 0.5, w: 0.62, h: 0.2, r: 0.06 },
      bloom: 0.18,
      glow: 0.6,
      pool: 0.18,
    },
  },
  rose: {
    name: "Rose wall",
    note: "A rose room with a warm white light: the quietest pair.",
    spec: {
      mode: "room",
      wallTop: "#E5A2AD",
      wallMid: "#F3B8C1",
      floorFar: "#F9C5CB",
      floorNear: "#FCDADD",
      core: "#FFFAF7",
      rim: "#FFF1F5",
      aperture: { y: 0.45, w: 0.7, h: 0.3, r: 0.05 },
      bloom: 0.14,
      glow: 0.6,
      pool: 0.55,
    },
  },
  cuboid: {
    name: "Cuboid",
    note: "A deep indigo room with one white cuboid of light (pins 43, 44). The cinematic moment: one highlight inside the light.",
    dark: true,
    spec: {
      mode: "room",
      wallTop: "#1E1670",
      wallMid: "#3A2FA6",
      floorFar: "#4338B4",
      floorNear: "#2C2388",
      core: "#FFFFFF",
      rim: "#F6F4FF",
      horizon: 0.74,
      bloom: 0.1,
      glow: 0.62,
      pool: 0.5,
      vignette: 0.3,
    },
  },
  skyspace: {
    name: "Skyspace",
    note: "Light stepping down in soft bands (pin 45), on a warm field.",
    spec: {
      mode: "bands",
      field: "#F6DCCB",
      outer: "#F59AB5",
      inner: "#FFF1F5",
      shade: "#F9C5CB",
      x: -0.42,
      y: 0.48,
      a: 0.62,
      b: 0.4,
      angle: -0.55,
      halo: 6,
      steps: 5,
    },
  },
  dusk: {
    name: "Dusk skyspace",
    note: "The banded light at night: plum field, rose bands. Use once, for a closing moment.",
    dark: true,
    spec: {
      mode: "bands",
      field: "#3A1745",
      outer: "#B4639C",
      inner: "#FFE3EE",
      shade: "#E9A6CF",
      steps: 4,
    },
  },
  dawnAura: {
    name: "Dawn aura",
    note: "A free field for everyday surfaces: cards, slides, email headers.",
    spec: {
      mode: "aura",
      base: "#FDF5F0",
      baseWeight: 0.3,
      points: [
        { x: -0.7, y: 0.1, r: 0.75, c: "#F6B596" },
        { x: 0.6, y: 0.2, r: 0.65, c: "#D6D2FF" },
        { x: 0.05, y: 1.0, r: 0.6, c: "#F9C5CB" },
        { x: 0.15, y: 0.45, r: 0.28, c: "#FF86AE", w: 0.55 },
      ],
    },
  },
  noonAura: {
    name: "Noon aura",
    note: "Cool and bright: lavender and clear cyan with a little core light.",
    spec: {
      mode: "aura",
      base: "#FFF1F5",
      baseWeight: 0.25,
      points: [
        { x: -0.6, y: 0.85, r: 0.7, c: "#90E3F7" },
        { x: 0.55, y: 0.1, r: 0.7, c: "#D6D2FF" },
        { x: 0.1, y: 0.4, r: 0.45, c: "#FFFFFF" },
        { x: 0.8, y: 0.95, r: 0.4, c: "#F9C5CB" },
      ],
    },
  },
};

