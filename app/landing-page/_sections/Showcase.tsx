"use client";

import { CustomEase } from "gsap/CustomEase";
import { useEffect, useMemo, useRef, useState, type MouseEvent as ReactMouseEvent, type PointerEvent as ReactPointerEvent } from "react";
import ds from "../../_ds/ds.module.css";
import type { Showcase as Item } from "../_lib/api";
import { cx } from "../_lib/dom";
import { gsap } from "../_lib/motion";
import { useLanding } from "../_lib/store";
import { useGsap, useReducedMotion } from "../_lib/useGsap";
import l from "../landing.module.css";
import { Reel } from "./Reel";
import s from "./Showcase.module.css";
import { REF18, StripRenderer, type StripOptions, type StripTile } from "./Showcase.strip";

/*
 * Showcases: products built on Meridian, from the live feed (GET /api/public/showcases).
 *
 * The strip is the client's pin 18, rebuilt from the gif's own numbers
 * (design/landing/reanimate/ref18/spec.md): a band of real product screens, short and flat at
 * the left, bending to twice the height at the right edge. Every 4.36 s it turns by twelve
 * pictures in one move, slow to start, fast through the middle, then a long glide to rest with a
 * picture flush on the left edge. The drawing is in Showcase.strip.ts.
 *
 * Hovering the strip, opening a project, the pause button, a hidden tab or leaving the screen
 * hold it: the turn eases to a stop instead of freezing. The headline's reel spins with each
 * turn, so the section has one rhythm. Under reduced motion both are still.
 *
 * The strip is for the eye and the pointer. The list under it holds the same projects for a
 * keyboard and a screen reader; either opens the project's detail view.
 */

const KNOWN_NAMES = ["SafeGuard Lanyard", "InsightLink Navigator", "PledgeConnect Events"];

/** The API cuts taglines at 140 characters, sometimes mid-word. End on a whole word instead. */
export const tidyLine = (t = "") => (t.length >= 138 && !/[.!?…]$/.test(t) ? `${t.replace(/[\s,;:]+\S*$/, "")}…` : t);

/** Desktop keeps the gif's bend; a phone bends less so the band stays inside a short screen. */
const optionsFor = (width: number, radius: number, mode: "section" | "ref18"): StripOptions =>
  mode === "ref18"
    ? { minPitch: 0, k: REF18.bendK, radius: 0, shadow: false }
    : width < 768
      ? { minPitch: width * 0.44, k: 0.92, radius, shadow: true }
      : { minPitch: 0, k: REF18.bendK, radius, shadow: true };

type StripProps = {
  items: Item[];
  /** "loading" draws blank tiles and stays still. */
  status: "loading" | "ready";
  paused?: boolean;
  onOpen?: (item: Item, from: HTMLElement) => void;
  /** Called as each turn starts. */
  onTurn?: (turn: number) => void;
  /** "ref18" is the measuring fixture used to compare against the gif: square tiles, no hold on hover. */
  mode?: "section" | "ref18";
  /** Fixture only: wait for window.__stripPlay() before the first turn. */
  manualStart?: boolean;
  className?: string;
};

export function ShowcaseStrip({ items, status, paused = false, onOpen, onTurn, mode = "section", manualStart = false, className }: StripProps) {
  const { open } = useLanding();
  const wrap = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const proxy = useRef<HTMLSpanElement>(null);
  const renderer = useRef<StripRenderer | null>(null);
  const offset = useRef(0);
  const hold = useRef({ hover: false, paused, dialog: !!open });
  const applyHold = useRef<() => void>(() => {});
  const turned = useRef(onTurn);
  // The pointer over the strip (CSS px inside it), and what follows it: the tile's lift and its name.
  const pointer = useRef({ x: 0, y: 0, inside: false, mouse: false });
  const track = useRef<() => void>(() => {});
  const label = useRef<HTMLSpanElement>(null);
  const labelName = useRef<HTMLSpanElement>(null);
  const interactive = mode === "section" && status === "ready" && !!onOpen;
  const interactiveRef = useRef(interactive);

  useEffect(() => {
    turned.current = onTurn;
    interactiveRef.current = interactive;
  });

  // Blank tiles while loading; one tile per showcase once the feed is in.
  const tiles = useMemo<StripTile[]>(
    () =>
      status === "loading" || !items.length
        ? Array.from({ length: 6 }, (_, i) => ({ key: `blank-${i}`, name: "" }))
        : items.map((x) => ({ key: x.slug, name: x.name, src: x.preview_image_url })),
    [items, status],
  );
  const tilesKey = tiles.map((t) => `${t.key}:${t.src ?? ""}`).join("|");
  const still = status === "loading";

  useGsap(
    wrap,
    ({ m, reduced, root }) => {
      const el = root as HTMLDivElement;
      const cv = canvas.current;
      if (!cv) return;
      const fadeEase = gsap.parseEase(m.ease.standard) as (p: number) => number;
      let r: StripRenderer;
      try {
        r = new StripRenderer(cv, el, { ms: m.dur.slow * 1000, ease: fadeEase });
      } catch {
        return; // no 2D canvas: the list below still shows every project
      }
      renderer.current = r;
      const radius = parseFloat(getComputedStyle(el).getPropertyValue("--strip-radius")) || 14;
      const fit = () => {
        const w = el.clientWidth;
        const h = el.clientHeight;
        r.resize(w, h, Math.min(window.devicePixelRatio || 1, 2), optionsFor(w, radius, mode));
      };
      fit();
      r.setTiles(tiles, reduced || still);

      const turnEase = CustomEase.create("ref18-turn", REF18.ease) as (p: number) => number;
      // The turn is six scene durations (4.2 s, the gif's 4.22); the rest is two instants (the gif's 0.12 to 0.14 s).
      const TURN = m.dur.scene * 6;
      const REST = m.dur.instant * 2;
      const CYCLE = TURN + REST;
      const at = (time: number) => {
        if (time < 0) return { k: -1, x: r.restOffset };
        const k = Math.floor(time / CYCLE);
        const local = time - k * CYCLE;
        const p = local >= TURN ? 1 : turnEase(local / TURN);
        return { k, x: r.restOffset + (k + p) * r.turnDistance };
      };

      let dirty = true;
      const paint = (x: number) => {
        offset.current = x;
        r.draw(x);
      };
      paint(r.restOffset);

      const ro = new ResizeObserver(() => {
        fit();
        if (reduced || still) paint(offset.current);
        else dirty = true;
      });
      ro.observe(el);

      // Hover (DESIGN.md, Micro-interactions): the tile under a mouse lifts 4px and its name follows the pointer.
      // Under reduced motion only the name appears; nothing travels.
      const LIFT = parseFloat(getComputedStyle(el).getPropertyValue("--spacing-xxs")) || 0;
      const lifts = new Map<number, { v: number }>();
      let hovered: number | null = null;
      const liftTo = (slot: number, to: number) => {
        let o = lifts.get(slot);
        if (!o) lifts.set(slot, (o = { v: 0 }));
        const obj = o;
        gsap.to(obj, {
          v: to,
          duration: m.dur.fast,
          ease: m.ease.standard,
          overwrite: true,
          onUpdate: () => {
            r.setLift(slot, obj.v);
            if (reduced || still) r.redraw();
            else dirty = true;
          },
          onComplete: () => void (to === 0 && lifts.delete(slot)),
        });
      };
      track.current = () => {
        const p = pointer.current;
        const hit = p.inside && p.mouse && interactiveRef.current ? r.hit(p.x, p.y, offset.current) : null;
        const slot = hit ? hit.slot : null;
        if (slot !== hovered) {
          if (hovered !== null) liftTo(hovered, 0);
          if (slot !== null && !reduced) liftTo(slot, LIFT);
          hovered = slot;
        }
        const cursor = hit ? "pointer" : "";
        if (el.style.cursor !== cursor) el.style.cursor = cursor;
        const lab = label.current;
        const name = labelName.current;
        if (!lab || !name) return;
        if (hit) {
          if (name.textContent !== hit.tile.name) name.textContent = hit.tile.name;
          lab.style.transform = `translate3d(${p.x}px, ${p.y}px, 0)`;
        }
        lab.dataset.on = hit ? "true" : "false";
      };
      const unhover = () => {
        lifts.forEach((o) => gsap.killTweensOf(o));
        track.current = () => {};
      };

      if (reduced || still) {
        r.onDirty = () => r.redraw();
        return () => {
          unhover();
          ro.disconnect();
          r.destroy();
          renderer.current = null;
        };
      }

      // The strip's own clock, in seconds. It rests a moment before the first turn.
      let clock = manualStart ? -Infinity : -m.dur.scene * 1.5;
      let lastTurn = -1;
      let visible = false;
      const speed = { v: 1 };
      r.onDirty = () => (dirty = true);

      applyHold.current = () => {
        const h = hold.current;
        const want = mode === "ref18" ? 1 : h.hover || h.paused || h.dialog ? 0 : 1;
        // An open project covers the strip: stop at once, so the tile is exactly where the card returns to.
        // Everything else eases the turn to a stop instead of freezing it.
        gsap.to(speed, { v: want, duration: h.dialog ? 0 : m.dur.slow, ease: m.ease.standard, overwrite: true });
      };
      speed.v = mode === "section" && (hold.current.paused || hold.current.dialog) ? 0 : 1;

      const io = new IntersectionObserver(
        ([e]) => {
          visible = e.isIntersecting;
          dirty = true;
        },
        { threshold: 0.05 },
      );
      io.observe(el);

      const tick = (_t: number, deltaMs: number) => {
        if (!visible || document.hidden) return;
        // A long frame (a hidden tab coming back) never makes the strip jump.
        const dt = (Math.min(deltaMs, 100) / 1000) * speed.v;
        if (dt > 0 && clock !== -Infinity) clock += dt;
        if (dt <= 0 && !dirty && !r.busy) return;
        dirty = false;
        const { k, x } = at(clock);
        if (k !== lastTurn) {
          lastTurn = k;
          if (k >= 0) turned.current?.(k);
        }
        paint(x);
        // The strip moves under a still pointer while it eases to its hold: keep the hover on the right tile.
        if (dt > 0 && pointer.current.inside) track.current();
      };
      gsap.ticker.add(tick);

      if (manualStart) {
        const w = window as unknown as { __stripPlay?: () => void; __stripReady?: boolean };
        w.__stripPlay = () => {
          // The gif's frame 0 is 23 ms before its turn starts (spec.md); start in the same phase.
          clock = -0.023;
          lastTurn = -1;
        };
      }

      return () => {
        gsap.ticker.remove(tick);
        gsap.killTweensOf(speed);
        unhover();
        io.disconnect();
        ro.disconnect();
        r.destroy();
        renderer.current = null;
        applyHold.current = () => {};
      };
    },
    [tilesKey, still, mode, manualStart],
  );

  // The fixture tells the capture script when every picture is in.
  useEffect(() => {
    if (!manualStart || status !== "ready") return;
    const srcs = items.map((x) => x.preview_image_url).filter(Boolean) as string[];
    let alive = true;
    Promise.all(srcs.map((src) => new Promise<void>((res) => {
      const img = new Image();
      img.onload = img.onerror = () => res();
      img.src = src;
    }))).then(() => {
      if (alive) (window as unknown as { __stripReady?: boolean }).__stripReady = true;
    });
    return () => {
      alive = false;
    };
  }, [items, manualStart, status]);

  // Holds: the pause button and an open project. Hover is handled on the element.
  useEffect(() => {
    hold.current.paused = paused;
    hold.current.dialog = !!open;
    applyHold.current();
  }, [paused, open]);

  const point = (e: ReactMouseEvent<HTMLDivElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    return renderer.current?.hit(e.clientX - box.left, e.clientY - box.top, offset.current) ?? null;
  };

  const follow = (e: ReactPointerEvent<HTMLDivElement>, inside: boolean) => {
    const box = e.currentTarget.getBoundingClientRect();
    pointer.current = { x: e.clientX - box.left, y: e.clientY - box.top, inside, mouse: e.pointerType === "mouse" };
    track.current();
  };

  return (
    <div
      ref={wrap}
      className={cx(s.stage, mode === "ref18" && s.fixture, className)}
      data-strip
      aria-hidden="true"
      onPointerEnter={(e) => {
        hold.current.hover = true;
        applyHold.current();
        follow(e, true);
      }}
      onPointerLeave={(e) => {
        hold.current.hover = false;
        applyHold.current();
        follow(e, false);
      }}
      onPointerMove={(e) => follow(e, true)}
      onClick={(e) => {
        if (!interactive) return;
        const hit = point(e);
        const node = proxy.current;
        const item = hit && items[hit.index];
        if (!hit || !node || !item) return;
        // The detail view grows out of this rectangle (GSAP Flip), and shrinks back into it.
        node.style.left = `${hit.rect.left}px`;
        node.style.top = `${hit.rect.top}px`;
        node.style.width = `${hit.rect.width}px`;
        node.style.height = `${hit.rect.height}px`;
        node.dataset.flipId = `showcase-${item.slug}`;
        onOpen?.(item, node);
      }}
    >
      <canvas ref={canvas} className={s.canvas} />
      <span ref={proxy} className={s.proxy} />
      <span ref={label} className={s.label} data-on="false">
        <span className={s.labelIn}>
          <span ref={labelName} />
          <svg width="16" height="16" viewBox="0 0 20 20" fill="none" aria-hidden>
            <path d="M6 14L14 6M7.5 6H14v6.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
      </span>
    </div>
  );
}

/**
 * The measuring fixture for the lab (design/landing/reanimate/ref18): the strip alone at the gif's
 * proportions, square tiles on a dark ground, waiting for window.__stripPlay() so a capture can
 * start on the first frame of a turn. Not used on the page.
 */
export function ShowcaseFixture() {
  const { feed } = useLanding();
  return <ShowcaseStrip items={feed.showcases} status={feed.status === "ready" ? "ready" : "loading"} mode="ref18" manualStart />;
}

/** A picture that keeps its box and fades in once it has loaded. */
function Picture({ src }: { src?: string | null }) {
  const [loaded, setLoaded] = useState(false);
  if (!src) return <span className={s.pic} />;
  return (
    // The picture comes from the API at run time; it is never copied into this app.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      className={s.pic}
      src={src}
      alt=""
      loading="lazy"
      decoding="async"
      data-loaded={loaded}
      ref={(img) => {
        if (img?.complete && img.naturalWidth > 0) setLoaded(true);
      }}
      onLoad={() => setLoaded(true)}
    />
  );
}

function PauseIcon({ paused }: { paused: boolean }) {
  return paused ? (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden>
      <path d="M7 5.2v9.6a.6.6 0 0 0 .92.5l7.3-4.8a.6.6 0 0 0 0-1L7.92 4.7A.6.6 0 0 0 7 5.2Z" fill="currentColor" />
    </svg>
  ) : (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden>
      <rect x="5.5" y="4.5" width="3" height="11" rx="1" fill="currentColor" />
      <rect x="11.5" y="4.5" width="3" height="11" rx="1" fill="currentColor" />
    </svg>
  );
}

export function Showcase() {
  const { feed, retry, openShowcase } = useLanding();
  const reduced = useReducedMotion();
  const [paused, setPaused] = useState(false);
  const [turn, setTurn] = useState(0);
  const names = feed.showcases.length ? feed.showcases.map((x) => x.name) : KNOWN_NAMES;
  const hasStrip = feed.status === "loading" || (feed.status === "ready" && feed.showcases.length > 0);

  return (
    <section id="showcases" className={cx(l.section, s.section)} aria-labelledby="showcases-title">
      <div className={l.wrap}>
        <header className={cx(l.head, s.head)}>
          <p className={l.kicker}>Showcases</p>
          <h2 id="showcases-title" className={cx(l.lg, s.title)}>
            <span className={s.prefix}>Founders built</span>{" "}
            <Reel className={s.reel} entries={names} label={names.join(", ")} cue={hasStrip && feed.status === "ready" ? turn : undefined} paused={paused} />
          </h2>
        </header>
      </div>

      {hasStrip && (
        <div className={s.band}>
          <ShowcaseStrip
            items={feed.showcases}
            status={feed.status === "ready" ? "ready" : "loading"}
            paused={paused}
            onOpen={openShowcase}
            onTurn={(k) => setTurn(k + 1)}
          />
          <div className={cx(l.wrap, s.aside)}>
            <p className={s.lead}>Real products vibed from a single prompt: validated, shipped, and piloting.</p>
            {/* WCAG 2.2.2: moving content gets a pause. Under reduced motion nothing moves, so there is none. */}
            {feed.status === "ready" && !reduced && (
              <button
                type="button"
                className={s.pause}
                aria-pressed={paused}
                onClick={() => setPaused((p) => !p)}
              >
                <PauseIcon paused={paused} />
                <span className={l.srOnly}>Pause the showcase motion</span>
              </button>
            )}
          </div>
        </div>
      )}

      <div className={l.wrap}>
        {feed.status === "loading" && (
          <p className={cx(s.state, l.srOnly)} role="status">
            Loading the showcases…
          </p>
        )}

        {feed.status === "error" && (
          <div className={s.quiet}>
            <p className={s.lead}>Real products vibed from a single prompt: validated, shipped, and piloting.</p>
            <div className={s.state} role="alert">
              <p>The showcases could not be loaded just now.</p>
              <button type="button" className={cx(ds.btn, ds.secondary)} onClick={retry}>
                Try again
              </button>
            </div>
          </div>
        )}

        {feed.status === "ready" && feed.showcases.length === 0 && (
          <div className={s.quiet}>
            <p className={s.lead}>Real products vibed from a single prompt: validated, shipped, and piloting.</p>
            <p className={s.state}>No showcases are published yet. The first ones will appear here.</p>
          </div>
        )}

        {feed.showcases.length > 0 && (
          <ul className={s.list}>
            {feed.showcases.map((item) => (
              <li key={item.slug}>
                <button
                  type="button"
                  className={s.row}
                  onClick={(e) => openShowcase(item, e.currentTarget.querySelector<HTMLElement>("[data-thumb]") ?? e.currentTarget)}
                >
                  <span className={s.thumb} data-thumb data-flip-id={`showcase-${item.slug}`}>
                    <Picture src={item.preview_image_url} />
                  </span>
                  <span className={s.rowMain}>
                    <span className={s.rowName}>{item.name}</span>
                    <span className={s.rowLine}>{tidyLine(item.tagline)}</span>
                  </span>
                  <span className={cx(ds.tag, ds.tagStatus, s.rowTag)}>{item.stage}</span>
                  <span className={s.rowOpen} aria-hidden>
                    <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                      <path d="M5 15L15 5M7 5h8v8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </span>
                  <span className={l.srOnly}>Open {item.name}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
