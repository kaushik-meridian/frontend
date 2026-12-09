/*
 * Every tile in the band has two faces, and both are drawn here in code.
 *
 *   idea face     one sentence on a pale slab, kept as a ladder: the sentence
 *                 as type, then the same sentence in square cells, larger and
 *                 paler at each step, so a tile can show the resolution that
 *                 belongs to its distance from the line
 *   product face  a flat tile in a colour of its own with a small interface,
 *                 crisp, with a short hard shadow straight down
 *
 * Nothing here is a photograph or an external asset. The faces are rendered to
 * canvas once the page's own Archivo is ready and handed to the band as images.
 * Each face is designed twice: wide for a desk, tall for a phone.
 */

/* ── the logical tile ─────────────────────────────────────────── */

export type Shape = {
  name: "wide" | "tall";
  /** The card, in the units the faces are drawn in. */
  w: number;
  h: number;
  /** Clear space round the card, so a tilted edge is smoothed inside its image. */
  margin: number;
  /** How far the noon shadow falls, straight down. */
  drop: number;
  radius: number;
  pad: number;
  /** Cells across the card for each pixel step of the ladder, finest first. */
  levels: number[];
};

export const WIDE: Shape = {
  name: "wide",
  w: 480,
  h: 270,
  margin: 8,
  drop: 13,
  radius: 13,
  pad: 24,
  levels: [160, 112, 80, 48, 32],
};

export const TALL: Shape = {
  name: "tall",
  w: 228,
  h: 304,
  margin: 6,
  drop: 10,
  radius: 11,
  pad: 16,
  levels: [96, 66, 48, 30, 18],
};

/** Steps on the ladder: the sentence as type, then each pixel step. */
export const STEPS = WIDE.levels.length + 1;

/** The whole picture of a tile: the card, its margin and its shadow. */
export function boxOf(s: Shape) {
  return { w: s.w + s.margin * 2, h: s.h + s.margin * 2 + s.drop };
}

const INK = "#0B1026";
/** The noon shadow under a product, on the cobalt. */
export const SHADOW = "#1836C4";
/** The idea's slab: mist, a shade deeper. It has no colour of its own yet. */
export const SLAB = "#DBE3F7";
const TAU = Math.PI * 2;
const LIME = "#D8F25A";
const CORAL = "#FF7A59";
const SKY = "#7DD3FF";
const PINK = "#FF5FA2";
const LILAC = "#C9B8FF";
const FAINT = "rgba(11,16,38,0.66)";

type G = CanvasRenderingContext2D;

/* ── what goes round ──────────────────────────────────────────── */

export type Item = {
  id: string;
  /** The idea, as one sentence. */
  idea: string;
  /** What the sentence became, for people who cannot see the band. */
  product: string;
  status: string;
  real: boolean;
  /** The product's own colour. */
  tint: string;
};

export const ITEMS: Item[] = [
  {
    id: "gym",
    idea: "A booking tool for indie gyms",
    product: "a class timetable with a Book button",
    status: "Example",
    real: false,
    tint: LIME,
  },
  {
    id: "safeguard",
    idea: "A lanyard that detects an assault and silently alerts the authorities",
    product: "SafeGuard Lanyard, a device status screen",
    status: "Built with Meridian. MVP shipped.",
    real: true,
    tint: CORAL,
  },
  {
    id: "tutor",
    idea: "AI tutor for CBSE math",
    product: "a question card with a progress bar",
    status: "Example",
    real: false,
    tint: SKY,
  },
  {
    id: "insightlink",
    idea: "Chat surveys that map how work links to outcomes",
    product: "InsightLink Navigator, a map of linked steps with a chat bubble",
    status: "Built with Meridian. MVP shipped.",
    real: true,
    tint: PINK,
  },
  {
    id: "skincare",
    idea: "D2C skincare brand",
    product: "a product grid with a basket",
    status: "Example",
    real: false,
    tint: "#FFFFFF",
  },
  {
    id: "pledge",
    idea: "Founders pledging budgets together for go-to-market events",
    product: "PledgeConnect Events, an event card with pledge bars",
    status: "Built with Meridian. Pilot live.",
    real: true,
    tint: LILAC,
  },
];

export type Faces = {
  /** One image per step of the ladder: the sentence as type, then each pixel step. */
  idea: string[];
  product: string;
};

/* ── small drawing kit ────────────────────────────────────────── */

let family = '"Archivo", "Archivo Fallback", ui-sans-serif, system-ui, sans-serif';

function font(g: G, size: number, weight = 500, wide = false) {
  g.font = `${weight} ${wide ? "expanded" : "normal"} ${size}px ${family}`;
  if ("letterSpacing" in g) {
    g.letterSpacing = `${((wide ? -0.03 : -0.006) * size).toFixed(2)}px`;
  }
}

function rr(g: G, x: number, y: number, w: number, h: number, r: number) {
  const k = Math.max(0, Math.min(r, w / 2, h / 2));
  g.beginPath();
  g.moveTo(x + k, y);
  g.arcTo(x + w, y, x + w, y + h, k);
  g.arcTo(x + w, y + h, x, y + h, k);
  g.arcTo(x, y + h, x, y, k);
  g.arcTo(x, y, x + w, y, k);
  g.closePath();
}

/** A pen bound to one canvas and one shape of tile. */
function pen(g: G, s: Shape) {
  const tall = s.name === "tall";
  const P = s.pad;
  const W = s.w;
  const H = s.h;

  const box = (x: number, y: number, w: number, h: number, r: number, fill: string) => {
    rr(g, x, y, w, h, r);
    g.fillStyle = fill;
    g.fill();
  };
  const dot = (x: number, y: number, r: number, fill: string) => {
    g.beginPath();
    g.arc(x, y, r, 0, TAU);
    g.fillStyle = fill;
    g.fill();
  };
  const ring = (x: number, y: number, r: number, width: number, stroke = INK) => {
    g.beginPath();
    g.arc(x, y, r, 0, TAU);
    g.lineWidth = width;
    g.strokeStyle = stroke;
    g.stroke();
  };
  const say = (
    text: string,
    x: number,
    y: number,
    size: number,
    weight = 500,
    fill = INK,
    align: CanvasTextAlign = "left",
    wide = false,
  ) => {
    font(g, size, weight, wide);
    g.textAlign = align;
    g.fillStyle = fill;
    g.fillText(text, x, y);
    g.textAlign = "left";
  };
  const line = (points: Array<[number, number]>, width: number, stroke = INK) => {
    g.beginPath();
    points.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
    g.lineWidth = width;
    g.lineCap = "round";
    g.lineJoin = "round";
    g.strokeStyle = stroke;
    g.stroke();
  };
  const pill = (
    x: number,
    y: number,
    w: number,
    h: number,
    text: string,
    solid: boolean,
    size = 13.5,
  ) => {
    rr(g, x, y, w, h, h / 2);
    if (solid) {
      g.fillStyle = INK;
      g.fill();
    } else {
      g.lineWidth = 1.6;
      g.strokeStyle = INK;
      g.stroke();
    }
    say(text, x + w / 2, y + h / 2 + size * 0.36, size, 600, solid ? "#fff" : INK, "center");
  };

  return {
    g,
    s,
    tall,
    P,
    W,
    H,
    box,
    dot,
    ring,
    say,
    line,
    pill,
    /** The tile itself: a flat colour, and the same shape again as its shadow. */
    tile(fill: string) {
      box(0, s.drop, W, H, s.radius, SHADOW);
      box(0, 0, W, H, s.radius, fill);
      rr(g, 0, 0, W, H, s.radius);
      g.clip();
    },
    /** The name, in the headline voice. Returns where the content can start. */
    heading(text: string) {
      const size = tall ? 17 : 21;
      const first = tall ? 34 : 46;
      font(g, size, 500, true);
      const words = text.split(" ");
      const fits = g.measureText(text).width <= W - P * 2;
      const lines = fits || words.length < 2 ? [text] : [words[0], words.slice(1).join(" ")];
      lines.forEach((t, i) => say(t, P, first + i * (size + 3), size, 500, INK, "left", true));
      return first + (lines.length - 1) * (size + 3) + (tall ? 12 : 18);
    },
    /** The honest mark: a solid dot for a real product, an open one for an example. */
    status(text: string, real: boolean, mark = INK) {
      const size = tall ? 12.5 : 14.5;
      // On a tall tile each sentence of the mark takes its own line.
      const parts = tall
        ? text.split(". ").map((t, i, all) => (i < all.length - 1 ? `${t}.` : t))
        : [text];
      const last = H - (tall ? 17 : 23);
      const lead = size + 3.5;
      const top = last - (parts.length - 1) * lead;
      const r = tall ? 4.2 : 5;
      if (real) dot(P + r, top - size * 0.34, r, mark);
      else ring(P + r, top - size * 0.34, r - 0.9, 1.8);
      parts.forEach((t, i) =>
        say(t, P + r * 2 + 8, top + i * lead, size, mark === INK ? 500 : 600),
      );
    },
  };
}

type Pen = ReturnType<typeof pen>;

/* ── the six product faces ────────────────────────────────────── */

function gym(p: Pen) {
  const { P, W, tall } = p;
  p.tile(LIME);
  p.heading("Classes today");
  const rows: Array<[string, string]> = [
    ["07:00", "Spin"],
    ["08:30", "Yoga flow"],
    ["18:00", "Strength"],
    ["19:30", "Boxing"],
  ];
  const count = tall ? 4 : 3;
  for (let i = 0; i < count; i++) {
    const [time, name] = rows[i];
    if (tall) {
      const y = 52 + i * 48;
      p.box(P, y, W - P * 2, 40, 10, "rgba(255,255,255,0.72)");
      p.say(time, P + 11, y + 25, 13.5, 600);
      p.say(name, P + 57, y + 25, 13.5, 500);
      p.pill(W - P - 7 - 50, y + 8, 50, 24, "Book", i === 0, 12);
    } else {
      const y = 66 + i * 49;
      p.box(P, y, W - P * 2, 41, 11, "rgba(255,255,255,0.72)");
      p.say(time, P + 16, y + 26.5, 16, 600);
      p.say(name, P + 82, y + 26.5, 16, 500);
      p.pill(W - P - 8 - 68, y + 6.5, 68, 28, "Book", i === 0);
    }
  }
  p.status("Example", false);
}

/** The lanyard: a loop of strap, a clip, and the device with its lens and microphone. */
function device(p: Pen, cx: number, top: number, k: number) {
  const { g } = p;
  g.strokeStyle = INK;
  g.lineWidth = 5.5 * k;
  g.beginPath();
  g.ellipse(cx, top + 21 * k, 27 * k, 21 * k, 0, 0, TAU);
  g.stroke();
  p.box(cx - 9 * k, top + 37 * k, 18 * k, 16 * k, 4 * k, INK);
  p.box(cx - 36 * k, top + 49 * k, 72 * k, 92 * k, 17 * k, INK);
  p.dot(cx, top + 82 * k, 17 * k, "#fff");
  p.dot(cx, top + 82 * k, 9 * k, CORAL);
  p.dot(cx, top + 82 * k, 3.4 * k, INK);
  for (let i = 0; i < 3; i++) {
    p.box(cx - 12 * k + i * 10 * k, top + 112 * k, 4.6 * k, 13 * k, 2.3 * k, "#fff");
  }
  p.dot(cx + 23 * k, top + 61 * k, 3.2 * k, LIME);
}

function safeguard(p: Pen) {
  const { P, W, tall } = p;
  p.tile(CORAL);
  p.heading("SafeGuard Lanyard");
  const names = ["Camera", "Microphone", "Silent alert"];
  if (tall) {
    device(p, W / 2, 50, 0.78);
    names.forEach((name, i) => {
      const y = 171 + i * 27;
      if (i) p.box(P, y - 0.6, W - P * 2, 1.2, 0, "rgba(11,16,38,0.2)");
      p.say(name, P, y + 18.5, 13.5, 500);
      p.box(W - P - 36, y + 3.5, 36, 20, 10, INK);
      p.dot(W - P - 10, y + 13.5, 7.3, "#fff");
    });
  } else {
    device(p, 84, 65, 1);
    const x = 166;
    names.forEach((name, i) => {
      const y = 68 + i * 48;
      if (i) p.box(x, y - 0.75, W - P - x, 1.5, 0, "rgba(11,16,38,0.2)");
      p.say(name, x, y + 30, 16.5, 500);
      p.box(W - P - 46, y + 11, 46, 26, 13, INK);
      p.dot(W - P - 13, y + 24, 9.5, "#fff");
    });
  }
  p.status("Built with Meridian. MVP shipped.", true);
}

function tick(p: Pen, x: number, y: number, k = 1) {
  p.line(
    [
      [x, y],
      [x + 6 * k, y + 5.5 * k],
      [x + 16 * k, y - 6 * k],
    ],
    2.6 * k,
    LIME,
  );
}

function tutor(p: Pen) {
  const { P, W, tall } = p;
  p.tile(SKY);
  p.heading("Maths practice");
  if (tall) {
    p.box(P, 49, W - P * 2, 5, 2.5, "rgba(11,16,38,0.18)");
    p.box(P, 49, (W - P * 2) * 0.4, 5, 2.5, INK);
    p.box(P, 66, W - P * 2, 74, 11, "#fff");
    p.say("Solve for x", P + 13, 89, 12.5, 500, FAINT);
    p.say("4 of 10", W - P - 13, 89, 12.5, 500, FAINT, "right");
    p.say("2x + 5 = 17", P + 13, 123, 23, 500, INK, "left", true);
    ["x = 4", "x = 6", "x = 11"].forEach((answer, i) => {
      const y = 152 + i * 37;
      p.pill(P, y, W - P * 2, 30, answer, i === 1, 13.5);
      if (i === 1) tick(p, W - P - 34, y + 15.5, 0.85);
    });
  } else {
    p.say("4 of 10", W - P, 45, 14.5, 500, INK, "right");
    p.box(P, 62, W - P * 2, 6, 3, "rgba(11,16,38,0.18)");
    p.box(P, 62, (W - P * 2) * 0.4, 6, 3, INK);
    p.box(P, 82, W - P * 2, 80, 12, "#fff");
    p.say("Solve for x", P + 18, 108, 13.5, 500, FAINT);
    p.say("2x + 5 = 17", P + 18, 145, 28, 500, INK, "left", true);
    const y = 174;
    p.pill(W - P - 92, y, 92, 36, "x = 11", false, 15);
    // The chosen answer, with a tick.
    const cx = W - P - 92 - 10 - 112;
    p.box(cx, y, 112, 36, 18, INK);
    p.say("x = 6", cx + 20, y + 23.5, 15, 600, "#fff");
    tick(p, cx + 78, y + 18.5);
    p.pill(cx - 10 - 84, y, 84, 36, "x = 4", false, 15);
  }
  p.status("Example", false);
}

function insightlink(p: Pen) {
  const { tall } = p;
  p.tile(PINK);
  p.heading("InsightLink Navigator");

  // Work on the left, linked step by step to an outcome.
  const nodes: Array<[number, number]> = tall
    ? [
        [30, 92],
        [82, 124],
        [50, 168],
        [146, 92],
        [184, 146],
      ]
    : [
        [44, 96],
        [112, 138],
        [70, 196],
        [190, 104],
        [226, 178],
      ];
  const links: Array<[number, number]> = [
    [0, 1],
    [1, 2],
    [1, 3],
    [3, 4],
    [1, 4],
  ];
  const k = tall ? 0.82 : 1;
  for (const [a, b] of links) p.line([nodes[a], nodes[b]], 2.6 * k);
  nodes.forEach(([x, y], i) => {
    const last = i === nodes.length - 1;
    p.dot(x, y, (last ? 13 : 10.5) * k, last ? INK : "#fff");
    if (!last) p.ring(x, y, 10.5 * k, 2.6 * k);
  });
  const [ox, oy] = nodes[4];
  p.dot(ox, oy, 4.2 * k, LIME);

  // The chat survey.
  if (tall) {
    p.say("work", 44, 87, 12.5, 500);
    p.say("outcome", 212, 172, 12.5, 500, INK, "right");
    p.box(62, 190, 150, 50, 14, "#fff");
    p.g.beginPath();
    p.g.moveTo(74, 236);
    p.g.lineTo(68, 251);
    p.g.lineTo(92, 238);
    p.g.closePath();
    p.g.fillStyle = "#fff";
    p.g.fill();
    p.say("What does this", 76, 210.5, 12.5, 500);
    p.say("step lead to?", 76, 227, 12.5, 500);
  } else {
    p.say("work", 62, 92, 13.5, 500);
    p.say("outcome", 190, 213, 13.5, 500);
    p.box(286, 74, 170, 64, 17, "#fff");
    p.g.beginPath();
    p.g.moveTo(302, 134);
    p.g.lineTo(296, 152);
    p.g.lineTo(322, 136);
    p.g.closePath();
    p.g.fillStyle = "#fff";
    p.g.fill();
    p.say("What does this", 303, 101, 14.5, 500);
    p.say("step lead to?", 303, 121, 14.5, 500);
    p.box(380, 160, 76, 36, 18, INK);
    for (let i = 0; i < 3; i++) p.dot(404 + i * 14, 178, 3.2, "#fff");
  }
  p.status("Built with Meridian. MVP shipped.", true);
}

/** Four things a skincare brand sells, each a few flat shapes. */
function bottle(p: Pen, kind: number, cx: number, y: number, k: number) {
  const { g } = p;
  if (kind === 0) {
    p.box(cx - 5 * k, y, 24 * k, 8 * k, 3 * k, INK);
    p.box(cx - 6 * k, y + 6 * k, 12 * k, 16 * k, 2 * k, INK);
    p.box(cx - 18 * k, y + 20 * k, 36 * k, 58 * k, 9 * k, PINK);
  } else if (kind === 1) {
    p.box(cx - 27 * k, y + 26 * k, 54 * k, 15 * k, 5 * k, INK);
    p.box(cx - 31 * k, y + 39 * k, 62 * k, 39 * k, 11 * k, "#C4DF3F");
  } else if (kind === 2) {
    g.beginPath();
    g.moveTo(cx - 13 * k, y + 2 * k);
    g.lineTo(cx + 13 * k, y + 2 * k);
    g.lineTo(cx + 19 * k, y + 66 * k);
    g.lineTo(cx - 19 * k, y + 66 * k);
    g.closePath();
    g.fillStyle = "#9D85FF";
    g.fill();
    p.box(cx - 13 * k, y + 64 * k, 26 * k, 14 * k, 4 * k, INK);
  } else {
    p.box(cx - 8 * k, y + 2 * k, 16 * k, 16 * k, 4 * k, INK);
    p.box(cx - 21 * k, y + 16 * k, 42 * k, 62 * k, 14 * k, CORAL);
    p.dot(cx, y + 47 * k, 9 * k, "#fff");
  }
}

function skincare(p: Pen) {
  const { P, W, tall } = p;
  p.tile("#FFFFFF");
  p.heading("Skincare");
  const tints = ["#FFE0EC", "#EFF7C2", "#E6DEFF", "#FFE5DB"];
  const names = ["Cleanser", "Day cream", "Serum", "Sunscreen"];
  if (tall) {
    p.box(W - P - 78, 16, 78, 26, 13, INK);
    p.say("Basket", W - P - 66, 33.4, 12, 600, "#fff");
    p.dot(W - P - 14, 29, 8.4, LIME);
    p.say("2", W - P - 14, 33.1, 11.5, 600, INK, "center");
    const w = (W - P * 2 - 10) / 2;
    for (let i = 0; i < 4; i++) {
      const x = P + (i % 2) * (w + 10);
      const y = 54 + Math.floor(i / 2) * 102;
      p.box(x, y, w, 92, 11, tints[i]);
      bottle(p, i, x + w / 2, y + 9, 0.68);
      p.say(names[i], x + 9, y + 82, 12, 500);
    }
  } else {
    p.box(W - P - 104, 25, 104, 31, 15.5, INK);
    p.say("Basket", W - P - 88, 45.5, 13.5, 600, "#fff");
    p.dot(W - P - 18, 40.5, 10, LIME);
    p.say("2", W - P - 18, 45.3, 13, 600, INK, "center");
    const w = 136;
    for (let i = 0; i < 3; i++) {
      const x = P + i * (w + 12);
      p.box(x, 68, w, 134, 12, tints[i]);
      bottle(p, i, x + w / 2, 88, 1);
      p.say(names[i], x + 13, 189, 13.5, 500);
    }
  }
  p.status("Example", false);
}

function pledge(p: Pen) {
  const { P, W, tall } = p;
  p.tile(LILAC);
  const top = p.heading("PledgeConnect Events");
  const fills = [CORAL, LIME, SKY];
  const share = [0.84, 0.58, 0.36];
  if (tall) {
    p.box(P, top + 8, W - P * 2, 176, 13, "#fff");
    p.say("Go-to-market event", P + 13, top + 32, 13.5, 600);
    for (let i = 0; i < 3; i++) {
      const y = top + 58 + i * 27;
      p.dot(P + 22, y, 8, fills[i]);
      p.ring(P + 22, y, 8, 1.6);
      const x = P + 40;
      const w = W - P - 13 - x;
      p.box(x, y - 4.5, w, 9, 4.5, "rgba(11,16,38,0.11)");
      p.box(x, y - 4.5, w * share[i], 9, 4.5, INK);
    }
    p.pill(P + 13, top + 136, W - P * 2 - 26, 34, "Pledge", true, 13.5);
  } else {
    p.box(P, 64, W - P * 2, 150, 14, "#fff");
    p.say("Go-to-market event", P + 18, 95, 16, 600);
    p.pill(W - P - 14 - 82, 75, 82, 30, "Pledge", true);
    for (let i = 0; i < 3; i++) {
      const y = 128 + i * 29;
      p.dot(P + 27, y, 9, fills[i]);
      p.ring(P + 27, y, 9, 1.8);
      const x = P + 48;
      const w = W - P - 18 - x;
      p.box(x, y - 5, w, 10, 5, "rgba(11,16,38,0.11)");
      p.box(x, y - 5, w * share[i], 10, 5, INK);
    }
  }
  p.status("Built with Meridian. Pilot live.", true);
}

const PRODUCT: Record<string, (p: Pen) => void> = {
  gym,
  safeguard,
  tutor,
  insightlink,
  skincare,
  pledge,
};

/* ── a sentence, set to fill its card ─────────────────────────── */

type Area = { x: number; y: number; w: number; h: number };

type Setting = {
  size: number;
  lines: string[];
  leading: number;
  top: number;
  left: number;
};

function ideaArea(s: Shape): Area {
  return s.name === "tall"
    ? { x: 18, y: 20, w: s.w - 36, h: s.h - 40 }
    : { x: 30, y: 26, w: s.w - 60, h: s.h - 52 };
}

/** The visitor's sentence leaves room underneath for the line that names it. */
function yoursArea(s: Shape): Area {
  return s.name === "tall"
    ? { x: 18, y: 20, w: s.w - 36, h: s.h - 40 - 46 }
    : { x: 30, y: 26, w: s.w - 60, h: s.h - 52 - 44 };
}

const WEIGHT = 500;

function wrap(g: G, words: string[], width: number): string[] | null {
  const lines: string[] = [];
  let line = "";
  for (const word of words) {
    if (g.measureText(word).width > width) return null;
    const next = line ? `${line} ${word}` : word;
    if (line && g.measureText(next).width > width) {
      lines.push(line);
      line = word;
    } else {
      line = next;
    }
  }
  if (line) lines.push(line);
  return lines;
}

/** The largest setting at which the sentence fits its area. */
function setSentence(g: G, text: string, area: Area, s: Shape): Setting {
  const words = text.trim().split(/\s+/);
  const largest = s.name === "tall" ? 40 : 60;
  for (let size = largest; size >= 11; size -= 1) {
    font(g, size, WEIGHT, true);
    const leading = size * 1.08;
    const lines = wrap(g, words, area.w);
    if (!lines || lines.length > 8 || lines.length * leading > area.h) continue;
    return {
      size,
      lines,
      leading,
      left: area.x,
      top: area.y + (area.h - lines.length * leading) / 2,
    };
  }
  // A word too long for any size: let it run and be clipped by the card.
  font(g, 11, WEIGHT, true);
  return { size: 11, lines: [text], leading: 12, left: area.x, top: area.y };
}

function drawSentence(g: G, s: Setting, fill: string) {
  font(g, s.size, WEIGHT, true);
  g.fillStyle = fill;
  g.textAlign = "left";
  const cap = s.size * 0.7;
  s.lines.forEach((line, i) => {
    g.fillText(line, s.left, s.top + i * s.leading + (s.leading + cap) / 2);
  });
}

function yours(p: Pen, text: string) {
  p.tile("#FFFFFF");
  drawSentence(p.g, setSentence(p.g, text, yoursArea(p.s), p.s), INK);
  p.status("Yours. Astra builds it from here.", true, "#2449F5");
}

/* ── canvas plumbing ──────────────────────────────────────────── */

function canvas(w: number, h: number) {
  const c = document.createElement("canvas");
  c.width = Math.max(1, Math.round(w));
  c.height = Math.max(1, Math.round(h));
  return c;
}

function toUrl(c: HTMLCanvasElement): Promise<string> {
  return new Promise((resolve, reject) => {
    c.toBlob((blob) => {
      if (blob) resolve(URL.createObjectURL(blob));
      else reject(new Error("Could not encode a tile face"));
    }, "image/png");
  });
}

/** Holds the decoded pictures, so a strip never waits on one. */
const kept = new Map<string, HTMLImageElement>();

async function ready(url: string) {
  const img = new Image();
  img.src = url;
  try {
    await img.decode();
  } catch {
    // The strip will still show it once the browser has it.
  }
  kept.set(url, img);
  return url;
}

export function release(faces: Iterable<Faces>) {
  for (const f of faces) {
    for (const url of [...f.idea, f.product]) {
      kept.delete(url);
      URL.revokeObjectURL(url);
    }
  }
}

async function renderProduct(draw: (p: Pen) => void, s: Shape, width: number) {
  const b = boxOf(s);
  const c = canvas(width, (width * b.h) / b.w);
  const g = c.getContext("2d")!;
  g.scale(c.width / b.w, c.height / b.h);
  g.translate(s.margin, s.margin);
  draw(pen(g, s));
  return ready(await toUrl(c));
}

/* ── the ladder: one sentence, resolved and unresolved ────────── */

const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/** Is the centre of a cell inside the card's rounded outline? */
function inCard(x: number, y: number, s: Shape) {
  const r = s.radius;
  const dx = Math.max(r - x, x - (s.w - r), 0);
  const dy = Math.max(r - y, y - (s.h - r), 0);
  return x >= 0 && x <= s.w && y >= 0 && y <= s.h && dx * dx + dy * dy <= r * r;
}

const INK_RGB = [11, 16, 38];
const FAR_RGB = [118, 138, 206];
const SLAB_RGB = [219, 227, 247];

/** A cell is ink once this much of it is covered. Coarser steps count sooner, so thin strokes survive. */
const COUNTS = [0.46, 0.42, 0.38, 0.33, 0.3];

/**
 * One pixel step of the ladder. The sentence is sampled down to a grid of
 * square cells and every cell is either ink or slab, nothing between, so each
 * edge on the tile is the edge of a square. The further the step is from the
 * line, the larger the cells and the paler both the ink and the slab.
 */
async function renderStep(mask: HTMLCanvasElement, s: Shape, index: number) {
  const cells = s.levels[index];
  const rows = Math.round((cells * s.h) / s.w);
  const c = canvas(cells, rows);
  const g = c.getContext("2d", { willReadFrequently: true })!;
  g.imageSmoothingEnabled = true;
  g.imageSmoothingQuality = "high";
  g.drawImage(mask, 0, 0, cells, rows);
  const img = g.getImageData(0, 0, cells, rows);
  const px = img.data;

  const far = (index + 1) / s.levels.length;
  const cell = s.w / cells;
  const ink = INK_RGB.map((v, i) => Math.round(mix(v, FAR_RGB[i], Math.pow(far, 1.4))));
  const paper = Math.round(255 * mix(1, 0.6, Math.pow(far, 1.2)));
  const count = COUNTS[Math.min(index, COUNTS.length - 1)];

  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cells; x++) {
      const i = (y * cells + x) * 4;
      if (!inCard((x + 0.5) * cell, (y + 0.5) * cell, s)) {
        px[i] = px[i + 1] = px[i + 2] = px[i + 3] = 0;
        continue;
      }
      const on = px[i + 3] / 255 >= count;
      const tone = on ? ink : SLAB_RGB;
      px[i] = tone[0];
      px[i + 1] = tone[1];
      px[i + 2] = tone[2];
      px[i + 3] = on ? 255 : paper;
    }
  }
  g.putImageData(img, 0, 0);
  return ready(await toUrl(c));
}

/** The resolved step: the sentence as type, at the size the tile is shown. */
async function renderType(setting: Setting, s: Shape, width: number) {
  const w = Math.round((width * s.w) / boxOf(s).w);
  const c = canvas(w, (w * s.h) / s.w);
  const g = c.getContext("2d")!;
  g.scale(c.width / s.w, c.height / s.h);
  rr(g, 0, 0, s.w, s.h, s.radius);
  g.fillStyle = SLAB;
  g.fill();
  drawSentence(g, setting, INK);
  return ready(await toUrl(c));
}

async function renderIdea(text: string, s: Shape, area: Area, width: number) {
  // The sentence alone, as coverage, well above the size it is shown at.
  const k = s.name === "tall" ? 6 : 4;
  const mask = canvas(s.w * k, s.h * k);
  const g = mask.getContext("2d")!;
  g.scale(k, k);
  const setting = setSentence(g, text, area, s);
  drawSentence(g, setting, "#000");
  return Promise.all([
    renderType(setting, s, width),
    ...s.levels.map((_, i) => renderStep(mask, s, i)),
  ]);
}

/* ── public ───────────────────────────────────────────────────── */

/**
 * Waits for the page's Archivo, but not for ever: after a few seconds the
 * tiles are drawn with whatever is there, which is metrically close.
 */
async function typeReady() {
  const probe = getComputedStyle(document.body).fontFamily;
  if (probe) family = probe;
  // Ask for the page's own face by name. Asking for the whole list fails
  // wherever a fallback it names is not installed, and the tiles would then
  // be drawn before Archivo had arrived.
  const first = family.split(",")[0].trim();
  const asked = Promise.allSettled([
    document.fonts.load(`500 expanded 24px ${first}`, "Build anything"),
    document.fonts.load(`500 16px ${first}`, "Build anything"),
    document.fonts.load(`600 16px ${first}`, "Build anything"),
  ]).then(() => document.fonts.ready);
  const patience = new Promise((done) => setTimeout(done, 3000));
  await Promise.race([asked, patience]).catch(() => undefined);
}

/** Draws the six tiles. */
export async function buildFaces(s: Shape, width: number): Promise<Record<string, Faces>> {
  await typeReady();
  const out: Record<string, Faces> = {};
  await Promise.all(
    ITEMS.map(async (item) => {
      const [idea, product] = await Promise.all([
        renderIdea(item.idea, s, ideaArea(s), width),
        renderProduct(PRODUCT[item.id], s, width),
      ]);
      out[item.id] = { idea, product };
    }),
  );
  return out;
}

/** The visitor's own sentence: the same words on both sides of the line. */
export async function buildYours(text: string, s: Shape, width: number): Promise<Faces> {
  await typeReady();
  const [idea, product] = await Promise.all([
    renderIdea(text, s, yoursArea(s), width),
    renderProduct((p) => yours(p, text), s, width),
  ]);
  return { idea, product };
}
