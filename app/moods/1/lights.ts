// The lights on the wall of mood 1, in the order they hang, left to right.
// Three are real products from Meridian's showcase, one is the prompt, and the
// last is a light that is not on yet.

export type Room = "idea" | "safeguard" | "insightlink" | "pledgeconnect";

export type Light = {
  id: string;
  kind: "prompt" | "showcase" | "next";
  /** The room this light puts you in when it is the open one. */
  room: Room;
  name: string;
  /** The name broken for the upright label on a sliver. */
  label: string[];
  description?: string;
  status?: "MVP shipped" | "Pilot live";
  /**
   * How much of its slot's brightness the light gives off. For the light that
   * is not on yet this is its whole brightness, wherever it hangs.
   */
  on: number;
};

export const LIGHTS: Light[] = [
  {
    id: "pledgeconnect",
    kind: "showcase",
    room: "pledgeconnect",
    name: "PledgeConnect Events",
    label: ["PledgeConnect", "Events"],
    description:
      "A platform where founders pledge budgets together for targeted go-to-market events, with predictive ROI analytics.",
    status: "Pilot live",
    on: 1,
  },
  {
    id: "safeguard",
    kind: "showcase",
    room: "safeguard",
    name: "SafeGuard Lanyard",
    label: ["SafeGuard", "Lanyard"],
    description:
      "An AI-powered IoT lanyard with a built-in camera and microphone that detects assaults in real time and silently alerts the authorities.",
    status: "MVP shipped",
    on: 1,
  },
  {
    id: "idea",
    kind: "prompt",
    room: "idea",
    name: "Your idea",
    label: ["Your idea"],
    on: 1,
  },
  {
    id: "insightlink",
    kind: "showcase",
    room: "insightlink",
    name: "InsightLink Navigator",
    label: ["InsightLink", "Navigator"],
    description:
      "AI-powered knowledge extraction through chat surveys, with value-chain process mapping that links work to outcomes.",
    status: "MVP shipped",
    on: 1,
  },
  {
    id: "next",
    kind: "next",
    room: "idea",
    name: "Not on yet",
    label: [],
    // The same kind of light as the rest, held low: about where every light
    // in the row starts before the room comes on.
    on: 0.4,
  },
];

export const COUNT = LIGHTS.length;

/** Index of the prompt, the light the room opens on. */
export const PROMPT = LIGHTS.findIndex((light) => light.kind === "prompt");

/**
 * Where light `i` hangs when light `open` is the open one: 0 is the centre,
 * -1 and 1 the inner slivers, -2 and 2 the outer ones. The row is a ring, so
 * a light that leaves one end comes on at the other.
 */
export function ringSlot(i: number, open: number): number {
  return ((((i - open + 2) % COUNT) + COUNT) % COUNT) - 2;
}

/** Brightness of a slot: the open light is full, each step out is dimmer. */
export function slotLit(slot: number): number {
  const d = Math.abs(slot);
  if (d === 0) return 1;
  if (d === 1) return 0.72;
  if (d === 2) return 0.48;
  return 0;
}

// Where the figures stand, in the room's own units, measured from the middle
// of the seam between wall and floor: x to the right, y towards the viewer.
// Depth is one rule for all of them: the nearer a figure stands, the lower it
// is on the floor, the taller it is drawn and the less the haze has taken it.
// The second set is the phone room, which keeps four of the seven.

export type Figure = {
  id: string;
  x: number;
  y: number;
  h: number;
  phone: { x: number; y: number; h: number } | null;
  /** The small lean it has before the light comes up, in degrees. */
  lost: number;
  /** How far the haze has taken it, 0 (near) to 1 (gone). */
  haze: number;
};

export const FIGURES: Figure[] = [
  { id: "a", x: -214, y: 12, h: 22, phone: { x: -136, y: 12, h: 20 }, lost: -3, haze: 0.5 },
  // Two who came together.
  { id: "b", x: 282, y: 30, h: 26, phone: { x: 116, y: 108, h: 36 }, lost: 2.5, haze: 0.42 },
  { id: "c", x: 304, y: 37, h: 29, phone: { x: 139, y: 117, h: 40 }, lost: 3.5, haze: 0.38 },
  { id: "d", x: -352, y: 58, h: 32, phone: null, lost: 3, haze: 0.3 },
  { id: "e", x: -616, y: 92, h: 40, phone: null, lost: -2.5, haze: 0.2 },
  { id: "f", x: 636, y: 128, h: 47, phone: null, lost: -3.5, haze: 0.1 },
];

/** The nearest figure: the visitor. It follows the pointer left and right. */
export const YOU = {
  x: -128,
  y: 214,
  h: 66,
  phone: { x: -46, y: 204, h: 60 },
  lost: -3,
  /** How far from the middle it may wander, in room units. */
  range: 590,
};

/** Height of the middle of the row of lights above the seam, in room units. */
export const BAND_Y = 168;
export const BAND_Y_PHONE = 119;

/** The most a figure leans, in degrees: it stands, it does not tip. */
export const MAX_LEAN = 3;

/**
 * How far a figure leans towards a point on the wall. Each one is a small
 * compass needle: it tips towards the light, and never more than a little.
 */
export function leanTowards(
  x: number,
  y: number,
  targetX: number,
  bandY: number,
): number {
  const angle = (Math.atan2(targetX - x, y + bandY) * 180) / Math.PI;
  const lean = angle * 0.045;
  return Math.round(Math.max(-MAX_LEAN, Math.min(MAX_LEAN, lean)) * 100) / 100;
}

/**
 * Which side of a figure the light catches, from -1 (all on its left) to 1
 * (all on its right). Straight ahead of the light it is 0 and the rim sits on
 * the top of the figure alone.
 */
export function rimSide(x: number, targetX: number): number {
  const d = (targetX - x) / 240;
  return Math.round(Math.max(-1, Math.min(1, d)) * 100) / 100;
}

/** Centre of each slot along the wall, in room units. */
export const SLOT_X: Record<number, number> = {
  [-3]: -624,
  [-2]: -544,
  [-1]: -436,
  0: 0,
  1: 436,
  2: 544,
  3: 624,
};
