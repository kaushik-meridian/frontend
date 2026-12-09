"use client";

import {
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type FocusEvent,
  type FormEvent,
  type MouseEvent,
  type SyntheticEvent,
} from "react";
import { Spinner } from "../../_ds/components";
import ds from "../../_ds/ds.module.css";
import { Thinking } from "../../_ds/product";
import { EXAMPLE_IDEAS, startUrl } from "../_config/site";
import type { Showcase } from "../_lib/api";
import { cx, goToHash } from "../_lib/dom";
import { useLanding } from "../_lib/store";
import { useReducedMotion } from "../_lib/useGsap";
import l from "../landing.module.css";
import s from "./HeroNoon.module.css";

/*
 * Hero H2, "a.m. / p.m.": mood 3's composition (frontend/app/moods/3) on the brand kit.
 *
 * A white line stands at the centre: the meridian. Left of it is the kit's dawn ground
 * (a.m., before Meridian); right of it the noon ground (p.m., after Meridian). A band of
 * tiles drifts left to right across it. Each tile is one real showcase: left of the line
 * it shows the founder's problem on a paper slab, right of it the product built with
 * Meridian on a white card. The change happens exactly at the line.
 *
 * How the band works:
 *   two tracks    ideas and products are two identical rows of tiles. The idea layer is
 *                 clipped to the left of the line, the product layer to its right, so a
 *                 tile on the line shows both faces, cut at the line
 *   one loop      a single requestAnimationFrame writes the same translateX to both
 *                 tracks and nothing else. Geometry is measured on resize, never per frame
 *   focus ladder  a fixed mask fades far idea tiles into the ground; near ones are crisp
 *   holds         hovering the band, the prompt in use, the pause button, the hero off
 *                 screen or all but covered by the next section, a hidden tab or an open
 *                 showcase: the band eases to a stop
 *   the line      its glow swells to about twice the kit's --shadow-glow each time a tile's
 *                 leading edge reaches it, then settles; it swells into the send button
 *
 * Settle (design/landing/reanimate/transitions.md 4.2): the section carries StringTune's
 * --gone (0 at the top of the page, 1 once the hero has left the screen) and one inner
 * wrapper lags behind the page with it while the paper sheet below covers the hero. Only the
 * idea layer and the words dim; white cards on indigo never take an opacity.
 *
 * The entrance is CSS, so the headline never waits on script or data.
 */

/* ── timing and geometry ──────────────────────────────────────── */

/** The band advances one tile in this share of the kit's drift (64s / 8 = 8s). */
const TILES_PER_DRIFT = 8;
/** Seconds the band takes to ease into or out of a hold. */
const SETTLE = 0.32;
/** Placeholder tiles while the feed loads (the live feed has six). */
const LOADING_COUNT = 6;
/** An idea face shows about this many characters, cut at a word boundary. */
const CUT = 90;
/** Past this share of the hero's exit the paper all but covers it, and the band holds (transitions.md 4.2). */
const COVERED = 0.85;
/** The line's glow at the height of a crossing, as a multiple of --shadow-glow's spread. */
const FLARE = 2;
const CALM = "(prefers-reduced-motion: reduce)";
/** Phones: the split runs through the band only, so the top of the hero is all dawn. */
const PHONE = "(max-width: 767px)";

const round = (n: number) => +n.toFixed(2);
const mod = (n: number, m: number) => ((n % m) + m) % m;

const seconds = (v: string, fallback: number) => {
  const t = v.trim();
  if (!t) return fallback;
  const n = parseFloat(t);
  if (!Number.isFinite(n)) return fallback;
  return t.endsWith("ms") ? n / 1000 : n;
};

/** The kit's motion tokens, read where a script needs them (DESIGN.md: name the token, never the number). */
function readTokens() {
  const css = getComputedStyle(document.documentElement);
  return {
    drift: seconds(css.getPropertyValue("--duration-drift"), 64),
    base: seconds(css.getPropertyValue("--duration-base"), 0.24),
    slow: seconds(css.getPropertyValue("--duration-slow"), 0.42),
    scene: seconds(css.getPropertyValue("--duration-scene"), 0.7),
    enter: css.getPropertyValue("--ease-enter").trim() || "ease-out",
    standard: css.getPropertyValue("--ease-standard").trim() || "ease-out",
  };
}

/**
 * Which showcase a slot holds. The band moves right, so the next tile to cross is the one to
 * its left: slots count down through the list. At first paint slot 1 is half across the line
 * and slot 2 is a whole product on the right, so slot 2 holds the first showcase.
 */
const FIRST = 2;
const itemAt = (slot: number, n: number) => mod(FIRST - slot, n);

/** Tiles in one track: enough copies of the list to cover a screen twice over, with room to carry a sent idea. */
const repsFor = (n: number) => Math.min(12, Math.max(3, Math.ceil(2 + 2560 / (n * 460))));

/** The engine's own curve for carrying a sent idea: leaves rest and arrives at rest, no overshoot. */
const carry = (k: number) => k * k * k * (k * (k * 6 - 15) + 10);

/** Real text, shortened: cut at a word boundary near `max`, with an ellipsis. */
function cut(text: string, max = CUT) {
  const t = text.replace(/\s+/g, " ").trim();
  if (t.length <= max) return t;
  const head = t.slice(0, max + 1);
  const at = head.lastIndexOf(" ");
  const base = at > max * 0.6 ? head.slice(0, at) : t.slice(0, max);
  return `${base.replace(/[\s,.;:!?–—-]+$/u, "")}…`;
}

/* ── the swell ────────────────────────────────────────────────── */

/*
 * The line swells into the send button: a circle on the line, joined to it above and below
 * by a concave neck. Re-derived from mood 3's swell() for the kit's 2px line: each neck is a
 * circle of radius `neck` touching the line's edge and, outside, the button's circle.
 */
function swell(radius: number, half: number, neck: number) {
  const y = Math.sqrt((radius + neck) ** 2 - (half + neck) ** 2);
  const k = radius / (radius + neck);
  const tx = round((half + neck) * k);
  const ty = round(y * k);
  const Y = round(y);
  return (
    `M${-half} ${-Y}A${neck} ${neck} 0 0 1 ${-tx} ${-ty}` +
    `A${radius} ${radius} 0 0 0 ${-tx} ${ty}` +
    `A${neck} ${neck} 0 0 1 ${-half} ${Y}H${half}` +
    `A${neck} ${neck} 0 0 1 ${tx} ${ty}` +
    `A${radius} ${radius} 0 0 0 ${tx} ${-ty}` +
    `A${neck} ${neck} 0 0 1 ${half} ${-Y}Z`
  );
}

/** The send button is 64 across (spacing-xxxl) on a line 2 wide; its box is 72 by 104, centred on it. */
const SWELL = swell(32, 1, 22);

/* ── the hours ────────────────────────────────────────────────── */

/*
 * A hairline ruler along the top edge in ten-minute steps, six hours either side of the
 * line, a longer tick on each hour. No numerals and no mark at noon: the line is noon.
 */
const STEPS = 78;
const NOON = STEPS / 2;

function Hours() {
  const ticks = [];
  for (let i = 1; i < STEPS; i++) {
    if (i === NOON) continue;
    const hour = (i - 3) % 6 === 0;
    const half = i % 6 === 0;
    ticks.push(
      <line
        key={i}
        x1={i}
        x2={i}
        y1={0}
        y2={hour ? 10 : half ? 6 : 3.5}
        className={cx(i < NOON ? s.tickBefore : s.tickAfter, !hour && !half && s.tickMinor)}
      />,
    );
  }
  return (
    <svg className={s.hours} viewBox={`0 0 ${STEPS} 10`} preserveAspectRatio="none" aria-hidden>
      {ticks}
    </svg>
  );
}

/* ── the faces ────────────────────────────────────────────────── */

type Face =
  | { kind: "showcase"; item: Showcase; idea: string; index: number }
  | { kind: "loading" }
  | { kind: "blank" }
  | { kind: "yours"; text: string };

/*
 * When a face changes (the feed arriving, a sent idea), its words fade in; the slab or card
 * under them stays solid, so a white card on indigo never shows the indigo through it.
 */
function IdeaFace({ face }: { face: Face }) {
  if (face.kind === "blank") return <div className={cx(s.slab, s.slabBlank)} />;
  if (face.kind === "loading")
    return (
      <div className={s.slab}>
        <span className={s.slabLabel}>The problem</span>
        <span className={s.bars}>
          <i />
          <i />
          <i />
        </span>
      </div>
    );
  const yours = face.kind === "yours";
  return (
    <div className={s.slab}>
      {/* DRAFT: "Your idea" labels the visitor's own sentence. */}
      <span className={cx(s.slabLabel, yours && s.faceIn)}>{yours ? "Your idea" : "The problem"}</span>
      <p className={cx(s.slabText, s.faceIn)}>{yours ? cut(face.text) : face.idea}</p>
    </div>
  );
}

const markLoaded = (e: SyntheticEvent<HTMLImageElement>) => {
  e.currentTarget.dataset.loaded = "";
};
const markFailed = (e: SyntheticEvent<HTMLImageElement>) => {
  e.currentTarget.hidden = true;
};
/** A picture that was cached may finish before React listens; this catches it. */
const markIfLoaded = (img: HTMLImageElement | null) => {
  if (img?.complete && img.naturalWidth > 0) img.dataset.loaded = "";
};

function ProductFace({ face, slot, eager }: { face: Face; slot: number; eager: boolean }) {
  // Error or empty: a quiet face (white at 12% with a hairline), never a blank white card that reads as a broken picture.
  if (face.kind === "blank") return <div className={cx(s.card, s.cardBlank)} />;
  if (face.kind === "loading")
    return (
      <div className={s.card}>
        <div className={s.shot} />
        <div className={s.meta}>
          <i className={s.barName} />
          <i className={s.barTag} />
        </div>
      </div>
    );
  if (face.kind === "yours")
    return (
      <div className={cx(s.card, s.yours)}>
        {/* DRAFT copy, from BUILD-2: the visitor's sentence, and Astra starting on it. */}
        <div className={cx(s.yoursHead, s.faceIn)}>
          <span className={s.slabLabel}>Your idea</span>
          <p className={s.yoursText}>{face.text}</p>
        </div>
        <div className={cx(s.yoursFoot, s.faceIn)}>
          <Thinking>Opening Meridian with your idea…</Thinking>
        </div>
      </div>
    );
  const { item } = face;
  return (
    <div className={cx(s.card, s.cardLive)} data-slot={slot}>
      {/* The picture's box is reserved by the card's grid; the picture fades in inside it once loaded. */}
      <div className={s.shot} data-shot>
        {item.preview_image_url ? (
          // The picture comes from the API at run time (preview_image_url, through Next's optimiser); it is never copied into this app.
          // eslint-disable-next-line @next/next/no-img-element
          <img
            className={s.img}
            src={item.preview_image_url}
            alt=""
            loading={eager ? "eager" : "lazy"}
            decoding="async"
            draggable={false}
            ref={markIfLoaded}
            onLoad={markLoaded}
            onError={markFailed}
          />
        ) : null}
      </div>
      <div className={cx(s.meta, s.faceIn)}>
        <span className={s.name}>{item.name}</span>
        {item.stage ? <span className={cx(ds.tag, ds.tagStatus, s.tag)}>{item.stage}</span> : null}
      </div>
    </div>
  );
}

/* ── the engine ───────────────────────────────────────────────── */

type Geo = {
  /** Band width, the line's x in it, a tile's width and the distance from one tile to the next (px). */
  W: number;
  lineX: number;
  tileW: number;
  pitch: number;
  /** One copy of the list (px): the loop's period. */
  P: number;
};

type Engine = {
  /** The tracks' translateX, kept in [-P, 0) while flowing. */
  x: number;
  /** Share of full speed, eased toward 0 (held) or 1 (flowing). */
  rate: number;
  mode: "flow" | "rush" | "arrived";
  from: number;
  to: number;
  t: number;
  len: number;
  /** Index of the next tile whose leading edge will cross the line, to notice each crossing. */
  edge: number | null;
  started: boolean;
  running: boolean;
  frame: number;
  last: number;
};

type Holds = {
  hover: boolean;
  focus: boolean;
  /** The visitor pressed pause. */
  user: boolean;
  /** The visitor has not chosen yet, so the system's reduced-motion setting decides. */
  auto: boolean;
  away: boolean;
  /** The next section all but covers the hero (Settle past COVERED). */
  covered: boolean;
  hidden: boolean;
  dialog: boolean;
};

type EngineApi = {
  wake: () => void;
  /** Carries the tile just left of the line across it; returns the slot it chose. */
  rush: (onArrive: () => void) => number | null;
  reset: () => void;
  /** The product tile now showing a showcase, for the detail view to grow from. */
  tileFor: (index: number) => HTMLElement | null;
};

/* ── the first screen ─────────────────────────────────────────── */

export function HeroNoon() {
  const { feed, seed, open, openShowcase } = useLanding();
  const reduced = useReducedMotion();
  /** What the visitor chose with the button; until then the system setting decides. */
  const [chosen, setChosen] = useState<boolean | null>(null);
  const playing = chosen ?? !reduced;

  const [value, setValue] = useState("");
  const [sending, setSending] = useState(false);
  const [yours, setYours] = useState<{ slot: number; text: string } | null>(null);

  const hero = useRef<HTMLElement>(null);
  const band = useRef<HTMLDivElement>(null);
  const ideaTrack = useRef<HTMLDivElement>(null);
  const productTrack = useRef<HTMLDivElement>(null);
  const flareEl = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const holds = useRef<Holds>({
    hover: false,
    focus: false,
    user: false,
    auto: true,
    away: false,
    covered: false,
    hidden: false,
    dialog: false,
  });
  const api = useRef<EngineApi | null>(null);
  const engine = useRef<Engine>({
    x: 0,
    rate: 0,
    mode: "flow",
    from: 0,
    to: 0,
    t: 0,
    len: 1,
    edge: null,
    started: false,
    running: false,
    frame: 0,
    last: 0,
  });
  const geo = useRef<Geo | null>(null);

  /* What the band shows. */
  const items = feed.showcases;
  const mode: "loading" | "ready" | "blank" = feed.status === "loading" ? "loading" : items.length ? "ready" : "blank";
  const n = mode === "ready" ? items.length : mode === "loading" ? LOADING_COUNT : 3;
  const total = mode === "blank" ? 3 : n * repsFor(n);
  const ideas = useMemo(() => items.map((x) => cut(x.problem_statement || x.tagline || x.name)), [items]);

  const faces = useMemo<Face[]>(
    () =>
      Array.from({ length: total }, (_, i): Face => {
        if (yours && yours.slot === i) return { kind: "yours", text: yours.text };
        if (mode === "blank") return { kind: "blank" };
        if (mode === "loading") return { kind: "loading" };
        const index = itemAt(i, n);
        return { kind: "showcase", item: items[index], idea: ideas[index], index };
      }),
    [total, yours, mode, n, items, ideas],
  );

  /* "Fork & start this project" in a showcase hands its idea to the prompt. */
  const [seenSeed, setSeenSeed] = useState(0);
  if (seed && seed.at !== seenSeed) {
    setSeenSeed(seed.at);
    setValue(seed.text);
  }
  // The seed comes from the showcase dialog, which keeps the page inert while it is open and hands
  // focus back to whatever opened it as it closes. So the prompt takes focus once the dialog has gone,
  // a duration-base later, and once per seed (the pattern of H1, HeroLight.tsx).
  const seedFocused = useRef(0);
  useEffect(() => {
    if (!seenSeed || open || seedFocused.current === seenSeed) return;
    const timer = window.setTimeout(() => {
      seedFocused.current = seenSeed;
      input.current?.focus({ preventScroll: true });
    }, readTokens().base * 1000);
    return () => window.clearTimeout(timer);
  }, [seenSeed, open]);

  /*
   * The header's tone over the hero: ink on dawn, white on noon ("split"). On a phone the split runs
   * through the band only and the top of the hero is all dawn, so the header stays ink ("light").
   * Set before the header first reads it (its effects run after this layout effect).
   */
  useLayoutEffect(() => {
    const root = hero.current;
    if (!root) return;
    const q = window.matchMedia(PHONE);
    const sync = () => {
      root.dataset.headerTone = q.matches ? "light" : "split";
    };
    sync();
    q.addEventListener("change", sync);
    return () => q.removeEventListener("change", sync);
  }, []);

  /* ── the loop ── */
  useLayoutEffect(() => {
    const root = hero.current;
    const bandEl = band.current;
    const a = ideaTrack.current;
    const b = productTrack.current;
    if (!root || !bandEl || !a || !b) return;
    const e = engine.current;
    const still = mode === "blank";
    const calmQuery = window.matchMedia(CALM);
    const calm = () => calmQuery.matches;
    const tk = readTokens();
    const held = () => {
      const h = holds.current;
      // Until the visitor chooses, less motion means a still band, from the very first frame.
      return h.hover || h.focus || h.user || (h.auto && calm()) || h.away || h.covered || h.hidden || h.dialog || still;
    };

    const write = () => {
      const t = `translate3d(${e.x.toFixed(2)}px,0,0)`;
      a.style.transform = t;
      b.style.transform = t;
    };

    /* Everything the loop needs, read from layout once per size. */
    const measure = () => {
      const W = bandEl.clientWidth;
      const first = a.children[0] as HTMLElement | undefined;
      const second = a.children[1] as HTMLElement | undefined;
      if (!W || !first) return;
      const tileW = first.offsetWidth;
      const pitch = second ? second.offsetLeft - first.offsetLeft : tileW;
      const next: Geo = { W, lineX: W / 2, tileW, pitch, P: n * pitch };
      const prev = geo.current;
      if (!e.started || still) {
        // First paint: one tile exactly half across the line (the same place the stylesheet put it).
        e.x = next.lineX - pitch - tileW / 2;
        e.started = true;
        e.edge = null;
      } else if (prev && prev.pitch > 0) {
        // A new size: keep the same tile at the same point of its crossing.
        const u = (prev.lineX - e.x) / prev.pitch;
        e.x = next.lineX - u * next.pitch;
      }
      geo.current = next;
      if (e.mode === "flow" && next.P > 0) {
        while (e.x >= 0) e.x -= next.P;
        while (e.x < -next.P) e.x += next.P;
      }
      write();
    };

    /*
     * The crossing: as a leading edge reaches the line, its glow swells toward twice --shadow-glow
     * (a second glow layer rising in opacity and spread) on duration-slow and ease-enter, then
     * settles on duration-scene. Opacity and transform only, so it never repaints the page.
     */
    const flareMs = (tk.slow + tk.scene) * 1000;
    const peak = tk.slow / (tk.slow + tk.scene);
    let flareAnim: Animation | null = null;
    const flare = () => {
      const el = flareEl.current;
      if (!el || calm() || typeof el.animate !== "function") return;
      // A crossing during a flare starts from the glow as it is, so it never dips.
      const from = flareAnim ? Math.min(1, parseFloat(getComputedStyle(el).opacity) || 0) : 0;
      const next = el.animate(
        [
          { opacity: from, transform: `scaleX(${round(1 + (FLARE - 1) * from)})`, easing: tk.enter },
          { opacity: 1, transform: `scaleX(${FLARE})`, offset: peak, easing: tk.standard },
          { opacity: 0, transform: "scaleX(1)" },
        ],
        { duration: flareMs },
      );
      flareAnim?.cancel();
      flareAnim = next;
      next.onfinish = () => {
        if (flareAnim === next) flareAnim = null;
      };
    };

    let arrive: (() => void) | null = null;

    /** Notices a leading edge reaching the line: the count steps down as one crosses; a wrap steps it up. */
    const crossing = (g: Geo) => {
      const edge = Math.floor((g.lineX - g.tileW - e.x) / g.pitch);
      const crossed = e.edge !== null && edge < e.edge;
      e.edge = edge;
      return crossed;
    };

    const tick = (now: number) => {
      e.frame = 0;
      const g = geo.current;
      if (!g || !(g.P > 0)) {
        e.running = false;
        return;
      }
      const dt = e.last ? Math.min(0.05, (now - e.last) / 1000) : 0;
      e.last = now;

      if (e.mode === "rush") {
        e.t += dt;
        const k = Math.min(1, e.t / e.len);
        e.x = e.from + (e.to - e.from) * carry(k);
        if (crossing(g)) flare();
        write();
        if (k >= 1) {
          e.mode = "arrived";
          e.running = false;
          e.last = 0;
          arrive?.();
          return;
        }
      } else if (e.mode === "flow") {
        const target = held() ? 0 : 1;
        e.rate += (target - e.rate) * (1 - Math.exp(-dt / SETTLE));
        if (Math.abs(target - e.rate) < 0.002) e.rate = target;
        e.x += e.rate * (g.pitch / (tk.drift / TILES_PER_DRIFT)) * dt;
        while (e.x >= 0) e.x -= g.P;
        if (crossing(g) && e.rate > 0.25) flare();
        write();
        if (target === 0 && e.rate === 0) {
          e.running = false;
          e.last = 0;
          return;
        }
      } else {
        e.running = false;
        e.last = 0;
        return;
      }
      e.frame = requestAnimationFrame(tick);
    };

    const wake = () => {
      if (e.running || e.mode === "arrived" || still) return;
      if (e.mode === "flow" && held() && e.rate === 0) return;
      e.running = true;
      e.last = 0;
      e.frame = requestAnimationFrame(tick);
    };

    api.current = {
      wake,
      rush(onArrive) {
        const g = geo.current;
        if (!g || !(g.P > 0) || still) return null;
        // The tile just left of the line: its right edge is at or before the line.
        let slot = Math.floor((g.lineX - g.tileW - e.x) / g.pitch);
        let from = e.x;
        const margin = Math.min(g.tileW * 0.06, 24);
        let to = g.lineX + margin - slot * g.pitch;
        // Stay inside the drawn track: shift back one period first (the rows repeat, so nothing moves on screen).
        if (to >= 0) {
          from -= g.P;
          to -= g.P;
          slot += n;
        }
        if (slot < 0 || slot >= total) return null;
        e.x = from;
        e.mode = "rush";
        e.from = from;
        e.to = to;
        e.t = 0;
        e.len = Math.min(2, Math.max(1.1, 0.8 + (to - from) / 900));
        e.rate = 0;
        // The shift above moves the crossing count by a period: start counting afresh.
        e.edge = null;
        arrive = onArrive;
        write();
        cancelAnimationFrame(e.frame);
        e.running = true;
        e.last = 0;
        e.frame = requestAnimationFrame(tick);
        return slot;
      },
      reset() {
        arrive = null;
        e.mode = "flow";
        e.rate = 0;
        e.edge = null;
        const g = geo.current;
        if (g && g.P > 0) {
          while (e.x >= 0) e.x -= g.P;
          while (e.x < -g.P) e.x += g.P;
        }
        write();
        wake();
      },
      tileFor(index) {
        const g = geo.current;
        if (!g || !(g.pitch > 0)) return null;
        for (let k = mod(FIRST - index, n); k < total; k += n) {
          const left = e.x + k * g.pitch;
          if (left + g.tileW > g.lineX && left < g.W) {
            const tile = b.children[k] as HTMLElement | undefined;
            return tile?.querySelector<HTMLElement>("[data-shot]") ?? tile ?? null;
          }
        }
        return null;
      },
    };

    measure();
    const ro = new ResizeObserver(() => measure());
    ro.observe(root);
    ro.observe(bandEl);

    // Settle: once the paper sheet all but covers the hero, the band holds rather than run under it.
    // The same range as StringTune's --gone on the section: 0 at the top of the page, 1 once it has left.
    const onScroll = () => {
      if (holds.current.away) return;
      const r = root.getBoundingClientRect();
      const covered = r.height > 0 && -r.top / r.height > COVERED;
      if (covered === holds.current.covered) return;
      holds.current.covered = covered;
      wake();
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    // Off screen or in a hidden tab, the band holds.
    const io = new IntersectionObserver(([entry]) => {
      holds.current.away = !entry.isIntersecting;
      onScroll();
      wake();
    });
    io.observe(root);
    const onVisibility = () => {
      holds.current.hidden = document.visibilityState === "hidden";
      wake();
    };
    onVisibility();
    document.addEventListener("visibilitychange", onVisibility);

    wake();

    return () => {
      ro.disconnect();
      io.disconnect();
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("visibilitychange", onVisibility);
      cancelAnimationFrame(e.frame);
      flareAnim?.cancel();
      e.running = false;
      e.frame = 0;
      e.last = 0;
      api.current = null;
    };
  }, [mode, n, total]);

  /* The pause button and an open showcase hold the band. */
  useEffect(() => {
    holds.current.user = !playing;
    holds.current.auto = chosen === null;
    api.current?.wake();
  }, [playing, chosen]);
  useEffect(() => {
    holds.current.dialog = !!open;
    api.current?.wake();
  }, [open]);

  /* Leaving for the app. Timers are cleared if the page goes first. */
  const timers = useRef<number[]>([]);
  useEffect(() => {
    const pending = timers.current;
    // Coming back with the browser's back button restores the page as it was left: start over.
    const onShow = (ev: PageTransitionEvent) => {
      if (!ev.persisted) return;
      setYours(null);
      setSending(false);
      api.current?.reset();
    };
    window.addEventListener("pageshow", onShow);
    return () => {
      window.removeEventListener("pageshow", onShow);
      pending.forEach((t) => window.clearTimeout(t));
    };
  }, []);

  const holdFocus = (on: boolean) => {
    holds.current.focus = on;
    api.current?.wake();
  };
  const onFocusIn = () => holdFocus(true);
  const onFocusOut = (ev: FocusEvent<HTMLElement>) => {
    if (!ev.currentTarget.contains(ev.relatedTarget as Node | null)) holdFocus(false);
  };

  const submit = (ev: FormEvent) => {
    ev.preventDefault();
    if (sending) return;
    const text = value.replace(/\s+/g, " ").trim();
    if (!text) {
      input.current?.focus();
      return;
    }
    // Astra's chat lives in the app; its landing opens the chat with this sentence already sent.
    let left = false;
    const go = () => {
      if (left) return;
      left = true;
      window.location.assign(startUrl(text));
    };
    setSending(true);
    const calm = !playing || window.matchMedia(CALM).matches;
    const run = api.current;
    if (calm || mode !== "ready" || !run) {
      go();
      return;
    }
    const tk = readTokens();
    const slot = run.rush(() => {
      // The sentence shows on its product face for a moment, then the app opens.
      timers.current.push(window.setTimeout(go, (tk.scene + tk.slow) * 1000));
    });
    if (slot === null) {
      go();
      return;
    }
    setYours({ slot, text });
    // Should the frames stop (a hidden tab), leave anyway: the carry takes at most 2s.
    timers.current.push(window.setTimeout(go, (2 + tk.scene + tk.slow + 1.5) * 1000));
  };

  /* A tile on the line is two halves in two tracks; under the pointer both lift together. */
  const lifted = useRef<HTMLElement | null>(null);
  const pairHover = (ev: MouseEvent<HTMLDivElement>) => {
    const tile = (ev.target as HTMLElement).closest<HTMLElement>("[data-slot]");
    const twin = tile ? ((ideaTrack.current?.children[Number(tile.dataset.slot)] as HTMLElement | undefined) ?? null) : null;
    if (twin === lifted.current) return;
    lifted.current?.removeAttribute("data-lift");
    twin?.setAttribute("data-lift", "");
    lifted.current = twin;
  };
  const unpairHover = () => {
    lifted.current?.removeAttribute("data-lift");
    lifted.current = null;
  };

  const onBandClick = (ev: MouseEvent<HTMLDivElement>) => {
    if (mode !== "ready" || sending) return;
    const tile = (ev.target as HTMLElement).closest<HTMLElement>("[data-slot]");
    if (!tile) return;
    const slot = Number(tile.dataset.slot);
    if (!Number.isFinite(slot) || (yours && yours.slot === slot)) return;
    openShowcase(items[itemAt(slot, n)], tile.querySelector<HTMLElement>("[data-shot]") ?? tile);
  };

  return (
    <section
      ref={hero}
      id="top"
      className={s.hero}
      data-ground="dawn"
      aria-labelledby="noon-title"
      string="progress"
      string-id="hero-noon"
      string-key="--gone"
      string-enter-el="top"
      string-enter-vp="top"
      string-exit-el="bottom"
      string-exit-vp="top"
    >
      {/* Settle: everything in the hero lags behind the page with --gone while the paper sheet covers it. */}
      <div className={s.settle}>
        {/* a.m. | p.m.: the kit's dawn and noon grounds, split crisply at the line. */}
        <div className={cx(s.ground, s.dawn, ds.dawn)} aria-hidden />
        <div className={cx(s.ground, s.noon, ds.noon)} aria-hidden />
        <div className={cx(ds.grain, s.grain)} aria-hidden />
        <Hours />

        {/* The kit's Line: 2px white with its glow, and a second glow that swells as a tile crosses. */}
        <div className={s.lineGlow} aria-hidden />
        <div ref={flareEl} className={s.flare} aria-hidden />
        <div className={s.line} aria-hidden />

        <h1 id="noon-title" className={s.headline}>
          <span className={cx(s.word, s.build)}>
            <span className={s.wordIn}>Build</span>
          </span>{" "}
          <span className={cx(s.word, s.anything)}>
            <span className={s.wordIn}>anything.</span>
          </span>
        </h1>

        <div
          ref={band}
          className={s.band}
          data-mode={mode}
          onPointerEnter={(ev) => {
            if (ev.pointerType !== "mouse") return;
            holds.current.hover = true;
            api.current?.wake();
          }}
          onPointerLeave={() => {
            holds.current.hover = false;
            api.current?.wake();
          }}
        >
          <div className={cx(s.layer, s.ideas)} aria-hidden>
            <div ref={ideaTrack} className={s.track}>
              {faces.map((face, i) => (
                <div key={i} className={s.slot}>
                  <IdeaFace key={face.kind === "showcase" ? face.item.slug : face.kind} face={face} />
                </div>
              ))}
            </div>
          </div>
          <div
            className={cx(s.layer, s.products)}
            aria-hidden
            onClick={onBandClick}
            onMouseOver={pairHover}
            onMouseLeave={unpairHover}
          >
            <div ref={productTrack} className={s.track}>
              {faces.map((face, i) => (
                <div key={i} className={s.slot}>
                  <ProductFace key={face.kind === "showcase" ? face.item.slug : face.kind} face={face} slot={i} eager={i < n} />
                </div>
              ))}
            </div>
          </div>
        </div>

        <form className={s.ask} onSubmit={submit} onFocus={onFocusIn} onBlur={onFocusOut} aria-busy={sending || undefined}>
          <div className={cx(ds.prompt, s.prompt)}>
            <label htmlFor="noon-idea" className={l.srOnly}>
              Describe your business idea
            </label>
            <input
              id="noon-idea"
              ref={input}
              className={cx(ds.promptInput, s.input)}
              value={value}
              onChange={(ev) => setValue(ev.target.value)}
              placeholder="Describe your business idea…"
              autoComplete="off"
              maxLength={1500}
              enterKeyHint="go"
              readOnly={sending}
            />
            <button type="submit" className={s.send} aria-label="Start with this idea" aria-busy={sending || undefined}>
              <svg className={s.swell} viewBox="-36 -52 72 104" aria-hidden>
                <path d={SWELL} />
              </svg>
              {/* Sending puts the kit's spinner in the circle, 20 across (DESIGN.md, Prompt bar and Feedback). */}
              {sending ? (
                <span className={s.spin}>
                  <Spinner size={20} />
                </span>
              ) : (
                <svg className={s.arrow} viewBox="0 0 20 20" fill="none" aria-hidden>
                  <path d="M4 10h11M11 5l5 5-5 5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              )}
            </button>
          </div>
          <p className={cx(ds.promptNote, s.note)}>No account needed. An idea is all you need.</p>
          <ul className={s.chips} aria-label="Example ideas">
            {EXAMPLE_IDEAS.map((idea) => (
              <li key={idea}>
                <button
                  type="button"
                  className={s.chip}
                  disabled={sending}
                  onClick={() => {
                    setValue(idea);
                    input.current?.focus();
                  }}
                >
                  {idea}
                </button>
              </li>
            ))}
          </ul>
          <p className={s.promise}>
            <span className={s.promiseMain}>Validate ideas. Launch your MVP. Get pilot users.</span>
            <span className={s.promiseSub}>Know your idea, before you build.</span>
          </p>
          <p className={l.srOnly} aria-live="polite">
            {sending ? "Opening Meridian with your idea…" : ""}
          </p>
        </form>

        <div className={s.foot}>
          <div className={s.footBefore}>
            <p className={cx(s.corner, s.am)}>
              <span className={s.hour}>a.m.</span>
              <span className={s.meaning}>before Meridian</span>
            </p>
            {mode !== "blank" ? (
              <button
                type="button"
                className={s.pause}
                onClick={() => setChosen(!playing)}
                aria-label={playing ? "Pause the moving band" : "Play the moving band"}
              >
                <svg viewBox="0 0 16 16" aria-hidden>
                  {playing ? <path d="M4 3h3v10H4zM9 3h3v10H9z" /> : <path d="M4.5 2.6v10.8L13 8z" />}
                </svg>
                <span className={s.pauseLabel}>{playing ? "Pause" : "Play"}</span>
              </button>
            ) : null}
          </div>
          <div className={s.footAfter}>
            <a href="#showcases" className={s.all} onClick={goToHash}>
              All showcases
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden>
                <path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </a>
            <p className={cx(s.corner, s.pm)}>
              <span className={s.hour}>p.m.</span>
              <span className={s.meaning}>after Meridian</span>
            </p>
          </div>
        </div>
        {/* The crossings for people who cannot see the band; each opens its showcase. DRAFT wording. */}
        {mode === "ready" ? (
          <div className={s.crossings} onFocus={onFocusIn} onBlur={onFocusOut}>
            <p id="noon-crossings" className={l.srOnly}>
              Ideas that crossed the line, and the products founders built from them with Meridian
            </p>
            <ul aria-labelledby="noon-crossings">
              {items.map((item, i) => (
                <li key={item.slug}>
                  <span className={l.srOnly}>
                    {`${ideas[i]} Crossed the line and became ${item.name}${item.stage ? `, ${item.stage}` : ""}.`}
                  </span>
                  <button
                    type="button"
                    className={s.crossOpen}
                    onClick={() => openShowcase(item, api.current?.tileFor(i) ?? null)}
                  >
                    Open {item.name}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </div>
    </section>
  );
}

export default HeroNoon;
