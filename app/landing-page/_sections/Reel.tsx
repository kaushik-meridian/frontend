"use client";

import { CustomEase } from "gsap/CustomEase";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { cx } from "../_lib/dom";
import { gsap } from "../_lib/motion";
import { useGsap } from "../_lib/useGsap";
import s from "./Reel.module.css";

const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

/** The showcase turn's curve (design/landing/reanimate/ref18/spec.md): slow start, fast middle, long glide. */
const SPIN_EASE = "M0,0 C0.365,0.008 0.12,1 1,1";

/**
 * Each row fades with its distance from the slot (in rows, times --reel-falloff), so the name
 * leaving dissolves as it slides out and the next one develops as it lands: no slivers at the edges.
 */
const falloff = (col: HTMLElement) => parseFloat(getComputedStyle(col).getPropertyValue("--reel-falloff")) || 1.5;

function fade(col: HTMLElement, y: number, h: number, f: number) {
  const rows = col.children;
  for (let r = 0; r < rows.length; r++) {
    const dist = Math.abs(r * h + y) / h;
    (rows[r] as HTMLElement).style.opacity = String(Math.max(0, 1 - dist * f));
  }
}

function shuffle<T>(list: T[]) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/*
 * The possibilities reel: a fixed prefix beside a vertical slot that spins, eases to a stop
 * on one entry, holds it lit for a moment, then goes again in a new order. Our take on
 * crafterui's Username Reel (captured frame by frame: design/landing/reanimate/ref18/
 * crafterui-reel-sheet.png), rebuilt in GSAP:
 *
 *   - The column rolls downward, new entries arriving from above, on the same curve as the
 *     showcase strip: a slow start, a fast middle, a long glide into place.
 *   - On landing the entry glints indigo, then settles back to the reel's colour.
 *   - Every spin starts from a reshuffled order. The rows that frame the chosen entry are
 *     kept in place, so nothing pops at the soft edges.
 *   - Only transforms and colour move. The window is as wide as the longest entry from the
 *     first HTML, so nothing around it shifts.
 *   - The moving column is hidden from screen readers, which hear `label` once.
 *   - Under reduced motion it shows the first entry and never spins.
 *   - It spins only while it is on screen and the tab is visible, and never while `paused`.
 *   - With `cue`, it spins each time the number changes (the showcase strip's turns), instead
 *     of on its own `interval`.
 *
 * Sizes come from CSS variables on the element: --reel-lh (row height in em),
 * --reel-peek (how much of the neighbours shows, in rows) and --reel-fade.
 */
export function Reel({
  entries,
  label,
  interval = 2.4,
  hold = 1.1,
  delay = 1.2,
  spin,
  cue,
  paused = false,
  onSettle,
  className,
}: {
  entries: readonly string[];
  /** What a screen reader hears instead of the moving list. */
  label: string;
  /** Seconds the reel rests between spins (without `cue`). */
  interval?: number;
  /** Seconds the chosen entry stays lit. */
  hold?: number;
  /** Seconds before the first spin (without `cue`). */
  delay?: number;
  /** Seconds one spin takes. Default: three scene durations. */
  spin?: number;
  /** Spin once each time this changes. */
  cue?: number;
  /** Start no new spin while true. */
  paused?: boolean;
  onSettle?: (entry: string, index: number) => void;
  className?: string;
}) {
  const n = entries.length;
  const key = entries.join("\u0001");
  const [order, setOrder] = useState<number[]>(() => entries.map((_, i) => i));
  const root = useRef<HTMLSpanElement>(null);
  const column = useRef<HTMLSpanElement>(null);
  const orderRef = useRef(order);
  const settle = useRef(onSettle);
  const visible = useRef(false);
  const pausedRef = useRef(paused);
  const go = useRef<() => void>(() => {});

  useEffect(() => {
    orderRef.current = order;
    settle.current = onSettle;
    pausedRef.current = paused;
  });

  // A new list starts from its own first entry.
  const [seenKey, setSeenKey] = useState(key);
  if (seenKey !== key) {
    setSeenKey(key);
    setOrder(entries.map((_, i) => i));
  }

  // Rows, top to bottom: two laps of what comes next, then the resting entry, then the one before it.
  const laps = 2;
  const rows = n > 1 ? [...Array.from({ length: laps * n + 1 }, (_, i) => order[(laps * n - i) % n]), order[n - 1]] : order;
  const restRow = n > 1 ? laps * n : 0;

  // After each spin the rows are rewritten so the chosen entry is the resting row again.
  useIsoLayoutEffect(() => {
    const col = column.current;
    const row = col?.firstElementChild as HTMLElement | null;
    if (!col || !row) return;
    const h = parseFloat(getComputedStyle(row).height);
    gsap.set(col, { y: -restRow * h });
    fade(col, -restRow * h, h, falloff(col));
  }, [order, restRow]);

  useGsap(
    root,
    ({ m, reduced, root: el }) => {
      const col = column.current;
      const node = el as HTMLElement;
      if (!col || n < 2 || reduced) return;
      const ease = CustomEase.create("ref18-turn", SPIN_EASE);
      const duration = spin ?? m.dur.scene * 3;

      const io = new IntersectionObserver(([e]) => (visible.current = e.isIntersecting), { threshold: 0.2 });
      io.observe(node);

      // Calls scheduled from inside a callback outlive the gsap context, so the loop checks this flag.
      let alive = true;
      let busy = false;
      const run = () => {
        if (!alive || busy) return false;
        if (!visible.current || document.hidden || pausedRef.current) return false;
        const row = col.firstElementChild as HTMLElement | null;
        if (!row) return false;
        busy = true;
        // Rows are a fraction of a pixel tall (1.32em): offsetHeight would round and drift, and a scaled ancestor would skew a measured rect.
        const h = parseFloat(getComputedStyle(row).height);
        const f = falloff(col);
        // A full lap and then some, so it always reads as a spin; never past the last row that has a neighbour above.
        const travel = n + 1 + Math.floor(Math.random() * (n - 1));
        node.dataset.state = "spinning";
        gsap.fromTo(
          col,
          { y: -restRow * h },
          {
            y: -(restRow - travel) * h,
            duration,
            ease,
            onUpdate: () => fade(col, Number(gsap.getProperty(col, "y")), h, f),
            onComplete: () => {
              busy = false;
              if (!alive) return;
              const o = orderRef.current;
              const target = o[travel % n];
              const above = o[(travel + 1) % n];
              const below = o[(travel - 1 + n) % n];
              const rest = shuffle(o.filter((x) => x !== target && x !== above && x !== below));
              const next = [target, ...(above !== target ? [above] : []), ...rest, ...(below !== target && below !== above ? [below] : [])];
              setOrder(next);
              node.dataset.state = "settled";
              settle.current?.(entries[target], target);
              gsap.delayedCall(hold, () => alive && node.dataset.state === "settled" && (node.dataset.state = "rest"));
              if (cue === undefined) gsap.delayedCall(interval, loop);
            },
          },
        );
        return true;
      };
      const loop = () => {
        if (!alive) return;
        if (!run()) gsap.delayedCall(0.6, loop);
      };
      go.current = () => void run();
      if (cue === undefined) gsap.delayedCall(delay, loop);

      return () => {
        alive = false;
        go.current = () => {};
        io.disconnect();
        gsap.killTweensOf(loop);
        gsap.killTweensOf(col);
      };
    },
    [key, n, interval, hold, delay, spin, cue === undefined],
  );

  // Cued: one spin per change of `cue`.
  useEffect(() => {
    if (cue !== undefined && cue > 0) go.current();
  }, [cue]);

  return (
    <span ref={root} className={cx(s.reel, n < 2 && s.single, className)} data-state="rest">
      <span className={s.sr}>{label}</span>
      <span className={s.window} aria-hidden="true">
        <span ref={column} className={s.column}>
          {rows.map((i, r) => (
            <span key={r} className={s.row} data-rest={r === restRow || undefined}>
              {entries[i] ?? ""}
            </span>
          ))}
        </span>
      </span>
    </span>
  );
}
