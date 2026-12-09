"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import {
  ITEMS,
  SHADOW,
  SLAB,
  STEPS,
  TALL,
  WIDE,
  boxOf,
  buildFaces,
  buildYours,
  release,
  type Faces,
  type Shape,
} from "./faces";
import styles from "./page.module.css";

/* ── the noon band ───────────────────────────────────────────────
 * The client's tilted-grid-hero, reworked. It is still one row of tiles
 * round the inside of a cylinder, each tile cut into vertical strips that
 * are flat facets, with the centre tile facing you flat. What changed:
 *
 *   direction   the row runs left to right, the way a sentence reads
 *   two faces   every tile is an idea (a sentence, in coarse pixels) and a
 *               product (a small interface, crisp); see faces.ts
 *   two bands   the row is drawn twice in step, the idea faces clipped to
 *               the left half and the product faces to the right half, so
 *               the tile on the centre line shows both, cut at the line
 *   resolution  where the original faded, a whole tile now shows the step
 *               of its idea's ladder that suits its distance from the line:
 *               coarse squares far out, finer ones nearer, plain type once
 *               it touches the line; only the incoming end still fades
 *   one clock   the tiles are placed by a single phase value on each
 *               frame, not by CSS keyframes, so the row can hold still,
 *               hurry a visitor's sentence to the line, and report each
 *               crossing
 *
 * The root still exposes the band's geometry so overlaid content can
 * bracket the flat centre tile:
 *   --tgh-axis  vertical centre of the row
 *   --tgh-tile  height of a tile
 *
 * With `responsive`, the stylesheet owns the geometry: it sets --tgh-axis,
 * --tgh-tile, --band-aspect, --band-curve, --band-slices and --band-fade,
 * and the band measures what they come to. A stylesheet can then change the
 * band per screen, and the row is on screen before any script has run: the
 * same variables lay out a plain copy of it in CSS alone (see Ghost), which
 * the drawn tiles replace once they are ready.
 * ─────────────────────────────────────────────────────────────── */

const CAMERA = 1.6;

function arc(bend: number) {
  return (CAMERA - 1 + Math.cos(bend)) / (2 * CAMERA * Math.sin(bend));
}

const deg = (rad: number) => (rad * 180) / Math.PI;
const round = (n: number, places = 3) => +n.toFixed(places);

type Geometry = {
  /** Tile height in px, where the stylesheet has decided it. */
  tilePx?: number;
  tile: number;
  maxWidth: number;
  aspect: number;
  gap: number;
  curve: number;
  slices: number;
  fade: number;
};

type Layout = {
  shape: Shape;
  /** Strips per tile. */
  slices: number;
  /** Cylinder radius, px. */
  radius: number;
  /** Arc covered by one tile, and by one tile plus its gap, in degrees. */
  tileDeg: number;
  pitch: number;
  /** Arc covered by a tile's clear margin. */
  edge: number;
  /** Past this angle a tile is wholly out of the frame. */
  limit: number;
  /** How far round the frame's edge is, in degrees. */
  bend: number;
  columns: number;
  /** The tile's box as laid out, larger than shown so it stays sharp when it nears you. */
  boxW: number;
  boxH: number;
  stripW: number;
  /** Laid-out px per px on screen at the flat centre. */
  over: number;
  /** Width, in px, to draw a product face at. */
  draw: number;
  fade: number;
};

function measure(width: number, height: number, geo: Geometry): Layout | null {
  const bend = (Math.min(85, Math.max(5, geo.curve)) * Math.PI) / 180;
  const h =
    geo.tilePx ??
    Math.min((geo.tile / 100) * height, ((geo.maxWidth / 100) * width) / geo.aspect);
  const radius = width * arc(bend);
  if (!(h > 0) || !(radius > 0)) return null;
  const shape = geo.aspect < 1 ? TALL : WIDE;
  const box = boxOf(shape);
  const slices = Math.max(4, Math.round(geo.slices));
  const w = h * geo.aspect;
  const scale = w / shape.w;
  const tileDeg = deg(w / radius);
  const pitch = deg((w + (geo.gap / 100) * h) / radius);
  const edge = deg((shape.margin * scale) / radius);
  const limit = deg(bend) + tileDeg / 2 + edge;
  const columns = Math.min(40, Math.max(3, Math.ceil((2 * limit) / pitch)));

  // Lay the tile out larger than it is shown and scale it back down, so the
  // strips are painted with enough pixels for the ends of the row, where a
  // tile is nearer and larger. A whole number of px per strip keeps the
  // picture continuous from one strip to the next.
  const want = width < 640 ? 1.5 : 2;
  const stripW = Math.max(2, Math.round((box.w * scale * want) / slices));
  const boxW = stripW * slices;
  const over = boxW / (box.w * scale);
  const dpr = typeof window === "undefined" ? 1 : Math.min(3, window.devicePixelRatio || 1);
  const draw = [480, 640, 900, 1240, 1600].find((n) => n >= boxW * dpr * 0.8) ?? 1600;

  return {
    shape,
    slices,
    radius: round(radius),
    tileDeg,
    pitch,
    edge,
    limit,
    bend: deg(bend),
    columns,
    boxW,
    boxH: round((boxW * box.h) / box.w),
    stripW,
    over,
    draw,
    fade: geo.fade,
  };
}

const same = (a: Layout | null, b: Layout | null) =>
  !!a &&
  !!b &&
  a.shape === b.shape &&
  a.columns === b.columns &&
  a.slices === b.slices &&
  a.boxW === b.boxW &&
  a.radius === b.radius &&
  a.pitch === b.pitch &&
  a.fade === b.fade;

/* The ladder: how resolved an idea is, by how far its leading edge has come
 * from the frame's edge (1) toward the line (0). A tile within a few px of
 * the line is plain type; before that it is squares, one size for the whole
 * tile, and each rung nearer the line is a finer size. */
const RUNGS = [0.17, 0.34, 0.51, 0.69];
/** Px from the line at which an idea becomes type: a sent tile waits inside this. */
const TOUCH = 10;

function rung(share: number) {
  let i = 0;
  while (i < RUNGS.length && share > RUNGS[i]) i++;
  return Math.min(i + 1, STEPS - 1);
}

function bezier(x1: number, y1: number, x2: number, y2: number) {
  const cx = 3 * x1;
  const bx = 3 * (x2 - x1) - cx;
  const ax = 1 - cx - bx;
  const cy = 3 * y1;
  const by = 3 * (y2 - y1) - cy;
  const ay = 1 - cy - by;
  return (x: number) => {
    let t = x;
    for (let i = 0; i < 6; i++) {
      const slope = (3 * ax * t + 2 * bx) * t + cx;
      if (Math.abs(slope) < 1e-6) break;
      t -= (((ax * t + bx) * t + cx) * t - x) / slope;
    }
    return ((ay * t + by) * t + cy) * t;
  };
}

/** Leaves fast, arrives slowly: the weight of something being carried. */
const carry = bezier(0.5, 0, 0.14, 1);

const mod = (n: number, m: number) => ((n % m) + m) % m;

/** Which idea each place in the queue holds. A sent sentence adds a rule. */
type Rule = { from: number; cycle: string[] };

const BASE = ITEMS.map((item) => item.id);

function holder(rules: Rule[], n: number) {
  let rule = rules[0];
  for (const r of rules) if (r.from <= n) rule = r;
  return rule.cycle[mod(n - rule.from, rule.cycle.length)];
}

type Engine = {
  /** How many tiles have crossed the line; whole numbers are a tile exactly half across. */
  phase: number;
  rate: number;
  mode: "flow" | "rush" | "hold";
  from: number;
  to: number;
  clock: number;
  length: number;
  whole: number;
  snapped: boolean;
  started: boolean;
  rules: Rule[];
  shown: number[];
  /** The rung of the ladder each idea tile is showing. */
  rungs: number[];
  seen: boolean[][];
};

/** The row comes to rest with this tile half across the line. */
const STILL = 1;
/** Where the row is when it first appears: a tile already crossing. */
const START = 0.72;
/** Ms the drawn row is given to cover the plain one before that is removed. */
const SETTLE = 320;
const CALM = "(prefers-reduced-motion: reduce)";

/* ── the row before any script has run ───────────────────────────
 * The same cylinder, laid out by the stylesheet alone from the variables the
 * hero sets, with blank faces: slabs before the line, each product's colour
 * after it. It is in the page as it arrives, so the band is never an empty
 * space waiting for this file, and it stays under the drawn row until that
 * has been painted.
 * ─────────────────────────────────────────────────────────────── */

const GHOST_STRIPS = Array.from({ length: 10 }, (_, k) => k);

/** A blank face as a picture: the card, and for a product its shadow. */
function blank(s: Shape, fill: string, shadow: boolean, alpha = 1) {
  const b = boxOf(s);
  const card = `x='${s.margin}' width='${s.w}' height='${s.h}' rx='${s.radius}'`;
  const svg =
    `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 ${b.w} ${b.h}' preserveAspectRatio='none'>` +
    (shadow ? `<rect ${card} y='${s.margin + s.drop}' fill='${SHADOW}'/>` : "") +
    `<rect ${card} y='${s.margin}' fill='${fill}'${alpha < 1 ? ` fill-opacity='${alpha}'` : ""}/>` +
    `</svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
}

/** The tile's box for each shape, as multiples of the card's width, for the stylesheet. */
const GHOST_BOX = Object.fromEntries(
  [WIDE, TALL].flatMap((s) => {
    const b = boxOf(s);
    return [
      [`--${s.name}-w`, round(b.w / s.w, 5)],
      [`--${s.name}-h`, round(b.h / s.w, 5)],
      [`--${s.name}-mid`, round((s.margin + s.h / 2) / s.w, 5)],
    ];
  }),
);

function GhostTile({
  place,
  fill,
  shadow = false,
  alpha,
  className,
}: {
  /** The tile's place in the queue. */
  place: number;
  fill: string;
  shadow?: boolean;
  alpha?: number;
  className?: string;
}) {
  return (
    <div
      className={cn(styles.ghostTile, className)}
      style={
        {
          "--n": place,
          "--wide": blank(WIDE, fill, shadow, alpha),
          "--tall": blank(TALL, fill, shadow, alpha),
        } as React.CSSProperties
      }
    >
      {GHOST_STRIPS.map((k) => (
        <i key={k} className={styles.ghostStrip} style={{ "--k": k } as React.CSSProperties} />
      ))}
    </div>
  );
}

function Ghost() {
  const tint = (place: number) =>
    ITEMS.find((item) => item.id === BASE[mod(place, BASE.length)])?.tint ?? "#FFFFFF";
  return (
    <div
      aria-hidden
      className={styles.ghost}
      style={{ ...GHOST_BOX, "--flowing": START, "--held": STILL } as React.CSSProperties}
    >
      <div className={cn(styles.half, styles.before)}>
        <div className={cn(styles.stage, styles.ghostStage)}>
          <GhostTile place={1} fill={SLAB} />
          <GhostTile place={2} fill={SLAB} alpha={0.72} className={styles.ghostNext} />
        </div>
      </div>
      <div className={cn(styles.half, styles.after)}>
        <div className={cn(styles.stage, styles.ghostStage)}>
          <GhostTile place={-1} fill={tint(-1)} shadow className={styles.ghostFar} />
          <GhostTile place={0} fill={tint(0)} shadow />
          <GhostTile place={1} fill={tint(1)} shadow />
        </div>
      </div>
    </div>
  );
}

export type NoonBandHandle = {
  /** Puts a sentence on the next tile to enter and carries it to the line. */
  send: (text: string) => void;
};

export type NoonBandProps = {
  /** Seconds for the row to advance by one tile. @default 5.5 */
  speed?: number;
  /** Tile height, as a percentage of the hero's height. @default 26 */
  tileHeight?: number;
  /** A tile is never wider than this share of the hero. @default 62 */
  maxWidth?: number;
  /** Tile width divided by tile height. Under 1, the tall faces are drawn. @default 16 / 9 */
  aspectRatio?: number;
  /** Space between tiles, as a percentage of a tile's height. @default 6 */
  gap?: number;
  /** Vertical centre of the row, as a percentage of the hero's height. @default 54 */
  axis?: number;
  /** How far the row has bent round by the frame's edge, in degrees. Clamped to 5–85. @default 62 */
  curve?: number;
  /** Width of the fade at the incoming end, as a percentage of the hero's width. @default 14 */
  fade?: number;
  /** Strips per tile. @default 20 */
  slices?: number;
  /** Let the stylesheet own the geometry, in place of the props above. See the note at the top. */
  responsive?: boolean;
  /** Gap, in px, between a sent tile and the centre line while it waits. @default 18 */
  rest?: number;
  /** Holds the row where it is. */
  paused?: boolean;
  /** Holds the row with one tile exactly half across the line. */
  still?: boolean;
  /** A tile's centre crossed the line (1), or a sent tile reached it (2). */
  onPulse?: (strength: number) => void;
  /** A sent tile has reached the line. */
  onArrive?: () => void;
  ref?: React.Ref<NoonBandHandle>;
  /** Content rendered above the band. */
  children?: React.ReactNode;
  className?: string;
};

export function NoonBand({
  speed = 5.5,
  tileHeight = 26,
  maxWidth = 62,
  aspectRatio = 16 / 9,
  gap = 6,
  axis = 54,
  curve = 62,
  fade = 14,
  slices = 20,
  responsive = false,
  rest = 18,
  paused = false,
  still = false,
  onPulse,
  onArrive,
  ref,
  children,
  className,
  ...props
}: Omit<React.ComponentProps<"section">, "ref"> & NoonBandProps) {
  const root = React.useRef<HTMLElement>(null);
  const probe = React.useRef<HTMLElement>(null);
  const before = React.useRef<HTMLDivElement>(null);
  const after = React.useRef<HTMLDivElement>(null);

  const [layout, setLayout] = React.useState<Layout | null>(null);
  /** The faces now in the store, and the shape of tile they were drawn for. */
  const [faces, setFaces] = React.useState<{ shape: Shape } | null>(null);

  React.useEffect(() => {
    const el = root.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      const geo: Geometry = {
        tile: tileHeight,
        maxWidth,
        aspect: aspectRatio,
        gap,
        curve,
        slices,
        fade,
      };
      if (responsive) {
        const css = getComputedStyle(el);
        const read = (name: string, fallback: number) => {
          const n = parseFloat(css.getPropertyValue(name));
          return Number.isFinite(n) ? n : fallback;
        };
        geo.gap = read("--band-gap", geo.gap);
        geo.curve = read("--band-curve", geo.curve);
        geo.slices = read("--band-slices", geo.slices);
        geo.fade = read("--band-fade", geo.fade);
        // The tile itself is measured, so the stylesheet may size it any way it likes.
        const box = probe.current?.getBoundingClientRect();
        if (box && box.height > 0) {
          geo.tilePx = box.height;
          geo.aspect = box.width / box.height;
        }
      }
      const next = measure(width, height, geo);
      setLayout((prev) => (same(prev, next) ? prev : next));
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [tileHeight, maxWidth, aspectRatio, gap, curve, slices, fade, responsive]);

  /* The faces are drawn once the shape and size they are needed at are known. */
  const draw = layout?.draw ?? 0;
  const shape = layout?.shape ?? null;
  const store = React.useRef<Record<string, Faces>>({});
  /** Sentences the visitor has sent, by tile, so they can be redrawn at another size or shape. */
  const sent = React.useRef<Record<string, string>>({});
  React.useEffect(() => {
    if (!draw || !shape) return;
    let wanted = true;
    const mine = Object.entries(sent.current);
    Promise.all([
      buildFaces(shape, draw),
      Promise.all(mine.map(([, text]) => buildYours(text, shape, draw))),
    ])
      .then(([six, yours]) => {
        const built: Record<string, Faces> = { ...six };
        mine.forEach(([id], i) => {
          built[id] = yours[i];
        });
        if (!wanted) {
          release(Object.values(built));
          return;
        }
        const old = store.current;
        store.current = { ...old, ...built };
        release(
          Object.keys(built)
            .map((id) => old[id])
            .filter(Boolean),
        );
        setFaces({ shape });
      })
      .catch(() => {
        // Nothing could be drawn. The plain row stays.
      });
    return () => {
      wanted = false;
    };
  }, [draw, shape]);
  React.useEffect(
    () => () => {
      release(Object.values(store.current));
      store.current = {};
    },
    [],
  );

  const ready = !!layout && !!faces && faces.shape === layout.shape;
  /* The drawn row fades in over the plain one, which is then taken away. The
   * row does not start moving until that has happened, so the two agree. */
  const [settled, setSettled] = React.useState(false);
  React.useEffect(() => {
    if (!ready || settled) return;
    const timer = window.setTimeout(() => setSettled(true), SETTLE);
    return () => window.clearTimeout(timer);
  }, [ready, settled]);

  /* Things the frame loop reads without restarting. */
  const live = React.useRef({ paused, still, speed, rest, settled, onPulse, onArrive });
  React.useLayoutEffect(() => {
    live.current = { paused, still, speed, rest, settled, onPulse, onArrive };
  });

  const engine = React.useRef<Engine>({
    phase: START,
    rate: 0,
    mode: "flow",
    from: 0,
    to: 0,
    clock: 0,
    length: 1,
    whole: 0,
    snapped: false,
    started: false,
    rules: [{ from: 0, cycle: BASE }],
    shown: [],
    rungs: [],
    seen: [],
  });
  const geometry = React.useRef<Layout | null>(null);

  React.useLayoutEffect(() => {
    const idea = before.current;
    const made = after.current;
    if (!layout || !faces || faces.shape !== layout.shape || !idea || !made) return;
    const st = engine.current;
    const L = layout;
    geometry.current = L;

    const tiles = [idea, made].map((stage) => Array.from(stage.children) as HTMLElement[]);
    const strips = tiles.map((row) => row.map((t) => Array.from(t.children) as HTMLElement[]));
    // Everything is assigned afresh for this layout.
    st.shown = Array(L.columns).fill(NaN);
    st.rungs = Array(L.columns).fill(-1);
    st.seen = [Array(L.columns).fill(false), Array(L.columns).fill(false)];
    for (const row of tiles) for (const t of row) t.style.visibility = "hidden";
    if (!st.started) {
      st.started = true;
      // The same question the stylesheet asks to place the plain row.
      const calm = live.current.still || window.matchMedia(CALM).matches;
      st.phase = calm ? STILL : START;
      st.snapped = live.current.still;
      st.whole = Math.floor(st.phase);
    }

    const half = L.tileDeg / 2 + L.edge;
    // The tile is laid out `over` times too large, in depth as well as width.
    const shrink = round(1 / L.over, 5);
    const spin = (theta: number) =>
      `translateZ(${L.radius}px) rotateY(${round(theta, 4)}deg) translateZ(${-L.radius}px) scale3d(${shrink},${shrink},${shrink})`;
    // An idea within this angle of the line has arrived, and is set as type.
    const touch = deg((live.current.rest + TOUCH) / L.radius);

    const paint = () => {
      const p = st.phase;
      for (let i = 0; i < L.columns; i++) {
        // The place in the queue this tile holds on its present lap.
        const n = i + L.columns * Math.ceil((p - i) / L.columns - 0.5);
        const theta = (n - p) * L.pitch;
        const face = store.current[holder(st.rules, n)];

        if (st.shown[i] !== n && face) {
          st.shown[i] = n;
          st.rungs[i] = -1;
          const url = `url(${face.product})`;
          for (const s of strips[1][i]) s.style.backgroundImage = url;
        }

        const see = [
          theta + half > 0 && theta - half < L.limit,
          theta - half < 0 && theta + half > -L.limit,
        ];
        for (let b = 0; b < 2; b++) {
          const el = tiles[b][i];
          if (see[b] !== st.seen[b][i]) {
            st.seen[b][i] = see[b];
            el.style.visibility = see[b] ? "visible" : "hidden";
          }
          if (see[b]) el.style.transform = spin(theta);
        }

        if (see[0] && face) {
          // One rung for the whole tile, by how far its leading edge is from the line.
          const lead = theta - L.tileDeg / 2;
          const r = lead <= touch ? 0 : rung(lead / L.bend);
          if (st.rungs[i] !== r) {
            st.rungs[i] = r;
            const url = `url(${face.idea[r]})`;
            for (const s of strips[0][i]) s.style.backgroundImage = url;
            // Squares keep their edges; type is smoothed.
            tiles[0][i].style.imageRendering = r ? "pixelated" : "auto";
          }
        }
      }
    };

    let frame = 0;
    let last = 0;
    const tick = (now: number) => {
      const dt = last ? Math.min(0.064, (now - last) / 1000) : 0;
      last = now;
      const { paused: held, still: stopped, speed: pace } = live.current;

      if (st.mode === "rush") {
        st.clock += dt;
        const x = Math.min(1, st.clock / st.length);
        st.phase = st.from + (st.to - st.from) * carry(x);
        if (x >= 1) {
          st.mode = "hold";
          st.clock = 0;
          st.rate = 0;
          st.whole = Math.floor(st.phase);
          live.current.onPulse?.(2);
          live.current.onArrive?.();
        }
      } else if (st.mode === "hold") {
        st.clock += dt;
        if (st.clock > 1.1) st.mode = "flow";
      } else {
        if (stopped && !st.snapped) {
          st.phase = Math.round(st.phase);
          st.whole = Math.floor(st.phase);
          st.rate = 0;
        }
        st.snapped = stopped;
        const target = held || stopped || !live.current.settled ? 0 : 1;
        st.rate += (target - st.rate) * (1 - Math.exp(-dt / 0.16));
        if (Math.abs(target - st.rate) < 0.001) st.rate = target;
        st.phase += (st.rate * dt) / pace;
        const whole = Math.floor(st.phase);
        if (whole !== st.whole) {
          st.whole = whole;
          live.current.onPulse?.(1);
        }
      }
      paint();
      frame = requestAnimationFrame(tick);
    };
    // Painted here, before the browser draws, so the row never shows a frame of nothing.
    paint();
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [layout, faces]);

  const count = React.useRef(0);
  React.useImperativeHandle(
    ref,
    () => ({
      send(text: string) {
        const L = geometry.current;
        if (!L) return;
        const id = `yours-${++count.current}`;
        sent.current[id] = text;
        setSettled(true);
        buildYours(text, L.shape, L.draw).then((made) => {
          const now = geometry.current;
          const st = engine.current;
          if (!now) {
            release([made]);
            return;
          }
          store.current[id] = made;

          // The next tile that is still wholly out of the frame on the left
          // takes the sentence; the six carry on behind it in their order.
          const n = Math.ceil(st.phase + now.limit / now.pitch + 0.05);
          let next = n;
          while (!BASE.includes(holder(st.rules, next))) next++;
          const first = BASE.indexOf(holder(st.rules, next));
          st.rules.push({
            from: n,
            cycle: [id, ...BASE.map((_, i) => BASE[(first + i) % BASE.length])],
          });
          st.shown = st.shown.map((v) => (v >= n ? NaN : v));

          const { still: stopped, rest: clear } = live.current;
          if (stopped) {
            // No travel: the sentence is simply there, half across the line.
            st.mode = "flow";
            st.phase = n;
            st.whole = n;
            st.snapped = true;
            live.current.onArrive?.();
            return;
          }
          const short = (now.tileDeg / 2 + deg(clear / now.radius)) / now.pitch;
          st.mode = "rush";
          st.from = st.phase;
          st.to = n - short;
          st.clock = 0;
          st.length = Math.min(2.6, Math.max(1.2, 0.7 + 0.5 * (st.to - st.from)));
        });
      },
    }),
    [],
  );

  /* ── markup ─────────────────────────────────────────────────── */

  let rows: React.ReactNode = null;
  if (layout) {
    const L = layout;
    const s = L.shape;
    const unit = L.boxW / boxOf(s).w;
    const centre = round((s.margin + s.h / 2) * unit);
    const far = L.radius * L.over;
    const lap = Math.max(2, Math.round(L.over * 1.5));
    const tile: React.CSSProperties = {
      left: `calc(50% - ${L.boxW / 2}px)`,
      top: `calc(var(--tgh-axis) - ${centre}px)`,
      width: L.boxW,
      height: L.boxH,
      transformOrigin: `50% ${centre}px`,
    };
    const strip = (k: number, idea: boolean): React.CSSProperties => ({
      left: (L.boxW - L.stripW) / 2,
      // Each strip runs on a little behind the next, so no ground shows between them.
      width: k === L.slices - 1 ? L.stripW : L.stripW + lap,
      height: L.boxH,
      transform: `translateZ(${round(far)}px) rotateY(${round(
        deg(((L.slices / 2 - (k + 0.5)) * L.stripW) / far),
        4,
      )}deg) translateZ(${round(-far)}px)`,
      // An idea's picture is the card alone; a product's is the whole box, shadow and all.
      backgroundSize: idea
        ? `${round(s.w * unit)}px ${round(s.h * unit)}px`
        : `${L.boxW}px ${L.boxH}px`,
      backgroundPosition: idea
        ? `${round(s.margin * unit - k * L.stripW)}px ${round(s.margin * unit)}px`
        : `${-k * L.stripW}px 0px`,
    });
    const stage: React.CSSProperties = {
      perspective: `${round(L.radius * CAMERA)}px`,
      perspectiveOrigin: "50% var(--tgh-axis)",
    };
    const row = (idea: boolean) =>
      Array.from({ length: L.columns }, (_, t) => (
        <div key={t} className={styles.tile} style={tile}>
          {Array.from({ length: L.slices }, (_, k) => (
            <i key={k} className={styles.strip} style={strip(k, idea)} />
          ))}
        </div>
      ));
    const mask = `linear-gradient(90deg, transparent, #000 ${L.fade * 2}%)`;
    rows = (
      <>
        <div
          aria-hidden
          className={cn(styles.half, styles.before)}
          style={{ maskImage: mask, WebkitMaskImage: mask }}
        >
          <div ref={before} className={styles.stage} style={stage}>
            {row(true)}
          </div>
        </div>
        <div aria-hidden className={cn(styles.half, styles.after)}>
          <div ref={after} className={styles.stage} style={stage}>
            {row(false)}
          </div>
        </div>
      </>
    );
  }

  const exposed = responsive
    ? undefined
    : {
        "--tgh-axis": `${axis}%`,
        "--tgh-tile": `min(${tileHeight}cqh, ${round(maxWidth / aspectRatio, 4)}cqw)`,
      };

  return (
    <section
      ref={root}
      className={className}
      {...props}
      style={{ containerType: "size", ...exposed, ...props.style } as React.CSSProperties}
    >
      <div className={styles.flow}>
        {responsive && !settled ? <Ghost /> : null}
        <div className={styles.rows} style={{ opacity: ready ? 1 : 0 }}>
          {rows}
        </div>
      </div>
      {responsive ? <i ref={probe} aria-hidden className={styles.probe} /> : null}
      {children}
    </section>
  );
}

export default NoonBand;
