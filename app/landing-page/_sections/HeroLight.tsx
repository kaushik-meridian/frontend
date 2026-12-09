"use client";

import {
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
  type FormEvent,
  type MouseEvent,
  type ReactNode,
} from "react";
import { Spinner } from "../../_ds/components";
import ds from "../../_ds/ds.module.css";
import { Thinking } from "../../_ds/product";
import { EXAMPLE_IDEAS, startUrl } from "../_config/site";
import type { Showcase } from "../_lib/api";
import { cx } from "../_lib/dom";
import { useLanding } from "../_lib/store";
import l from "../landing.module.css";
import s from "./HeroLight.module.css";

/*
 * Hero H1, "Through the light": mood 3 made premium, read through One Light.
 *
 * Ante meridiem, post meridiem. A band of tiles drifts slowly left to right through a warm Haze
 * room. A Turrell slit stands at the centre: the meridian. Left of it every tile shows its idea
 * face, a founder's problem in words (real data from the showcase feed, shortened); right of it
 * the same tile shows its product face, the real product built with Meridian. The change happens
 * exactly at the light.
 *
 * How: two identical tracks, ideas and products, get the same translateX on each frame. The idea
 * layer is clipped to the left of the light and the product layer to its right, so a tile is cut
 * by the light and the cut sweeps across it as it moves. Only those two transforms move per frame,
 * and nothing is measured inside the loop: the geometry is read when the band is resized.
 *
 * The headline, the light and the entrance are CSS from the first paint, so the hero never waits
 * on the feed or on a script.
 */

/** The band moves eight tiles in one duration-drift (64s): a tile crosses the light every 8s. */
const TILES_PER_DRIFT = 8;
/** An idea face shows the problem cut, at a word, to about this many characters. */
const PROBLEM_CHARS = 90;
/** The feed is repeated until the list has this many tiles, so a tile never meets itself. */
const MIN_TILES = 4;
/** Loading: a still row of skeleton slabs, the middle one on the light. */
const SKELETON_TILES = 9;
/** Error or empty: a still, quiet row of three blank slabs. */
const BLANK_TILES = 3;
const STILL = "(prefers-reduced-motion: reduce)";

const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;
const mod = (a: number, m: number) => ((a % m) + m) % m;

/** Real data, shortened: cut at a word to about `max` characters, with an ellipsis. */
function cut(text: string, max = PROBLEM_CHARS) {
  const t = text.replace(/\s+/g, " ").trim();
  if (t.length <= max) return t;
  const head = t.slice(0, max + 1);
  const space = head.lastIndexOf(" ");
  const base = space > max * 0.6 ? head.slice(0, space) : t.slice(0, max);
  return `${base.replace(/[\s,;:.–—-]+$/u, "")}…`;
}

/** The kit's motion tokens, read where a script needs them (DESIGN.md: name the token, never the number). */
function readTokens() {
  const css = getComputedStyle(document.documentElement);
  const sec = (name: string, fallback: number) => {
    const v = css.getPropertyValue(name).trim();
    const n = parseFloat(v);
    if (!Number.isFinite(n)) return fallback;
    return v.endsWith("ms") ? n / 1000 : n;
  };
  return {
    drift: sec("--duration-drift", 64),
    base: sec("--duration-base", 0.24),
    slow: sec("--duration-slow", 0.42),
    scene: sec("--duration-scene", 0.7),
    enter: css.getPropertyValue("--ease-enter").trim() || "ease-out",
    standard: css.getPropertyValue("--ease-standard").trim() || "ease-out",
  };
}

function watchStill(notify: () => void) {
  const q = window.matchMedia(STILL);
  q.addEventListener("change", notify);
  return () => q.removeEventListener("change", notify);
}

function usePrefersStill() {
  return useSyncExternalStore(
    watchStill,
    () => window.matchMedia(STILL).matches,
    () => false,
  );
}

/**
 * How many copies of the list each track holds, and how many of them sit left of the light.
 * The track's origin is a tile's width centred on the light, so its translateX stays within
 * one cycle of `-lead` cycles, and the copies cover the band on both sides at every step.
 */
type Fit = { lead: number; copies: number };

function fitFor(bandW: number, tileW: number, pitch: number, n: number): Fit {
  const cycle = n * pitch;
  const left = bandW / 2 - tileW / 2;
  const lead = 1 + Math.ceil(left / cycle);
  return { lead, copies: lead + Math.ceil((bandW - left) / cycle) };
}

/** A cubic from 0 to `dist` that starts at the band's own speed (`m0`) and comes to rest: no overshoot. */
function hermite(k: number, dist: number, m0: number) {
  const k2 = k * k;
  const k3 = k2 * k;
  return (k3 - 2 * k2 + k) * m0 + (-2 * k3 + 3 * k2) * dist;
}

/** A picture the browser already had may finish before React attaches onLoad, so look on attach too. */
function seeLoaded(img: HTMLImageElement | null) {
  if (img && img.complete && img.naturalWidth > 0) img.setAttribute("data-loaded", "");
}

type Geometry = { tileW: number; pitch: number; bandW: number };

type Engine = {
  /** Tiles travelled. At a whole number a tile is exactly half across the light. */
  phase: number;
  /** Share of the cruising speed, eased toward 0 when the band holds and back to 1. */
  rate: number;
  /** Leading edges that have reached the light so far. */
  crossed: number;
  /** Seconds per tile. */
  perTile: number;
  mode: "flow" | "rush" | "arrived";
  rush: { from: number; dist: number; m0: number; dur: number; t: number } | null;
};

/* ---------- The two faces of a tile ---------- */

/*
 * Copy. Everything a visitor reads here is the current page's own (the headline, the prompt, its
 * note and chips, the promise) or real showcase data, except these, which are new:
 * DRAFT: "The problem", "Your idea", "Opening Meridian with your idea…", "a.m. · before Meridian",
 * "p.m. · after Meridian", "Pause", "Play", and the screen-reader lines ("… became …", "Open …").
 */

function IdeaFace({ label, text }: { label: string; text: string }) {
  return (
    <div className={cx(s.tile, s.idea)}>
      <span className={s.ideaLabel}>{label}</span>
      <p className={s.ideaText}>{text}</p>
    </div>
  );
}

/** `first`: one of the screens a visitor sees on arrival, fetched ahead of the rest. */
function ProductFace({ item, index, first }: { item: Showcase; index: number; first: boolean }) {
  return (
    <div className={cx(s.tile, s.product)} data-index={index}>
      <div className={s.screen}>
        {item.preview_image_url ? (
          // The picture comes from the API at run time; it is never copied into this app.
          // eslint-disable-next-line @next/next/no-img-element
          <img
            className={s.shot}
            src={item.preview_image_url}
            alt=""
            loading={first ? "eager" : "lazy"}
            fetchPriority={first ? "high" : "low"}
            decoding="async"
            draggable={false}
            ref={seeLoaded}
            onLoad={(e) => e.currentTarget.setAttribute("data-loaded", "")}
          />
        ) : null}
      </div>
      <div className={s.meta}>
        <span className={s.name}>{item.name}</span>
        {item.stage ? <span className={cx(ds.tag, ds.tagStatus, s.status)}>{item.stage}</span> : null}
      </div>
    </div>
  );
}

/** The visitor's sentence once it has crossed: their words, and Astra starting on them. */
function YoursFace({ text }: { text: string }) {
  return (
    <div className={cx(s.tile, s.product, s.yours)}>
      <div className={s.yoursHead}>
        <span className={s.ideaLabel}>Your idea</span>
        <p className={s.yoursText}>{text}</p>
      </div>
      <Thinking>Opening Meridian with your idea…</Thinking>
    </div>
  );
}

function Slab({ bars }: { bars: boolean }) {
  return (
    <div className={cx(s.tile, s.idea, s.slab)}>
      {bars ? (
        <>
          <i className={s.bar} />
          <i className={s.bar} />
          <i className={s.bar} />
          <i className={s.bar} />
        </>
      ) : null}
    </div>
  );
}

/* ---------- The hours ---------- */

/** Ten-minute steps from six in the morning to six at night. */
const STEPS = 72;

function Hours() {
  const ticks: ReactNode[] = [];
  for (let i = 1; i < STEPS; i++) {
    // No mark for noon: the light is noon.
    if (i === STEPS / 2) continue;
    const hour = i % 6 === 0;
    const half = i % 3 === 0;
    ticks.push(<line key={i} x1={i} x2={i} y1={0} y2={hour ? 10 : half ? 6 : 3.5} className={hour ? s.hourTick : undefined} />);
  }
  return (
    <svg className={s.hours} viewBox={`0 0 ${STEPS} 10`} preserveAspectRatio="none" aria-hidden>
      {ticks}
    </svg>
  );
}

/* ---------- The hero ---------- */

export function HeroLight() {
  const { feed, seed, open, openShowcase } = useLanding();

  const prefersStill = usePrefersStill();
  /** What the visitor chose with the pause button; until then the system setting decides. */
  const [chosen, setChosen] = useState<boolean | null>(null);
  const playing = chosen ?? !prefersStill;
  /** Reduced motion and no choice made: a still frame with one tile frozen mid-crossing. */
  const still = prefersStill && chosen === null;

  const [hover, setHover] = useState(false);
  /** The prompt has focus, or a keyboard is inside the band's list of crossings. */
  const [focused, setFocused] = useState(false);
  const [listFocus, setListFocus] = useState(false);
  const [value, setValue] = useState("");
  const [yours, setYours] = useState<{ index: number; text: string } | null>(null);
  const [sending, setSending] = useState(false);
  const [fit, setFit] = useState<Fit>({ lead: 2, copies: 3 });

  const band = useRef<HTMLDivElement>(null);
  const ideaTrack = useRef<HTMLDivElement>(null);
  const productTrack = useRef<HTMLDivElement>(null);
  const halo = useRef<HTMLDivElement>(null);
  const pool = useRef<HTMLElement>(null);
  const input = useRef<HTMLInputElement>(null);

  const showcases = feed.showcases;
  const list = useMemo(() => {
    if (!showcases.length) return [] as Showcase[];
    const times = Math.ceil(MIN_TILES / showcases.length);
    return Array.from({ length: showcases.length * times }, (_, i) => showcases[i % showcases.length]);
  }, [showcases]);
  const n = list.length;
  const status: "loading" | "ready" | "empty" = feed.status === "loading" ? "loading" : n ? "ready" : "empty";

  // "Fork & start this project" in a showcase hands its idea to the prompt.
  const [seenSeed, setSeenSeed] = useState(0);
  if (seed && seed.at !== seenSeed) {
    setSeenSeed(seed.at);
    setValue(seed.text);
  }
  // The seed usually comes from the showcase dialog, which hands focus back to whatever opened it
  // as it closes; so the prompt takes focus once the dialog has gone, and once per seed.
  const seedFocused = useRef(0);
  useEffect(() => {
    if (!seenSeed || open || seedFocused.current === seenSeed) return;
    const timer = window.setTimeout(() => {
      seedFocused.current = seenSeed;
      input.current?.focus({ preventScroll: true });
    }, readTokens().base * 1000);
    return () => window.clearTimeout(timer);
  }, [seenSeed, open]);

  /* What the frame loop reads without restarting. */
  const flags = useRef({ hover: false, focused: false, paused: false });
  const wake = useRef<(() => void) | null>(null);
  useIsoLayoutEffect(() => {
    flags.current = { hover, focused: focused || listFocus, paused: !playing };
    wake.current?.();
  }, [hover, focused, listFocus, playing]);

  /* The geometry, read when the band changes size and never inside the loop. */
  const geo = useRef<Geometry>({ tileW: 0, pitch: 0, bandW: 0 });
  useEffect(() => {
    const el = band.current;
    const track = ideaTrack.current;
    if (!el || !track) return;
    const ro = new ResizeObserver(() => {
      const first = track.children[0] as HTMLElement | undefined;
      const second = track.children[1] as HTMLElement | undefined;
      if (!first) return;
      const tileW = first.offsetWidth;
      const pitch = second ? second.offsetLeft - first.offsetLeft : tileW;
      const bandW = el.clientWidth;
      if (!tileW || !pitch || !bandW) return;
      geo.current = { tileW, pitch, bandW };
      if (status === "ready") {
        const next = fitFor(bandW, tileW, pitch, n);
        setFit((prev) => (prev.lead === next.lead && prev.copies === next.copies ? prev : next));
      }
      wake.current?.();
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [status, n]);

  /* The engine: one phase, two transforms. */
  const engine = useRef<Engine>({ phase: 0, rate: 0, crossed: Number.NaN, perTile: 8, mode: "flow", rush: null });
  const arrive = useRef<(() => void) | null>(null);

  useIsoLayoutEffect(() => {
    const a = ideaTrack.current;
    const b = productTrack.current;
    const el = band.current;
    if (status !== "ready" || !a || !b || !el) return;
    const st = engine.current;
    const tk = readTokens();
    st.perTile = tk.drift / TILES_PER_DRIFT;
    const lead = fit.lead;
    const calm = () => still || window.matchMedia(STILL).matches;

    // The light flares as a leading edge crosses: the bloom widens and the peach pool brightens,
    // rising for one duration-slow on the enter curve and settling on the standard one.
    const flareMs = (tk.slow + tk.scene) * 1000;
    const peak = tk.slow / (tk.slow + tk.scene);
    const flare = (strength: number) => {
      if (calm()) return;
      halo.current?.animate(
        [
          { transform: "scaleX(1)", easing: tk.enter },
          { transform: `scaleX(${1 + 0.55 * strength})`, offset: peak, easing: tk.standard },
          { transform: "scaleX(1)" },
        ],
        { duration: flareMs },
      );
      pool.current?.animate(
        [
          { opacity: 0, easing: tk.enter },
          { opacity: Math.min(1, 0.62 * strength), offset: peak, easing: tk.standard },
          { opacity: 0 },
        ],
        { duration: flareMs },
      );
    };

    const place = () => {
      const g = geo.current;
      if (!g.pitch) return;
      const x = (mod(st.phase, n) - lead * n) * g.pitch;
      const t = `translate3d(${x.toFixed(2)}px, 0, 0)`;
      a.style.transform = t;
      b.style.transform = t;
      const crossed = Math.floor(st.phase + g.tileW / (2 * g.pitch));
      if (crossed > st.crossed) flare(st.mode === "rush" ? 1.6 : 1);
      st.crossed = crossed;
    };

    const clear = () => {
      a.style.transform = "";
      b.style.transform = "";
    };

    if (still) {
      // One tile frozen exactly half across the light.
      st.mode = "flow";
      st.rush = null;
      st.rate = 0;
      st.phase = Math.round(st.phase);
      place();
      wake.current = place;
      return () => {
        wake.current = null;
        clear();
      };
    }

    let frame = 0;
    let last = 0;
    let running = false;
    let onScreen = true;
    let shown = document.visibilityState !== "hidden";

    const tick = (now: number) => {
      const dt = last ? Math.min(0.064, (now - last) / 1000) : 0;
      last = now;
      const f = flags.current;
      const held = f.hover || f.focused || f.paused;
      if (st.mode === "rush" && st.rush) {
        const r = st.rush;
        r.t += dt;
        const k = Math.min(1, r.t / r.dur);
        st.phase = r.from + hermite(k, r.dist, r.m0);
        if (k >= 1) {
          st.mode = "arrived";
          st.rush = null;
          st.rate = 0;
          arrive.current?.();
        }
      } else if (st.mode === "flow") {
        const target = held ? 0 : 1;
        st.rate += (target - st.rate) * (1 - Math.exp(-dt / tk.base));
        // Close enough to be still (well under a pixel a second): settle exactly.
        if (Math.abs(target - st.rate) < 0.02) st.rate = target;
        st.phase += (st.rate * dt) / st.perTile;
      }
      place();
      const resting = st.mode === "arrived" || (st.mode === "flow" && held && st.rate === 0);
      if (resting || !onScreen || !shown) {
        running = false;
        last = 0;
        return;
      }
      frame = requestAnimationFrame(tick);
    };

    const start = () => {
      if (running || !onScreen || !shown) return;
      running = true;
      last = 0;
      frame = requestAnimationFrame(tick);
    };

    // Off screen or in a hidden tab the band holds at once; it eases back in when seen again.
    const stop = () => {
      cancelAnimationFrame(frame);
      running = false;
      last = 0;
      if (st.mode === "flow") st.rate = 0;
    };

    const io = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      if (onScreen) start();
      else stop();
    });
    io.observe(el);
    const onVisibility = () => {
      shown = document.visibilityState !== "hidden";
      if (shown) start();
      else stop();
    };
    document.addEventListener("visibilitychange", onVisibility);

    wake.current = () => {
      place();
      start();
    };
    place();
    start();

    return () => {
      cancelAnimationFrame(frame);
      io.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      wake.current = null;
      clear();
    };
  }, [status, n, fit.lead, still]);

  /* Leaving for the app. Timers are cleared if the page goes first. */
  const timers = useRef<number[]>([]);
  useEffect(() => {
    const pending = timers.current;
    // Back from the app, the browser may restore this page exactly as it was left: sending,
    // with the visitor's tile on the light. Start the band again from there.
    const onShow = (e: PageTransitionEvent) => {
      if (!e.persisted) return;
      const st = engine.current;
      st.mode = "flow";
      st.rush = null;
      setSending(false);
      setYours(null);
      wake.current?.();
    };
    window.addEventListener("pageshow", onShow);
    return () => {
      window.removeEventListener("pageshow", onShow);
      pending.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (sending) return;
    const text = value.replace(/\s+/g, " ").trim();
    if (!text) {
      input.current?.focus();
      return;
    }
    let left = false;
    const go = () => {
      if (left) return;
      left = true;
      // Astra's chat lives in the app; its landing opens the chat with this sentence already sent.
      window.location.assign(startUrl(text));
    };
    setSending(true);

    const g = geo.current;
    const st = engine.current;
    if (still || window.matchMedia(STILL).matches || status !== "ready" || !g.pitch) {
      go();
      return;
    }

    // The sentence takes the next tile to reach the light (the one just left of it); the band
    // then speeds up until that tile is wholly across, shows it for a moment, and leaves.
    const tk = readTokens();
    const u = mod(st.phase, n) - fit.lead * n;
    const w = g.tileW / g.pitch;
    const j = Math.ceil(-u - w / 2) - 1;
    const dist = w / 2 + (1 - w) - (u + j);
    const dur = Math.min(2.2, Math.max(1.2, 0.9 + 0.4 * dist));
    setYours({ index: mod(j, n), text });
    st.mode = "rush";
    st.rush = { from: st.phase, dist, m0: (st.rate / st.perTile) * dur, dur, t: 0 };
    arrive.current = () => {
      timers.current.push(window.setTimeout(go, tk.slow * 2000));
    };
    // Should the frames stop (a hidden tab), leave anyway.
    timers.current.push(window.setTimeout(go, (dur + tk.slow * 2 + 1.5) * 1000));
    wake.current?.();
  };

  const openFromBand = (e: MouseEvent<HTMLDivElement>) => {
    if (sending) return;
    const tile = (e.target as HTMLElement).closest<HTMLElement>("[data-index]");
    const item = tile ? list[Number(tile.dataset.index)] : undefined;
    if (tile && item) openShowcase(item, tile);
  };

  /* The tiles. Both tracks hold the same row, so tile i of one sits exactly behind tile i of the other. */
  const ideaTiles: ReactNode[] = [];
  const productTiles: ReactNode[] = [];
  let shift: number;
  if (status === "ready") {
    shift = fit.lead * n;
    for (let c = 0; c < fit.copies; c++) {
      list.forEach((item, i) => {
        const key = `${c}:${i}`;
        const mine = yours && yours.index === i ? yours.text : null;
        if (mine) {
          ideaTiles.push(<IdeaFace key={`${key}:yours`} label="Your idea" text={cut(mine)} />);
          productTiles.push(<YoursFace key={`${key}:yours`} text={mine} />);
        } else {
          ideaTiles.push(<IdeaFace key={key} label="The problem" text={cut(item.problem_statement || item.tagline || item.name)} />);
          productTiles.push(<ProductFace key={key} item={item} index={i} first={c === fit.lead && i < 3} />);
        }
      });
    }
  } else {
    const count = status === "loading" ? SKELETON_TILES : BLANK_TILES;
    shift = Math.floor(count / 2);
    for (let i = 0; i < count; i++) {
      ideaTiles.push(<Slab key={`${status}:${i}`} bars={status === "loading"} />);
      productTiles.push(<Slab key={`${status}:${i}`} bars={status === "loading"} />);
    }
  }
  const trackStyle = { "--shift": shift } as CSSProperties;

  return (
    <section
      id="top"
      className={s.hero}
      aria-labelledby="hero-light-title"
      data-status={status}
      string="progress"
      string-id="hero"
      string-enter-el="top"
      string-enter-vp="top"
      string-exit-el="bottom"
      string-exit-vp="top"
    >
      <div className={s.ground} aria-hidden>
        <div className={cx(ds.grain, s.grain)} />
      </div>

      <div className={s.stage}>
        <Hours />
        <div ref={halo} className={s.halo} aria-hidden />

        <h1 id="hero-light-title" className={s.headline}>
          <span className={cx(s.word, s.build)}>
            <span className={s.wordIn}>Build</span>
          </span>{" "}
          <span className={cx(s.word, s.anything)}>
            <span className={s.wordIn}>anything.</span>
          </span>
        </h1>

        {/* Resting the pointer on the band holds it. */}
        <div
          ref={band}
          className={s.band}
          onPointerEnter={(e) => e.pointerType === "mouse" && setHover(true)}
          onPointerLeave={() => setHover(false)}
        >
          <i ref={pool} className={s.pool} aria-hidden />
          <div className={cx(s.layer, s.ideas)} aria-hidden>
            <div ref={ideaTrack} className={s.track} style={trackStyle}>
              {ideaTiles}
            </div>
          </div>
          <div className={cx(s.layer, s.products)} aria-hidden onClick={openFromBand}>
            <div ref={productTrack} className={s.track} style={trackStyle}>
              {productTiles}
            </div>
          </div>
          {showcases.length > 0 && (
            <ul
              className={s.crossings}
              aria-label="Ideas that became products with Meridian"
              onFocus={() => setListFocus(true)}
              onBlur={() => setListFocus(false)}
            >
              {showcases.map((item) => (
                <li key={item.slug}>
                  <span className={l.srOnly}>
                    “{cut(item.problem_statement || item.tagline || item.name)}” became {item.name}
                    {item.stage ? `, ${item.stage}` : ""}.
                  </span>
                  <button type="button" className={s.open} onClick={(e) => openShowcase(item, e.currentTarget)}>
                    Open {item.name}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className={s.light} aria-hidden>
          <i className={s.core} />
        </div>

        <form className={s.ask} onSubmit={submit}>
          <div className={cx(ds.prompt, s.prompt)}>
            <label htmlFor="hero-light-idea" className={l.srOnly}>
              Describe your business idea
            </label>
            <input
              id="hero-light-idea"
              ref={input}
              className={ds.promptInput}
              value={value}
              onChange={(e) => setValue(e.target.value)}
              onFocus={() => setFocused(true)}
              onBlur={() => setFocused(false)}
              placeholder="Describe your business idea…"
              autoComplete="off"
              maxLength={1500}
              enterKeyHint="go"
              readOnly={sending}
            />
            <button type="submit" className={cx(ds.send, s.send)} aria-label="Start with this idea" aria-busy={sending || undefined}>
              {sending ? (
                <Spinner size={20} />
              ) : (
                <svg className={s.arrow} width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden>
                  <path d="M4 10h12M11 5l5 5-5 5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              )}
            </button>
          </div>
        </form>

        <div className={s.more}>
          <p className={s.note}>No account needed. An idea is all you need.</p>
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
        </div>

        <p className={s.promise}>
          <span className={s.promiseLine}>Validate ideas. Launch your MVP. Get pilot users.</span>
          <span className={s.promiseSub}>Know your idea, before you build.</span>
        </p>

        <p className={s.am}>
          <span className={s.hour}>a.m.</span> · before Meridian
        </p>
        {/* Nothing moves in the empty state, so there is nothing to pause. */}
        {status !== "empty" && (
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
        )}
        <p className={s.pm}>
          <span className={s.hour}>p.m.</span> · after Meridian
        </p>

        <p className={l.srOnly} aria-live="polite">
          {sending ? "Opening Meridian with your idea…" : ""}
        </p>
      </div>
    </section>
  );
}
